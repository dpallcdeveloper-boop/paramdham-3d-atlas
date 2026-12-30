"""
Shared 4-sided white-background orthographic baking & TripoSR normalization utilities
for Blender 5.3 headless forging (Track A+ 5-Stage Pipeline).

Key design guarantees:
  1. Pure-NumPy border-connected white-background extraction (zero scipy dep inside Blender):
     protects snow-white interior fur/feathers on Nandi, Hamsa Swan, and Airavata!
  2. Foreground erosion + 40-pass color-bleed dilation (zero #FFFFFF / #000000 seam bleed).
  3. Blender 5.3 safe:
       - obj_import(forward_axis='Y', up_axis='Z') identity axes
       - Always encodes baked Geometry Position/Normal into [0..1] (never negative!)
       - Direct sRGB math in NumPy (zero double-gamma washout)
       - Always looks up uv_layers by name after .new()/.remove()
       - Flat neutral (0.5, 0.5, 1.0) tangent-space normal default for fur/feathers
       - Locked roughness maps wired through Non-Color Principled BSDF
"""

import math
import os
import bpy
import bmesh
import numpy as np
from mathutils import Vector, Matrix


def load_image_srgb(path):
    """Load PNG/JPG directly as sRGB float32 [H, W, 3] with row 0 at BOTTOM (Blender UV v=0)."""
    img = bpy.data.images.load(path, check_existing=False)
    img.colorspace_settings.name = 'Non-Color'  # Read raw file byte values without sRGB->Linear conversion!
    w, h = img.size[0], img.size[1]
    arr = np.array(img.pixels[:], dtype=np.float32).reshape((h, w, 4))[:, :, :3].copy()
    bpy.data.images.remove(img)
    return np.clip(arr, 0.0, 1.0)


def extract_white_bg_fg_mask(arr, white_min=0.935, sat_max=0.055):
    """Pure-NumPy border-connected flood fill for pure #FFFFFF orthographic sheets.
    Snow-white interior fur/feathers remain 100% solid foreground!
    Uses coarse-to-fine ALL-pooling so thin dark outlines never leak into interior white.
    Returns boolean mask fg_mask [H, W] where True = subject.
    """
    h, w, _ = arr.shape
    near_white = (arr.min(axis=2) > white_min) & ((arr.max(axis=2) - arr.min(axis=2)) < sat_max)

    # Build pyramid levels down to ~128x128 using ALL-pooling (conservative: never leaks!)
    levels = [near_white]
    while min(levels[-1].shape) > 128 and (levels[-1].shape[0] % 2 == 0) and (levels[-1].shape[1] % 2 == 0):
        cur = levels[-1]
        pooled = cur[0::2, 0::2] & cur[1::2, 0::2] & cur[0::2, 1::2] & cur[1::2, 1::2]
        levels.append(pooled)

    # Flood fill at coarsest level from border
    c = levels[-1]
    ch, cw = c.shape
    bg = np.zeros((ch, cw), dtype=bool)
    bg[0, :] = c[0, :]
    bg[-1, :] = c[-1, :]
    bg[:, 0] = c[:, 0]
    bg[:, -1] = c[:, -1]
    for _ in range(max(ch, cw)):
        exp = bg.copy()
        exp[1:, :] |= bg[:-1, :]
        exp[:-1, :] |= bg[1:, :]
        exp[:, 1:] |= bg[:, :-1]
        exp[:, :-1] |= bg[:, 1:]
        exp &= c
        if np.array_equal(exp, bg):
            break
        bg = exp

    # Refine back up to full resolution
    for lvl_idx in range(len(levels) - 2, -1, -1):
        nw = levels[lvl_idx]
        lh, lw = nw.shape
        up = np.repeat(np.repeat(bg, 2, axis=0), 2, axis=1)[:lh, :lw]
        bg = up & nw
        bg[0, :] |= nw[0, :]
        bg[-1, :] |= nw[-1, :]
        bg[:, 0] |= nw[:, 0]
        bg[:, -1] |= nw[:, -1]
        # Expand locally into edge white pockets separated by antialiasing
        for _ in range(28):
            exp = bg.copy()
            exp[1:, :] |= bg[:-1, :]
            exp[:-1, :] |= bg[1:, :]
            exp[:, 1:] |= bg[:, :-1]
            exp[:, :-1] |= bg[:, 1:]
            exp &= nw
            if np.array_equal(exp, bg):
                break
            bg = exp

    return ~bg


def erode_mask(mask, iters=2):
    out = mask.copy()
    for _ in range(iters):
        nxt = out.copy()
        nxt[0, :] = False
        nxt[-1, :] = False
        nxt[:, 0] = False
        nxt[:, -1] = False
        nxt[1:, :] &= out[:-1, :]
        nxt[:-1, :] &= out[1:, :]
        nxt[:, 1:] &= out[:, :-1]
        nxt[:, :-1] &= out[:, 1:]
        out = nxt
    return out


def dilate_rgb(arr, valid_mask, iters=40):
    """Morphological color-bleed dilation outward from valid foreground into background."""
    out = arr.copy()
    valid = valid_mask.copy()
    for _ in range(iters):
        if np.all(valid):
            break
        acc = np.zeros_like(out)
        cnt = np.zeros(valid.shape, dtype=np.float32)
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nv = np.roll(np.roll(valid, dy, axis=0), dx, axis=1)
            nc = np.roll(np.roll(out, dy, axis=0), dx, axis=1)
            acc += nc * nv[:, :, None]
            cnt += nv.astype(np.float32)
        fill = (~valid) & (cnt > 0.0)
        if not np.any(fill):
            break
        out[fill] = acc[fill] / cnt[fill, None]
        valid[fill] = True
    return out


def mask_bbox_uv(fg_mask):
    """Return tight normalized UV bbox (u0, v0, u1, v1) where row 0 is v=0 (bottom)."""
    ys, xs = np.nonzero(fg_mask)
    h, w = fg_mask.shape
    u0 = float(xs.min()) / float(w - 1)
    u1 = float(xs.max()) / float(w - 1)
    v0 = float(ys.min()) / float(h - 1)
    v1 = float(ys.max()) / float(h - 1)
    return (u0, v0, u1, v1)


def prepare_ortho_views(ortho_paths, erode_iters=2, dilate_iters=40, white_min=0.935, sat_max=0.055):
    """Load, segment white-bg, erode, dilate, and measure UV bboxes for {'front','back','right','left'}."""
    views = {}
    for k, path in ortho_paths.items():
        arr = load_image_srgb(path)
        raw_fg = extract_white_bg_fg_mask(arr, white_min=white_min, sat_max=sat_max)
        core_fg = erode_mask(raw_fg, iters=erode_iters)
        dilated = dilate_rgb(arr, core_fg, iters=dilate_iters)
        bbox = mask_bbox_uv(raw_fg)
        fg_pct = 100.0 * float(raw_fg.sum()) / float(raw_fg.size)
        print(f"  [ortho] {k:5s}: {os.path.basename(path)} | fg={fg_pct:5.1f}% | uv_bbox=({bbox[0]:.3f},{bbox[1]:.3f})-({bbox[2]:.3f},{bbox[3]:.3f})")
        views[k] = {
            "rgb": dilated,
            "fg": raw_fg.astype(np.float32),
            "bbox": bbox,
        }
    return views


def sample_bilinear(img_arr, u, v):
    """Vectorized bilinear sample of [H, W, ...] array at normalized coords u, v in [0, 1]."""
    h, w = img_arr.shape[0], img_arr.shape[1]
    fx = np.clip(u, 0.0, 1.0) * (w - 1.0)
    fy = np.clip(v, 0.0, 1.0) * (h - 1.0)
    x0 = np.floor(fx).astype(np.int32)
    y0 = np.floor(fy).astype(np.int32)
    x1 = np.minimum(x0 + 1, w - 1)
    y1 = np.minimum(y0 + 1, h - 1)
    wx = (fx - x0)
    wy = (fy - y0)
    if img_arr.ndim == 3:
        wx = wx[:, None]
        wy = wy[:, None]
    top = img_arr[y0, x0] * (1.0 - wx) + img_arr[y0, x1] * wx
    bot = img_arr[y1, x0] * (1.0 - wx) + img_arr[y1, x1] * wx
    return top * (1.0 - wy) + bot * wy


def keep_largest_island(obj):
    """Keep only the largest connected vertex component (removes stray floating marching-cubes specks)."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    visited = set()
    islands = []
    for v in bm.verts:
        if v.index in visited:
            continue
        comp = []
        stack = [v]
        visited.add(v.index)
        while stack:
            cur = stack.pop()
            comp.append(cur)
            for e in cur.link_edges:
                ov = e.other_vert(cur)
                if ov.index not in visited:
                    visited.add(ov.index)
                    stack.append(ov)
        islands.append(comp)
    if len(islands) > 1:
        islands.sort(key=len, reverse=True)
        to_del = []
        for comp in islands[1:]:
            to_del.extend(comp)
        bmesh.ops.delete(bm, geom=to_del, context='VERTS')
        print(f"  [clean] Removed {len(islands)-1} tiny island(s) ({len(to_del)} verts)")
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def load_and_normalize_triposr_obj(
    obj_path,
    target_height,
    yaw_deg=0.0,
    target_tris=7200,
    lap_iters=10,
    lap_factor=0.35,
    smooth_iters=6,
    target_aspect_xy=None,
    flatten_bottom_z=None,
):
    """Import TripoSR OBJ upright (identity axes), remove stray specks, rotate yaw so nose = +Y,
    scale to target_height, optionally adjust X/Y proportions to match ortho silhouettes,
    optionally flatten waterline base (swan), fair surface, and decimate cleanly to target_tris.
    """
    bpy.ops.wm.obj_import(filepath=obj_path, forward_axis='Y', up_axis='Z')
    obj = [o for o in bpy.context.selected_objects if o.type == 'MESH'][0]
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)

    # Remove imported TripoSR vertex-color material
    obj.data.materials.clear()
    keep_largest_island(obj)

    # Apply yaw rotation around Z so animal nose faces +Y strictly
    if abs(yaw_deg) > 1e-4:
        obj.rotation_euler = (0.0, 0.0, math.radians(yaw_deg))
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    else:
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

    # Center XY at origin and ground min_z = 0
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in obj.data.vertices], dtype=np.float32)
    mn = vs.min(axis=0)
    mx_v = vs.max(axis=0)
    span = mx_v - mn
    cur_h = max(1e-5, float(span[2]))
    s = float(target_height) / cur_h
    cx = 0.5 * float(mn[0] + mx_v[0])
    cy = 0.5 * float(mn[1] + mx_v[1])
    z0 = float(mn[2])
    vs[:, 0] = (vs[:, 0] - cx) * s
    vs[:, 1] = (vs[:, 1] - cy) * s
    vs[:, 2] = (vs[:, 2] - z0) * s
    obj.data.vertices.foreach_set("co", vs.ravel())
    obj.data.update()

    # Optional gentle aspect-ratio calibration to match exact ortho PNG width/length
    if target_aspect_xy is not None:
        tw, tl = target_aspect_xy
        mn = vs.min(axis=0); mx = vs.max(axis=0)
        cur_w = max(1e-5, float(mx[0] - mn[0]))
        cur_l = max(1e-5, float(mx[1] - mn[1]))
        sx = (tw / cur_w) if tw else 1.0
        sy = (tl / cur_l) if tl else 1.0
        # Clamp mild calibration so geometry never distorts unnaturally
        sx = float(np.clip(sx, 0.72, 1.45))
        sy = float(np.clip(sy, 0.72, 1.92))
        vs[:, 0] *= sx
        vs[:, 1] *= sy
        obj.data.vertices.foreach_set("co", vs.ravel())
        obj.data.update()
        print(f"  [aspect] Applied gentle ortho scale sx={sx:.3f}, sy={sy:.3f}")

    # Fairing modifiers (eliminate marching-cubes stair-stepping!)
    if lap_iters > 0:
        mod = obj.modifiers.new("FairLap", 'LAPLACIANSMOOTH')
        mod.iterations = lap_iters
        mod.lambda_factor = lap_factor
        mod.use_volume_preserve = True
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if smooth_iters > 0:
        mod = obj.modifiers.new("FairSmooth", 'SMOOTH')
        mod.iterations = smooth_iters
        mod.factor = 0.35
        bpy.ops.object.modifier_apply(modifier=mod.name)

    # Decimate to clean 10-15 ft hero budget AND ALWAYS enforce outward-pointing normals!
    # (skimage marching_cubes exports inside-out winding from TripoSR!)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.quads_convert_to_tris()
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    cur_tris = len(obj.data.polygons)
    if cur_tris > target_tris:
        mod = obj.modifiers.new("Decim", 'DECIMATE')
        mod.ratio = float(target_tris) / float(cur_tris)
        bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.normals_make_consistent(inside=False)
        bpy.ops.object.mode_set(mode='OBJECT')

    # Optional waterline flattening (for floating Hamsa Swan)
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in obj.data.vertices], dtype=np.float32)
    if flatten_bottom_z is not None:
        vs[:, 2] = np.maximum(vs[:, 2], flatten_bottom_z)
        vs[:, 2] -= vs[:, 2].min()
    else:
        vs[:, 2] -= vs[:, 2].min()
    obj.data.vertices.foreach_set("co", vs.ravel())
    obj.data.update()

    # Smooth shading
    for p in obj.data.polygons:
        p.use_smooth = True

    mn, mx = vs.min(axis=0), vs.max(axis=0)
    print(
        f"  [mesh] {obj.name} ready: verts={len(obj.data.vertices)} tris={len(obj.data.polygons)} "
        f"bbox=({mx[0]-mn[0]:.3f} x {mx[1]-mn[1]:.3f} x {mx[2]-mn[2]:.3f}) m  min_z={mn[2]:.4f}"
    )
    return obj


def _bake_geometry_channel_to_np(obj, uv_name, tex_size, mode="pos", bbox_min=None, bbox_span=None):
    """Bake exact interpolated mesh Position (normalized [0..1]) or World Normal (0.5+0.5*N)
    into a float32 [H, W, 3] NumPy array using Cycles EMIT (zero vertex-color clamping!).
    """
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 1
    scene.cycles.use_denoising = False

    img = bpy.data.images.new(f"_tmp_bake_{mode}", width=tex_size, height=tex_size, alpha=True, float_buffer=True)
    img.colorspace_settings.name = 'Non-Color'
    # Clear alpha to 0 so we detect hit vs unhit texels cleanly
    empty = np.zeros((tex_size, tex_size, 4), dtype=np.float32)
    img.pixels.foreach_set(empty.ravel())

    mat = bpy.data.materials.new(f"_tmp_mat_{mode}")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    emit_n = nt.nodes.new("ShaderNodeEmission")
    geom_n = nt.nodes.new("ShaderNodeNewGeometry")

    if mode == "pos":
        sub_n = nt.nodes.new("ShaderNodeVectorMath")
        sub_n.operation = 'SUBTRACT'
        sub_n.inputs[1].default_value = (float(bbox_min[0]), float(bbox_min[1]), float(bbox_min[2]))
        div_n = nt.nodes.new("ShaderNodeVectorMath")
        div_n.operation = 'DIVIDE'
        div_n.inputs[1].default_value = (float(bbox_span[0]), float(bbox_span[1]), float(bbox_span[2]))
        nt.links.new(geom_n.outputs["Position"], sub_n.inputs[0])
        nt.links.new(sub_n.outputs["Vector"], div_n.inputs[0])
        nt.links.new(div_n.outputs["Vector"], emit_n.inputs["Color"])
    elif mode == "nrm":
        mul_n = nt.nodes.new("ShaderNodeVectorMath")
        mul_n.operation = 'MULTIPLY_ADD'
        mul_n.inputs[1].default_value = (0.5, 0.5, 0.5)
        mul_n.inputs[2].default_value = (0.5, 0.5, 0.5)
        nt.links.new(geom_n.outputs["Normal"], mul_n.inputs[0])
        nt.links.new(mul_n.outputs["Vector"], emit_n.inputs["Color"])

    nt.links.new(emit_n.outputs["Emission"], out_n.inputs["Surface"])

    # Active bake target node
    tex_n = nt.nodes.new("ShaderNodeTexImage")
    tex_n.image = img
    for n in nt.nodes:
        n.select = False
    tex_n.select = True
    nt.nodes.active = tex_n

    prev_mats = list(obj.data.materials)
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    uv_layer = obj.data.uv_layers[uv_name]
    obj.data.uv_layers.active = uv_layer
    uv_layer.active_render = True

    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    scene.render.bake.margin = 0
    scene.render.bake.use_clear = True
    bpy.ops.object.bake(type='EMIT')

    raw = np.array(img.pixels[:], dtype=np.float32).reshape((tex_size, tex_size, 4))
    rgb = raw[:, :, :3].copy()
    hit = raw[:, :, 3] > 0.5

    # Restore & cleanup
    obj.data.materials.clear()
    for pm in prev_mats:
        obj.data.materials.append(pm)
    bpy.data.materials.remove(mat)
    bpy.data.images.remove(img)
    return rgb, hit


def make_packed_image(name, arr, is_srgb=True):
    """Create a packed Blender image from [H, W, 3] or [H, W] float32 array in [0, 1]."""
    h, w = arr.shape[0], arr.shape[1]
    img = bpy.data.images.new(name=name, width=w, height=h, alpha=False, float_buffer=False)
    rgba = np.ones((h, w, 4), dtype=np.float32)
    if arr.ndim == 2:
        rgba[:, :, 0] = arr
        rgba[:, :, 1] = arr
        rgba[:, :, 2] = arr
    else:
        rgba[:, :, :3] = np.clip(arr, 0.0, 1.0)
    img.colorspace_settings.name = 'sRGB' if is_srgb else 'Non-Color'
    img.pixels.foreach_set(rgba.ravel())
    img.pack()
    return img


def bake_4view_ortho_pbr(
    obj,
    ortho_paths,
    mat_name,
    tex_size=1024,
    island_margin=0.008,
    blend_power=3.0,
    erode_iters=2,
    dilate_iters=40,
    white_min=0.935,
    sat_max=0.055,
    base_roughness=0.76,
    roughness_fn=None,
    post_albedo_fn=None,
    uv_name="UVMap",
):
    """Project & normal-blend 4 white-bg orthographic PNGs onto a single clean 1024x1024 UV atlas.
    Produces:
      - Direct sRGB Albedo (zero double-gamma, zero background bleed)
      - Locked Non-Color Roughness (via roughness_fn(pos_xyz, nrm_xyz, rgb_srgb) if provided)
      - Flat neutral (0.5, 0.5, 1.0) Tangent-Space Normal Map (zero blister artifacts on fur/feathers!)
    Returns (material, albedo_arr, rough_arr).
    """
    print(f"[bake4] Preparing 4 orthographic views for {mat_name}...")
    views = prepare_ortho_views(
        ortho_paths,
        erode_iters=erode_iters,
        dilate_iters=dilate_iters,
        white_min=white_min,
        sat_max=sat_max,
    )

    # Create fresh clean UV atlas via Smart UV Project (look up by name!)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    while len(obj.data.uv_layers) > 0:
        obj.data.uv_layers.remove(obj.data.uv_layers[0])
    obj.data.uv_layers.new(name=uv_name)
    uv_layer = obj.data.uv_layers[uv_name]
    obj.data.uv_layers.active = uv_layer
    uv_layer.active_render = True

    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66.0), island_margin=island_margin, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')

    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in obj.data.vertices], dtype=np.float32)
    bbox_min = vs.min(axis=0)
    bbox_max = vs.max(axis=0)
    bbox_span = np.maximum(bbox_max - bbox_min, 1e-4)

    print(f"[bake4] Baking per-pixel 3D geometry maps ({tex_size}x{tex_size})...")
    pos_norm, hit = _bake_geometry_channel_to_np(obj, uv_name, tex_size, mode="pos", bbox_min=bbox_min, bbox_span=bbox_span)
    nrm_enc, _ = _bake_geometry_channel_to_np(obj, uv_name, tex_size, mode="nrm")

    # Decode normals & world positions strictly for hit texels
    hit_idx = np.nonzero(hit)
    nx = np.clip(pos_norm[hit_idx][..., 0], 0.0, 1.0)
    ny = np.clip(pos_norm[hit_idx][..., 1], 0.0, 1.0)
    nz = np.clip(pos_norm[hit_idx][..., 2], 0.0, 1.0)
    pos_w = bbox_min[None, :] + pos_norm[hit_idx] * bbox_span[None, :]

    N = nrm_enc[hit_idx] * 2.0 - 1.0
    n_len = np.linalg.norm(N, axis=1, keepdims=True)
    N = N / np.maximum(n_len, 1e-5)

    # Sanity check outward normals (auto-flip if any imported mesh came in inside-out!)
    front_pts = pos_w[:, 1] > (bbox_min[1] + 0.72 * bbox_span[1])
    if np.any(front_pts) and float(N[front_pts, 1].mean()) < 0.0:
        print("  [warn] Detected inward-facing normals during bake; flipping N outward!")
        N = -N
    else:
        avg_ny_f = float(N[front_pts, 1].mean()) if np.any(front_pts) else 0.0
        print(f"  [bake4] Verified outward normals (front avg N.y = {avg_ny_f:+.3f})")

    # Exact right-handed Blender orthographic UV mappings (Z-up, +Y forward, +X right flank)
    # Front (+Y camera, look -Y, right=-X): u_F = u1 - nx*(u1-u0)
    f_b = views["front"]["bbox"]
    u_F = f_b[2] - nx * (f_b[2] - f_b[0])
    v_F = f_b[1] + nz * (f_b[3] - f_b[1])

    # Back (-Y camera, look +Y, right=+X): u_B = u0 + nx*(u1-u0)
    b_b = views["back"]["bbox"]
    u_B = b_b[0] + nx * (b_b[2] - b_b[0])
    v_B = b_b[1] + nz * (b_b[3] - b_b[1])

    # Right (+X camera, look -X, right=+Y): u_R = u0 + ny*(u1-u0)
    r_b = views["right"]["bbox"]
    u_R = r_b[0] + ny * (r_b[2] - r_b[0])
    v_R = r_b[1] + nz * (r_b[3] - r_b[1])

    # Left (-X camera, look +X, right=-Y): u_L = u1 - ny*(u1-u0)
    l_b = views["left"]["bbox"]
    u_L = l_b[2] - ny * (l_b[2] - l_b[0])
    v_L = l_b[1] + nz * (l_b[3] - l_b[1])

    # Sample colors & foreground confidence from all 4 views
    c_F = sample_bilinear(views["front"]["rgb"], u_F, v_F)
    c_B = sample_bilinear(views["back"]["rgb"], u_B, v_B)
    c_R = sample_bilinear(views["right"]["rgb"], u_R, v_R)
    c_L = sample_bilinear(views["left"]["rgb"], u_L, v_L)

    m_F = np.clip(sample_bilinear(views["front"]["fg"], u_F, v_F), 0.0, 1.0)
    m_B = np.clip(sample_bilinear(views["back"]["fg"], u_B, v_B), 0.0, 1.0)
    m_R = np.clip(sample_bilinear(views["right"]["fg"], u_R, v_R), 0.0, 1.0)
    m_L = np.clip(sample_bilinear(views["left"]["fg"], u_L, v_L), 0.0, 1.0)

    # Normal-cosine weights raised to blend_power
    # Small soft side fallback ensures upward/downward faces stay crisp and never blank
    w_F = np.power(np.clip(N[:, 1], 0.0, 1.0), blend_power) * m_F
    w_B = np.power(np.clip(-N[:, 1], 0.0, 1.0), blend_power) * m_B
    w_R = np.power(np.clip(N[:, 0], 0.0, 1.0), blend_power) * m_R
    w_L = np.power(np.clip(-N[:, 0], 0.0, 1.0), blend_power) * m_L

    # Add small directional floor so horizontal top/belly surfaces smoothly blend nearest valid views
    w_sum = w_F + w_B + w_R + w_L
    low = w_sum < 0.05
    if np.any(low):
        w_F[low] += np.maximum(0.0, N[low, 1] + 0.35) * 0.25 * m_F[low]
        w_B[low] += np.maximum(0.0, -N[low, 1] + 0.35) * 0.25 * m_B[low]
        w_R[low] += np.maximum(0.0, N[low, 0] + 0.35) * 0.25 * m_R[low]
        w_L[low] += np.maximum(0.0, -N[low, 0] + 0.35) * 0.25 * m_L[low]
        w_sum = w_F + w_B + w_R + w_L

    # Ultimate fallback for completely shadowed belly / underside texels
    still_zero = w_sum < 1e-4
    if np.any(still_zero):
        w_R[still_zero] = 0.5
        w_L[still_zero] = 0.5
        w_sum = w_F + w_B + w_R + w_L

    rgb_hit = (
        c_F * w_F[:, None]
        + c_B * w_B[:, None]
        + c_R * w_R[:, None]
        + c_L * w_L[:, None]
    ) / np.maximum(w_sum[:, None], 1e-5)

    # Optional species-specific sRGB polish (e.g., delight underside or refine horn/bill)
    if post_albedo_fn is not None:
        rgb_hit = np.clip(post_albedo_fn(pos_w, N, rgb_hit), 0.0, 1.0)

    # Roughness map (matte fur/feathers by default; optional glossy masks via roughness_fn)
    rgh_hit = np.full(pos_w.shape[0], float(base_roughness), dtype=np.float32)
    if roughness_fn is not None:
        rgh_hit = np.clip(roughness_fn(pos_w, N, rgb_hit), 0.06, 0.96)

    # Populate full atlas & dilate across UV seam margins (zero black/white UV edges!)
    alb_full = np.zeros((tex_size, tex_size, 3), dtype=np.float32)
    alb_full[hit_idx] = rgb_hit
    alb_full = dilate_rgb(alb_full, hit, iters=18)

    rgh_full = np.full((tex_size, tex_size, 1), float(base_roughness), dtype=np.float32)
    rgh_full[hit_idx[0], hit_idx[1], 0] = rgh_hit
    rgh_full = dilate_rgb(rgh_full, hit, iters=18)[:, :, 0]

    # Flat neutral tangent-space normal map (0.5, 0.5, 1.0) — zero spot/feather blistering!
    nrm_full = np.empty((tex_size, tex_size, 3), dtype=np.float32)
    nrm_full[:, :, 0] = 0.5
    nrm_full[:, :, 1] = 0.5
    nrm_full[:, :, 2] = 1.0

    # Build glTF-compliant Principled BSDF material (remember: pack all images!)
    mat = bpy.data.materials.new(mat_name)
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.35

    tc = nt.nodes.new("ShaderNodeTexCoord")
    t_alb = nt.nodes.new("ShaderNodeTexImage")
    t_alb.image = make_packed_image(mat_name + "_Albedo", alb_full, is_srgb=True)
    t_rgh = nt.nodes.new("ShaderNodeTexImage")
    t_rgh.image = make_packed_image(mat_name + "_Roughness", rgh_full, is_srgb=False)
    t_nrm = nt.nodes.new("ShaderNodeTexImage")
    t_nrm.image = make_packed_image(mat_name + "_Normal", nrm_full, is_srgb=False)
    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.inputs["Strength"].default_value = 1.0

    nt.links.new(tc.outputs["UV"], t_alb.inputs["Vector"])
    nt.links.new(t_alb.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tc.outputs["UV"], t_rgh.inputs["Vector"])
    nt.links.new(t_rgh.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(tc.outputs["UV"], t_nrm.inputs["Vector"])
    nt.links.new(t_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])

    obj.data.materials.clear()
    obj.data.materials.append(mat)
    # Guarantee active UV is clean UVMap
    uv_layer = obj.data.uv_layers[uv_name]
    obj.data.uv_layers.active = uv_layer
    uv_layer.active_render = True
    print(f"[bake4] Complete! Material '{mat_name}' packed ({tex_size}x{tex_size}, flat tangent normal, direct sRGB).")
    return mat, alb_full, rgh_full


def export_glb_safe(filepath):
    """Export rigged animated GLB with version-safe Khronos glTF-Blender-IO flags."""
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    props = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
    kw = {
        "filepath": filepath,
        "export_format": 'GLB',
        "export_yup": True,
        "export_apply": False,
        "export_animations": True,
        "export_nla_strips": True,
    }
    if "export_materials" in props:
        kw["export_materials"] = 'EXPORT'
    if "export_image_format" in props:
        kw["export_image_format"] = 'AUTO'
    if "export_texcoords" in props:
        kw["export_texcoords"] = True
    if "export_normals" in props:
        kw["export_normals"] = True
    if "export_skins" in props:
        kw["export_skins"] = True
    if "export_all_influences" in props:
        kw["export_all_influences"] = False
    if "export_optimize_animation_size" in props:
        kw["export_optimize_animation_size"] = True
    bpy.ops.export_scene.gltf(**kw)
    sz_kb = os.path.getsize(filepath) / 1024.0
    print(f"[export] Wrote {filepath} ({sz_kb:.1f} KB)")
