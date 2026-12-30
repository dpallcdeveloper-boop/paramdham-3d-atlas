r"""
Paramdham 3D Atlas — Track A+ Headless Blender Auto-Rig & PBR Baker
Converts the real 360° sculpted `assets-hq/models/spotted_deer_triposr.obj`
(generated locally on RTX 3060 via MIT `TripoSR`) into a crisp, rigged, animated
`models/spotted_deer.glb` with:
  - Largest-component cleanup (removes stray floating specks)
  - Cycles vertex-color -> 1024x1024 packed PBR Albedo + Tangent Normal + Roughness
  - Landmark-aligned armature placed dead-center inside the real sculpted legs/neck/head
  - Rigid Head weighting on antlers/ears (zero rubber antlers!) & strict quadrant leg isolation
  - Mastered natural biomechanics:
      * `walk`:        12-15 deg ALWAYS-bent stance knees/hocks + 40-46 deg lift + hoof flex!
      * `graze_cycle`: smooth 3-bone neck bow touching grass + 3 nibbles + bent-knee step
      * `look_180`:    symmetric left/right alert scan
      * `idle`:        calm breathing & relaxed stance

Run headless:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python scripts/rig_triposr_deer_glb.py
"""

import math
import os
from collections import deque

import bpy
import bmesh
import numpy as np
from mathutils import Vector, Matrix, Euler


SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
RAW_OBJ = os.path.join(REPO_ROOT, "assets-hq", "models", "spotted_deer_triposr.obj")
PHOTO_JPG = os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "spotted_deer.jpg")
OUT_GLB = os.path.join(REPO_ROOT, "models", "spotted_deer.glb")
os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
scene.frame_start = 1
scene.frame_end = 135


def smoothstep(edge0, edge1, x):
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0 + 1e-8)))
    return t * t * (3.0 - 2.0 * t)


# ---------------------------------------------------------------------------
# 1. Import, Orient (Z-up, +Y forward), Fair Surface, Scale (1.82m), Decimate
# ---------------------------------------------------------------------------
def load_and_clean_triposr_mesh():
    # Import raw OBJ coordinates with ZERO hidden Blender axis rotation (identity: forward=Y, up=Z)!
    bpy.ops.wm.obj_import(filepath=RAW_OBJ, forward_axis='Y', up_axis='Z')
    obj = [o for o in bpy.data.objects if o.type == 'MESH'][0]
    obj.name = "SpottedDeer"
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)

    # TripoSR's raw OBJ (with our skimage marching cubes fix) is ALREADY Z-up, +Y-forward!
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

    # Remove tiny stray floating islands via BFS connected-component check in bmesh
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    visited = set()
    components = []
    for v in bm.verts:
        if v.index in visited:
            continue
        comp = []
        q = deque([v])
        visited.add(v.index)
        while q:
            cur = q.popleft()
            comp.append(cur)
            for e in cur.link_edges:
                nb = e.other_vert(cur)
                if nb.index not in visited:
                    visited.add(nb.index)
                    q.append(nb)
        components.append(comp)
    components.sort(key=len, reverse=True)
    largest_set = set(v.index for v in components[0])
    removed = [v for v in bm.verts if v.index not in largest_set]
    if removed:
        bmesh.ops.delete(bm, geom=removed, context='VERTS')
    print(f"Connected components: {len(components)} | kept largest={len(components[0])} verts | removed={len(removed)} stray verts")

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(obj.data)
    bm.free()

    # Save exact raw mesh cam_x=+1.9 projection bounds BEFORE yaw/scale transforms!
    raw_pts = np.array([[v.co.x, v.co.y, v.co.z] for v in obj.data.vertices], dtype=np.float64)
    cam_x = 1.9
    s_raw = cam_x / (cam_x - raw_pts[:, 0])
    py_raw = raw_pts[:, 1] * s_raw
    pz_raw = raw_pts[:, 2] * s_raw
    proj_bounds = {
        "cam_x": cam_x,
        "py_min": float(py_raw.min()),
        "py_max": float(py_raw.max()),
        "pz_min": float(pz_raw.min()),
        "pz_max": float(pz_raw.max()),
    }

    # 2x2 XY PCA eigenvector alignment on torso vertices so spine lies dead-straight along +Y!
    zs = raw_pts[:, 2]
    z_min0, z_max0 = float(zs.min()), float(zs.max())
    h_raw = z_max0 - z_min0
    torso_xy = raw_pts[(zs >= z_min0 + 0.38 * h_raw) & (zs <= z_min0 + 0.62 * h_raw), :2]
    body_xy = torso_xy.mean(axis=0)
    cov = np.cov((torso_xy - body_xy).T)
    eigvals, eigvecs = np.linalg.eigh(cov)
    vx, vy = eigvecs[:, int(np.argmax(eigvals))]

    top_pts = raw_pts[zs > z_max0 - 0.16 * h_raw]
    head_c = top_pts.mean(axis=0)
    if (vx * (head_c[0] - body_xy[0]) + vy * (head_c[1] - body_xy[1])) < 0.0:
        vx, vy = -vx, -vy

    yaw = math.atan2(float(vx), float(vy))
    obj.rotation_euler = (0.0, 0.0, yaw)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    print(f"PCA yaw-aligned spine by {math.degrees(yaw):.1f} deg (eigvals={eigvals.round(4).tolist()}) so deer faces straight +Y")

    # Scale cleanly to real Chital stag height = 1.82 m, center X/Y on torso, ground hooves at Z = 0.0
    xs = [v.co.x for v in obj.data.vertices]
    ys = [v.co.y for v in obj.data.vertices]
    zs = [v.co.z for v in obj.data.vertices]
    h = max(zs) - min(zs)
    scale = 1.82 / h
    cx = 0.5 * (min(xs) + max(xs))
    cy = 0.5 * (min(ys) + max(ys))
    z_min = min(zs)
    for v in obj.data.vertices:
        v.co.x = (v.co.x - cx) * scale
        v.co.y = (v.co.y - cy) * scale
        v.co.z = (v.co.z - z_min) * scale
    obj.data.update()

    # Estimate head center X for gentle left-cheek spike & ear protection
    hd_xs = [v.co.x for v in obj.data.vertices if 1.22 <= v.co.z <= 1.38 and v.co.y > 0.36]
    x_head = float(np.median(hd_xs)) if hd_xs else 0.0

    # --- Surface Fairing: Iron out cellulite flank lumps, melted tail nub & unseen left-cheek spike! ---
    vg_body = obj.vertex_groups.new(name="BodySmooth")
    vg_rump = obj.vertex_groups.new(name="RumpClean")
    for v in obj.data.vertices:
        p = v.co
        # Soften sharp unseen left-cheek spike sticking out past jaw
        if p.x < -0.14 and 1.14 <= p.z <= 1.34 and p.y > 0.38:
            target_x = max(p.x, x_head - 0.115)
            p.x = p.x * 0.25 + target_x * 0.75
        # Tuck hanging thin tail/rump outlier nub smoothly upward/inward
        if p.y < -0.60 and 0.50 <= p.z < 0.74:
            p.z = p.z + (0.74 - p.z) * 0.42
            p.y = p.y + (-0.58 - p.y) * 0.35

        # BodySmooth weights: 1.0 torso/haunches/rump/neck, 0.6 cheeks/head, 0.0 antlers/ears/lower legs
        is_antler = p.z > 1.38
        is_ear = p.z > 1.28 and abs(p.x - x_head) > 0.11 and p.y > 0.32
        if is_antler or is_ear or p.z < 0.20:
            pass
        elif 0.42 <= p.z <= 1.24:
            vg_body.add([v.index], 1.0, 'REPLACE')
        elif 1.12 <= p.z <= 1.38:
            vg_body.add([v.index], 0.6, 'REPLACE')
        elif 0.20 <= p.z < 0.42:
            vg_body.add([v.index], smoothstep(0.20, 0.42, p.z) * 0.65, 'REPLACE')

        if p.y < -0.48 and 0.52 <= p.z <= 0.88:
            vg_rump.add([v.index], 1.0, 'REPLACE')
    obj.data.update()

    lap = obj.modifiers.new("LapFair", "LAPLACIANSMOOTH")
    lap.lambda_factor = 1.2
    lap.iterations = 14
    lap.use_volume_preserve = True
    lap.vertex_group = "BodySmooth"
    bpy.ops.object.modifier_apply(modifier=lap.name)

    sm = obj.modifiers.new("BodyFair", "SMOOTH")
    sm.factor = 0.5
    sm.iterations = 12
    sm.vertex_group = "BodySmooth"
    bpy.ops.object.modifier_apply(modifier=sm.name)

    sm_rump = obj.modifiers.new("RumpFair", "SMOOTH")
    sm_rump.factor = 0.6
    sm_rump.iterations = 18
    sm_rump.vertex_group = "RumpClean"
    bpy.ops.object.modifier_apply(modifier=sm_rump.name)

    # Remove temporary fairing groups so only armature bone groups remain!
    obj.vertex_groups.clear()

    # Gentle decimation for crisp fast WebGL (~13.6k tris)
    dec = obj.modifiers.new("Decimate", "DECIMATE")
    dec.ratio = min(1.0, 13600.0 / max(1, len(obj.data.polygons)))
    bpy.ops.object.modifier_apply(modifier=dec.name)
    bpy.ops.object.shade_smooth()

    zs = [v.co.z for v in obj.data.vertices]
    z_min2 = min(zs)
    for v in obj.data.vertices:
        v.co.z -= z_min2
    obj.data.update()

    norm_to_raw = {
        "yaw": yaw,
        "scale": scale,
        "cx": cx,
        "cy": cy,
        "z_min": z_min,
        "z_min2": z_min2,
        "x_head": x_head,
        "proj": proj_bounds,
    }

    xs = [v.co.x for v in obj.data.vertices]
    ys = [v.co.y for v in obj.data.vertices]
    zs = [v.co.z for v in obj.data.vertices]
    span_x = max(xs) - min(xs)
    span_y = max(ys) - min(ys)
    print(f"Normalized Fair Deer: verts={len(obj.data.vertices)} faces={len(obj.data.polygons)} "
          f"X={min(xs):.3f}..{max(xs):.3f} (span={span_x:.3f}) Y={min(ys):.3f}..{max(ys):.3f} (span={span_y:.3f}) Z={min(zs):.3f}..{max(zs):.3f}")
    assert span_y > 1.35 * span_x, f"Expected spine along +Y (span_y > 1.35*span_x), got span_x={span_x:.3f}, span_y={span_y:.3f}"
    return obj, norm_to_raw


# ---------------------------------------------------------------------------
# 2. Camera-Matched `spotted_deer.jpg` Projection -> Packed 1024x1024 PBR
# ---------------------------------------------------------------------------
def height_to_tangent_normal(height, strength=0.14):
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * strength
    nx, ny, nz = -dx, -dy, np.ones_like(height)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    return np.stack([(nx / nlen) * 0.5 + 0.5, (ny / nlen) * 0.5 + 0.5, (nz / nlen) * 0.5 + 0.5], axis=-1).astype(np.float32)


def dilate_foreground_rgb(rgb, mask, passes=36):
    """Iterative 8-neighbor morphological dilation into black background so borders never bleed black."""
    out = rgb.copy()
    valid = mask.copy()
    shifts = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
    for _ in range(passes):
        if valid.all():
            break
        acc = np.zeros_like(out)
        cnt = np.zeros(valid.shape, dtype=np.float32)
        for dy, dx in shifts:
            v_s = np.roll(np.roll(valid, dy, axis=0), dx, axis=1)
            if dy == -1: v_s[-1, :] = False
            elif dy == 1: v_s[0, :] = False
            if dx == -1: v_s[:, -1] = False
            elif dx == 1: v_s[:, 0] = False
            c_s = np.roll(np.roll(out, dy, axis=0), dx, axis=1)
            acc += c_s * v_s[:, :, None]
            cnt += v_s.astype(np.float32)
        fill = (~valid) & (cnt > 0)
        if not fill.any():
            break
        out[fill] = acc[fill] / cnt[fill, None]
        valid[fill] = True
    return out


def norm_pt_to_raw(p, info):
    z1 = p.z + info["z_min2"]
    xp = p.x / info["scale"] + info["cx"]
    yp = p.y / info["scale"] + info["cy"]
    zp = z1 / info["scale"] + info["z_min"]
    c = math.cos(info["yaw"])
    s = math.sin(info["yaw"])
    rx = xp * c + yp * s
    ry = -xp * s + yp * c
    return rx, ry, zp


def project_raw_to_photo_uv(rx, ry, rz, proj, fg_box, w, h):
    cam_x = proj["cam_x"]
    denom = max(0.25, cam_x - rx)
    persp = cam_x / denom
    py = ry * persp
    pz = rz * persp
    u_obj = np.clip((py - proj["py_min"]) / (proj["py_max"] - proj["py_min"] + 1e-8), 0.0, 1.0)
    v_obj = np.clip((pz - proj["pz_min"]) / (proj["pz_max"] - proj["pz_min"] + 1e-8), 0.0, 1.0)
    u = (fg_box["x0"] + u_obj * (fg_box["x1"] - fg_box["x0"])) / (w - 1.0)
    v = (fg_box["y0"] + v_obj * (fg_box["y1"] - fg_box["y0"])) / (h - 1.0)
    return float(u), float(v)


def bake_photo_projected_pbr(obj, norm_to_raw, tex_size=1024):
    # 1. Load real spotted_deer.jpg & dilate foreground 36 passes into black background
    photo_src = bpy.data.images.load(PHOTO_JPG)
    pw, ph = photo_src.size
    photo_rgba = np.array(photo_src.pixels[:], dtype=np.float32).reshape((ph, pw, 4))
    photo_rgb = np.clip(photo_rgba[:, :, :3], 0.0, 1.0)
    fg_mask = photo_rgb.max(axis=2) > 0.085
    ys_fg, xs_fg = np.where(fg_mask)
    fg_box = {"x0": float(xs_fg.min()), "x1": float(xs_fg.max()), "y0": float(ys_fg.min()), "y1": float(ys_fg.max())}
    photo_mean = photo_rgb[fg_mask].mean(axis=0)
    photo_std = photo_rgb[fg_mask].std(axis=0) + 1e-5
    print(f"Photo loaded: {pw}x{ph} fg=({xs_fg.min()}..{xs_fg.max()}, {ys_fg.min()}..{ys_fg.max()}) mean={photo_mean.round(3).tolist()}")

    dilated_rgb = dilate_foreground_rgb(photo_rgb, fg_mask, passes=36)
    dil_img = bpy.data.images.new("Photo_Dilated", width=pw, height=ph, alpha=False, float_buffer=False)
    dil_img.colorspace_settings.name = 'sRGB'
    dil_rgba = np.ones((ph, pw, 4), dtype=np.float32)
    dil_rgba[:, :, :3] = dilated_rgb
    dil_img.pixels.foreach_set(dil_rgba.ravel())
    dil_img.pack()
    bpy.data.images.remove(photo_src)

    # 2. Primary clean UVMap via Smart UV Project (ALWAYS access by name after .new()/.remove()!)
    if len(obj.data.uv_layers) == 0:
        obj.data.uv_layers.new(name="UVMap")
    obj.data.uv_layers[0].name = "UVMap"
    obj.data.uv_layers.active = obj.data.uv_layers["UVMap"]
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66.0), island_margin=0.012, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')

    # 3. Compute exact smooth spine centerline x_mid(y) for mirrored left-side projection
    torso_xs = [v.co.x for v in obj.data.vertices if 0.68 <= v.co.z <= 1.02 and v.co.y < 0.28]
    x_torso = float(np.median(torso_xs)) if torso_xs else 0.0
    x_head = norm_to_raw["x_head"]
    proj = norm_to_raw["proj"]

    # Build temporary PhotoUV_R, PhotoUV_L layers + BlendMask color attribute
    obj.data.uv_layers.new(name="PhotoUV_R")
    obj.data.uv_layers.new(name="PhotoUV_L")
    uv_r = obj.data.uv_layers["PhotoUV_R"]
    uv_l = obj.data.uv_layers["PhotoUV_L"]
    mesh = obj.data
    verts = mesh.vertices
    for poly in mesh.polygons:
        for li in poly.loop_indices:
            vi = mesh.loops[li].vertex_index
            p = verts[vi].co
            rx, ry, rz = norm_pt_to_raw(p, norm_to_raw)
            uv_r.data[li].uv = project_raw_to_photo_uv(rx, ry, rz, proj, fg_box, pw, ph)

            xm = x_torso + (x_head - x_torso) * smoothstep(0.24, 0.48, p.y)
            p_m = Vector((2.0 * xm - p.x, p.y, p.z))
            mx, my, mz = norm_pt_to_raw(p_m, norm_to_raw)
            uv_l.data[li].uv = project_raw_to_photo_uv(mx, my, mz, proj, fg_box, pw, ph)

    # BlendMask vertex attribute: R=right photo weight, G=left mirrored photo weight, B=center seam
    blend_attr = mesh.color_attributes.new(name="BlendMask", type='FLOAT_COLOR', domain='POINT')
    for v in verts:
        nx = v.normal.x
        wr = smoothstep(0.05, 0.32, nx)
        wl = smoothstep(0.05, 0.32, -nx)
        wb = max(0.0, 1.0 - wr - wl)
        blend_attr.data[v.index].color = (wr, wl, wb, 1.0)

    color_attr_name = mesh.color_attributes[0].name if len(mesh.color_attributes) > 0 and mesh.color_attributes[0].name != "BlendMask" else "Color"

    # Helper to run instant 1-sample Cycles EMIT bake onto primary UVMap
    def bake_emit_to_array(label, build_nodes_fn):
        img = bpy.data.images.new(label, width=tex_size, height=tex_size, alpha=False, float_buffer=False)
        img.colorspace_settings.name = 'sRGB'
        mat = bpy.data.materials.new(f"Tmp_{label}")
        mat.use_nodes = True
        nt = mat.node_tree
        nt.nodes.clear()
        out_n = nt.nodes.new("ShaderNodeOutputMaterial")
        em_n = nt.nodes.new("ShaderNodeEmission")
        tgt_n = nt.nodes.new("ShaderNodeTexImage")
        tgt_n.image = img
        tgt_n.select = True
        src_sock = build_nodes_fn(nt)
        nt.links.new(src_sock, em_n.inputs["Color"])
        nt.links.new(em_n.outputs["Emission"], out_n.inputs["Surface"])
        nt.nodes.active = tgt_n

        obj.data.materials.clear()
        obj.data.materials.append(mat)
        uv_target = obj.data.uv_layers["UVMap"]
        obj.data.uv_layers.active = uv_target
        obj.data.uv_layers.active_index = 0
        uv_target.active_render = True

        scene.render.engine = 'CYCLES'
        scene.cycles.device = 'CPU'
        scene.cycles.samples = 1
        scene.render.bake.margin = 10
        scene.render.bake.use_clear = True
        bpy.ops.object.bake(type='EMIT')

        arr = np.array(img.pixels[:], dtype=np.float32).reshape((tex_size, tex_size, 4))[:, :, :3].copy()
        bpy.data.materials.remove(mat)
        bpy.data.images.remove(img)
        return np.clip(arr, 0.0, 1.0)

    def make_photo_nodes(uv_name):
        def _fn(nt):
            uvm = nt.nodes.new("ShaderNodeUVMap")
            uvm.uv_map = uv_name
            tex = nt.nodes.new("ShaderNodeTexImage")
            tex.image = dil_img
            nt.links.new(uvm.outputs["UV"], tex.inputs["Vector"])
            return tex.outputs["Color"]
        return _fn

    def make_vc_nodes(attr_name):
        def _fn(nt):
            vc = nt.nodes.new("ShaderNodeVertexColor")
            vc.layer_name = attr_name
            return vc.outputs["Color"]
        return _fn

    alb_r = bake_emit_to_array("Bake_R", make_photo_nodes("PhotoUV_R"))
    alb_l = bake_emit_to_array("Bake_L", make_photo_nodes("PhotoUV_L"))
    alb_vc = bake_emit_to_array("Bake_VC", make_vc_nodes(color_attr_name))
    mask_rgb = bake_emit_to_array("Bake_Mask", make_vc_nodes("BlendMask"))
    print(f"Bake stats: dil_img std={dilated_rgb.std():.3f} | alb_r mean={alb_r.mean((0,1)).round(3).tolist()} std={alb_r.std():.3f} | alb_l std={alb_l.std():.3f} | alb_vc mean={alb_vc.mean((0,1)).round(3).tolist()} std={alb_vc.std():.3f} | mask mean={mask_rgb.mean((0,1)).round(3).tolist()} std={mask_rgb.std():.3f}")

    # Histogram-match TripoSR vertex color (narrow seam) straight to real spotted_deer.jpg chestnut RGB!
    valid_vc = alb_vc.max(axis=2) > 0.02
    if valid_vc.any():
        vc_mean = alb_vc[valid_vc].mean(axis=0)
        vc_std = alb_vc[valid_vc].std(axis=0) + 1e-5
        vc_cal = np.clip((alb_vc - vc_mean) * (photo_std / vc_std * 0.72) + photo_mean, 0.0, 1.0)
    else:
        vc_cal = np.full_like(alb_vc, photo_mean)

    # Blend R (right photo), L (mirrored left photo), and B (narrow spine/belly/rump seam)
    wr = mask_rgb[:, :, 0:1]
    wl = mask_rgb[:, :, 1:2]
    wb = mask_rgb[:, :, 2:3]
    wsum = wr + wl + wb + 1e-6
    seam_rgb = 0.45 * (0.5 * alb_r + 0.5 * alb_l) + 0.55 * vc_cal
    rgb = (wr * alb_r + wl * alb_l + wb * seam_rgb) / wsum

    # Rich warm-chestnut polish (NO bleaching!): slight contrast + gentle saturation lift
    rgb = np.clip((rgb ** 1.04) * 1.02, 0.0, 1.0)
    lum = (0.299 * rgb[:, :, 0] + 0.587 * rgb[:, :, 1] + 0.114 * rgb[:, :, 2])[:, :, None]
    rgb = np.clip(lum + (rgb - lum) * 1.08, 0.0, 1.0)
    print(f"Final baked Chital Albedo mean RGB={rgb[valid_vc].mean(axis=0).round(3).tolist()} (target photo={photo_mean.round(3).tolist()})")

    # Pack final Chital_Albedo, matte-satin Roughness & gentle Tangent Normal
    alb_img = bpy.data.images.new("Chital_Albedo", width=tex_size, height=tex_size, alpha=False, float_buffer=False)
    alb_img.colorspace_settings.name = 'sRGB'
    alb_rgba = np.ones((tex_size, tex_size, 4), dtype=np.float32)
    alb_rgba[:, :, :3] = rgb
    alb_img.pixels.foreach_set(alb_rgba.ravel())
    alb_img.pack()

    lum2 = lum[:, :, 0].astype(np.float32)
    rgh_arr = np.clip(0.84 - (lum2 - 0.35) * 0.10, 0.72, 0.88)
    nrm_arr = height_to_tangent_normal(lum2, strength=0.14)

    def pack_np(name, data, is_srgb):
        im = bpy.data.images.new(name, width=tex_size, height=tex_size, alpha=False, float_buffer=False)
        rgba = np.ones((tex_size, tex_size, 4), dtype=np.float32)
        if data.ndim == 2:
            rgba[:, :, 0] = data; rgba[:, :, 1] = data; rgba[:, :, 2] = data
        else:
            rgba[:, :, :3] = np.clip(data, 0.0, 1.0)
        im.colorspace_settings.name = 'sRGB' if is_srgb else 'Non-Color'
        im.pixels.foreach_set(rgba.ravel())
        im.pack()
        return im

    rgh_img = pack_np("Chital_Roughness", rgh_arr, False)
    nrm_img = pack_np("Chital_Normal", nrm_arr, False)

    # Remove all temporary projection layers & images so exported GLB stays lean (single UVMap!)
    obj.data.uv_layers.remove(obj.data.uv_layers["PhotoUV_R"])
    obj.data.uv_layers.remove(obj.data.uv_layers["PhotoUV_L"])
    obj.data.color_attributes.remove(obj.data.color_attributes["BlendMask"])
    bpy.data.images.remove(dil_img)
    uv_final = obj.data.uv_layers["UVMap"]
    obj.data.uv_layers.active = uv_final
    uv_final.active_render = True
    uv_sample = np.array([list(d.uv) for d in uv_final.data])
    print(f"Final UVMap check: layers={[u.name for u in obj.data.uv_layers]} uv_min={uv_sample.min(0).round(3).tolist()} uv_max={uv_sample.max(0).round(3).tolist()} rgb_std={rgb.std():.3f}")

    # Clean glTF-ready PBR material (direct ShaderNodeNormalMap, NEVER ShaderNodeBump!)
    pbr = bpy.data.materials.new("Chital_PBR")
    pbr.use_nodes = True
    pnt = pbr.node_tree
    bsdf = pnt.nodes.get("Principled BSDF")
    tc = pnt.nodes.new("ShaderNodeTexCoord")

    ta = pnt.nodes.new("ShaderNodeTexImage"); ta.image = alb_img
    tr = pnt.nodes.new("ShaderNodeTexImage"); tr.image = rgh_img
    tn = pnt.nodes.new("ShaderNodeTexImage"); tn.image = nrm_img
    nm = pnt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 0.14

    pnt.links.new(tc.outputs["UV"], ta.inputs["Vector"])
    pnt.links.new(ta.outputs["Color"], bsdf.inputs["Base Color"])
    pnt.links.new(tc.outputs["UV"], tr.inputs["Vector"])
    pnt.links.new(tr.outputs["Color"], bsdf.inputs["Roughness"])
    pnt.links.new(tc.outputs["UV"], tn.inputs["Vector"])
    pnt.links.new(tn.outputs["Color"], nm.inputs["Color"])
    pnt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.20

    obj.data.materials.clear()
    obj.data.materials.append(pbr)
    print("Baked 1024x1024 Camera-Matched Photo-Projected Chital PBR cleanly!")


# ---------------------------------------------------------------------------
# 3. Automatic Anatomical Landmark Detection Inside the Real Sculpted Mesh
# ---------------------------------------------------------------------------
def mean_pt(pts, fallback):
    if not pts:
        return Vector(fallback)
    return sum(pts, Vector()) / len(pts)


def slice_quad(verts, z_lo, z_hi, x_sign=None, y_sign=None, x_split=0.0, y_split=0.0):
    out = []
    for v in verts:
        p = v.co
        if z_lo <= p.z <= z_hi:
            if x_sign is not None and (p.x - x_split) * x_sign < 0:
                continue
            if y_sign is not None and (p.y - y_split) * y_sign < 0:
                continue
            out.append(p.copy())
    return out


def find_topological_leg_islands(obj, z_cut=0.56):
    """Split the subgraph of vertices with z < z_cut into 4 exact disconnected leg islands."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    sub = set(v.index for v in bm.verts if v.co.z < z_cut)
    visited = set()
    islands = []
    for idx in sub:
        if idx in visited:
            continue
        comp = []
        q = deque([bm.verts[idx]])
        visited.add(idx)
        while q:
            cur = q.popleft()
            comp.append(cur.index)
            for e in cur.link_edges:
                nb = e.other_vert(cur)
                if nb.index in sub and nb.index not in visited:
                    visited.add(nb.index)
                    q.append(nb)
        if len(comp) >= 20:
            islands.append(comp)
    bm.free()

    verts = obj.data.vertices
    islands.sort(key=lambda idxs: len(idxs), reverse=True)
    assert len(islands) >= 4, f"Expected 4 disconnected leg islands below z={z_cut}, found {len(islands)}"
    top4 = islands[:4]

    # Classify strictly by centroid (front 2 vs hind 2 by Y, then left vs right by X inside each pair!)
    info = []
    for idxs in top4:
        pts = np.array([[verts[i].co.x, verts[i].co.y, verts[i].co.z] for i in idxs])
        info.append((idxs, pts.mean(axis=0)))
    info.sort(key=lambda item: item[1][1], reverse=True)  # highest Y first (front pair)
    front_pair = sorted(info[:2], key=lambda item: item[1][0])  # FL (-X), FR (+X)
    hind_pair = sorted(info[2:], key=lambda item: item[1][0])   # BL (-X), BR (+X)

    leg_islands = {
        "FL": front_pair[0][0],
        "FR": front_pair[1][0],
        "BL": hind_pair[0][0],
        "BR": hind_pair[1][0],
    }
    vert_to_leg = {}
    for pref, idxs in leg_islands.items():
        for i in idxs:
            vert_to_leg[i] = pref
    return leg_islands, vert_to_leg


def build_landmark_armature(obj):
    verts = obj.data.vertices
    zs = [v.co.z for v in verts]
    h = max(zs)

    # Exact topological leg islands (zero cross-hoof tearing, zero belly pulling!)
    leg_islands, vert_to_leg = find_topological_leg_islands(obj, z_cut=0.56)
    leg_centers = {}
    for pref, idxs in leg_islands.items():
        pts = [verts[i].co.copy() for i in idxs]
        leg_centers[pref] = sum(pts, Vector()) / len(pts)
        print(f"  Island {pref}: n={len(idxs):4d} center=({leg_centers[pref].x:+.3f},{leg_centers[pref].y:+.3f},{leg_centers[pref].z:.3f})")

    mid_body = slice_quad(verts, 0.72, 1.02)
    x_split = mean_pt(mid_body, (0, 0, 0.85)).x
    y_split = 0.5 * (
        0.5 * (leg_centers["FL"].y + leg_centers["FR"].y) +
        0.5 * (leg_centers["BL"].y + leg_centers["BR"].y)
    )

    # Compute every leg joint dead-center inside its OWN real topological leg island!
    legs = {}
    for pref in ("FL", "FR", "BL", "BR"):
        isl_pts = [verts[i].co.copy() for i in leg_islands[pref]]
        z_floor = min(p.z for p in isl_pts)
        hoof_pts = [p for p in isl_pts if p.z <= z_floor + 0.08]
        ankle_pts = [p for p in isl_pts if 0.12 <= p.z <= 0.22]
        knee_z = 0.44 if pref.startswith("F") else 0.38
        knee_pts = [p for p in isl_pts if knee_z - 0.06 <= p.z <= knee_z + 0.06]
        top_isl = [p for p in isl_pts if p.z >= 0.48]
        top_c = mean_pt(top_isl, leg_centers[pref])

        hoof = mean_pt(hoof_pts, leg_centers[pref])
        ankle = mean_pt(ankle_pts, (hoof.x, hoof.y, 0.16))
        knee = mean_pt(knee_pts, (hoof.x, hoof.y, knee_z))
        # Extrapolate stifle/hip smoothly above the real island top along leg centerline
        stifle = Vector((top_c.x, top_c.y + (0.04 if pref.startswith("B") else 0.0), 0.59))
        hip = Vector((top_c.x, top_c.y + (0.02 if pref.startswith("B") else -0.02), 0.78))
        legs[pref] = {"hoof": hoof, "ankle": ankle, "knee": knee, "stifle": stifle, "hip": hip, "top_c": top_c}
        print(f"  {pref} joints: hip=({hip.x:+.2f},{hip.y:+.2f},{hip.z:.2f}) knee=({knee.x:+.2f},{knee.y:+.2f},{knee.z:.2f}) hoof=({hoof.x:+.2f},{hoof.y:+.2f},{hoof.z:.2f})")

    # Spine & Neck chain computed directly from real torso/neck slices
    y_hip_avg = 0.5 * (legs["BL"]["hip"].y + legs["BR"]["hip"].y)
    y_sh_avg = 0.5 * (legs["FL"]["hip"].y + legs["FR"]["hip"].y)
    x_hip_avg = 0.5 * (legs["BL"]["hip"].x + legs["BR"]["hip"].x)
    x_sh_avg = 0.5 * (legs["FL"]["hip"].x + legs["FR"]["hip"].x)
    pelvis = Vector((x_hip_avg, y_hip_avg, 0.86))
    spine = Vector((0.5 * (x_hip_avg + x_sh_avg), 0.5 * (y_hip_avg + y_sh_avg), 0.86))
    chest = Vector((x_sh_avg, y_sh_avg + 0.04, 0.88))

    # Trace neck rising strictly from chest front (`y > y_sh_avg + 0.06`)
    nb_pts = slice_quad(verts, 0.86, 0.98, None, 1, x_sh_avg, y_sh_avg + 0.06)
    nm_pts = slice_quad(verts, 0.98, 1.11, None, 1, x_sh_avg, y_sh_avg + 0.08)
    nu_pts = slice_quad(verts, 1.11, 1.22, None, 1, x_sh_avg, y_sh_avg + 0.08)
    hd_pts = slice_quad(verts, 1.22, 1.38, None, 1, x_sh_avg, y_sh_avg + 0.06)
    neck_base = mean_pt(nb_pts, (x_sh_avg, y_sh_avg + 0.14, 0.91))
    neck_mid = mean_pt(nm_pts, (x_sh_avg, y_sh_avg + 0.22, 1.04))
    neck_upper = mean_pt(nu_pts, (x_sh_avg, y_sh_avg + 0.27, 1.16))
    head = mean_pt(hd_pts, (x_sh_avg, y_sh_avg + 0.30, 1.27))

    # Nose tip = frontmost (+Y) vertices in real snout band (1.12 <= z <= 1.38) before animation!
    nose_cands = [(v.index, v.co.copy()) for v in verts if 1.12 <= v.co.z <= 1.38]
    nose_cands.sort(key=lambda item: item[1].y, reverse=True)
    snout_indices = [idx for idx, _ in nose_cands[:12]]
    nose = nose_cands[0][1] if nose_cands else head + Vector((0, 0.22, -0.05))

    tail_cands = [v.co for v in verts if 0.62 <= v.co.z <= 0.96]
    tail_tip = min(tail_cands, key=lambda p: p.y) if tail_cands else pelvis + Vector((0, -0.25, -0.15))

    print(f"  Spine: pelvis={tuple(round(c,2) for c in pelvis)} chest={tuple(round(c,2) for c in chest)}")
    print(f"  Neck : base={tuple(round(c,2) for c in neck_base)} mid={tuple(round(c,2) for c in neck_mid)} head={tuple(round(c,2) for c in head)} nose={tuple(round(c,2) for c in nose)}")

    arm_data = bpy.data.armatures.new("DeerArmature_Data")
    arm_obj = bpy.data.objects.new("DeerArmature", arm_data)
    scene.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    arm_obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_data.edit_bones

    def ab(name, h_pt, t_pt, p=None, c=False):
        b = eb.new(name)
        b.head = Vector(h_pt); b.tail = Vector(t_pt); b.use_connect = c
        if p:
            b.parent = eb[p]

    ab("Root",       (x_split, y_split, 0.0), (x_split, y_split, 0.22))
    ab("Pelvis",     pelvis, spine, "Root")
    ab("Spine",      spine, chest, "Pelvis", True)
    ab("Chest",      chest, neck_base, "Spine", True)
    ab("Neck_Base",  neck_base, neck_mid, "Chest", True)
    ab("Neck_Mid",   neck_mid, neck_upper, "Neck_Base", True)
    ab("Neck_Upper", neck_upper, head, "Neck_Mid", True)
    ab("Head",       head, nose, "Neck_Upper", True)
    ab("Tail",       pelvis + Vector((0, -0.14, 0.02)), tail_tip, "Pelvis")

    for pref in ("FL", "FR"):
        lg = legs[pref]
        ab(f"{pref}_Upper", lg["hip"], lg["knee"], "Chest")
        ab(f"{pref}_Lower", lg["knee"], lg["ankle"], f"{pref}_Upper", True)
        ab(f"{pref}_Hoof",  lg["ankle"], lg["hoof"] + Vector((0, 0.04, 0.0)), f"{pref}_Lower", True)

    for pref in ("BL", "BR"):
        lg = legs[pref]
        ab(f"{pref}_Upper", lg["hip"], lg["stifle"], "Pelvis")
        ab(f"{pref}_Tibia", lg["stifle"], lg["knee"], f"{pref}_Upper", True)
        ab(f"{pref}_Lower", lg["knee"], lg["ankle"], f"{pref}_Tibia", True)
        ab(f"{pref}_Hoof",  lg["ankle"], lg["hoof"] + Vector((0, 0.04, 0.0)), f"{pref}_Lower", True)

    bpy.ops.object.mode_set(mode='OBJECT')

    # Clean deterministic distance-based skinning:
    #   1. Exact topological leg islands (<0.56 m) -> ONLY own leg bones (ZERO cross-hoof spikes!)
    #   2. Rigid skull/muzzle/ears/antlers -> 100% Head (ZERO rubber antlers or pinched jaw!)
    #   3. Upper neck region -> smooth Neck chain ONLY (ZERO back-of-neck ribbon pulling!)
    #   4. Belly/torso -> Spine/Chest/Pelvis + smooth shoulder/thigh fade (ZERO belly flap!)
    bone_names = [b.name for b in arm_data.bones]
    vgs = {bn: obj.vertex_groups.new(name=bn) for bn in bone_names}
    segs = [(b.name, b.head_local.copy(), b.tail_local.copy()) for b in arm_data.bones if b.name != "Root"]
    leg_bone_sets = {
        "FL": {"FL_Upper", "FL_Lower", "FL_Hoof"},
        "FR": {"FR_Upper", "FR_Lower", "FR_Hoof"},
        "BL": {"BL_Upper", "BL_Tibia", "BL_Lower", "BL_Hoof"},
        "BR": {"BR_Upper", "BR_Tibia", "BR_Lower", "BR_Hoof"},
    }
    torso_bones = {"Pelvis", "Spine", "Chest", "Tail"}
    neck_bones = {"Neck_Base", "Neck_Mid", "Neck_Upper", "Head"}

    def pt_seg_dist(pt, a, b):
        ab_v = b - a
        l2 = ab_v.length_squared
        if l2 < 1e-8:
            return (pt - a).length
        t = max(0.0, min(1.0, (pt - a).dot(ab_v) / l2))
        return (pt - (a + ab_v * t)).length

    # Smooth neck/shoulder/torso skin weights (NEVER touch leg islands or rigid Head skull/antlers!)
    def set_weights(v_idx, wdict):
        total = sum(wdict.values())
        if total <= 1e-8:
            return
        for bn, w in wdict.items():
            if w > 1e-4:
                vgs[bn].add([v_idx], w / total, 'REPLACE')

    def project_chain(pt, chain_pts, chain_names):
        """Return smooth 2-bone linear weights along an ordered bone joint chain."""
        best_d = 1e9
        best_i = 0
        best_t = 0.0
        for i in range(len(chain_pts) - 1):
            a, b = chain_pts[i], chain_pts[i + 1]
            ab_v = b - a
            l2 = ab_v.length_squared
            t = 0.0 if l2 < 1e-8 else max(0.0, min(1.0, (pt - a).dot(ab_v) / l2))
            d = (pt - (a + ab_v * t)).length
            if d < best_d:
                best_d = d; best_i = i; best_t = t
        # Blend smoothly across chain bone i and adjacent bone
        w = {chain_names[best_i]: 1.0}
        if best_t > 0.55 and best_i + 1 < len(chain_names):
            alpha = (best_t - 0.55) / 0.45 * 0.5
            w[chain_names[best_i]] = 1.0 - alpha
            w[chain_names[best_i + 1]] = alpha
        elif best_t < 0.45 and best_i - 1 >= 0:
            alpha = (0.45 - best_t) / 0.45 * 0.5
            w[chain_names[best_i]] = 1.0 - alpha
            w[chain_names[best_i - 1]] = alpha
        return w

    neck_chain_pts = [chest, neck_base, neck_mid, neck_upper, head, nose]
    neck_chain_names = ["Chest", "Neck_Base", "Neck_Mid", "Neck_Upper", "Head"]

    raw_weights = {}
    locked_verts = set()
    for v in verts:
        p = v.co
        # 1. Rigid 1.0 Head weight for entire skull, cheeks, jaw, muzzle, ears & antlers!
        if p.z >= 1.22 or (p.z >= 1.10 and p.y >= head.y - 0.04):
            raw_weights[v.index] = {"Head": 1.0}
            locked_verts.add(v.index)
            continue

        # 2. Disconnected topological leg island -> strictly its own leg bones!
        if v.index in vert_to_leg:
            allowed = leg_bone_sets[vert_to_leg[v.index]]
            cands = [(pt_seg_dist(p, a, b), bname) for (bname, a, b) in segs if bname in allowed]
            cands.sort(key=lambda x: x[0])
            top = cands[:2]
            if len(top) == 1 or top[0][0] < 1e-4:
                raw_weights[v.index] = {top[0][1]: 1.0}
            else:
                w0 = 1.0 / (top[0][0] ** 2.2 + 1e-5)
                w1 = 1.0 / (top[1][0] ** 2.2 + 1e-5)
                raw_weights[v.index] = {top[0][1]: w0 / (w0 + w1), top[1][1]: w1 / (w0 + w1)}
            locked_verts.add(v.index)
            continue

        # 3. Continuous smooth neck/withers projection (ZERO hard vertical seam behind neck!)
        if p.z >= 0.88 and p.y >= chest.y - 0.05:
            raw_weights[v.index] = project_chain(p, neck_chain_pts, neck_chain_names)
            continue

        # 4. Mid/lower belly -> smooth torso blend (no sharp leg cutoff crease!)
        if p.z < 0.68:
            allowed = torso_bones | {"FL_Upper", "FR_Upper", "BL_Upper", "BR_Upper"}
            cands = [(pt_seg_dist(p, a, b), bname) for (bname, a, b) in segs if bname in allowed]
            cands.sort(key=lambda x: x[0])
            # Penalize leg bone weights on belly center so belly stays calmly with torso
            top = []
            for d, bn in cands:
                eff_d = d * (1.35 if bn.endswith("_Upper") else 1.0)
                top.append((eff_d, bn))
            top.sort(key=lambda x: x[0])
            top = top[:2]
            w0 = 1.0 / (top[0][0] ** 2.0 + 1e-5)
            w1 = 1.0 / (top[1][0] ** 2.0 + 1e-5)
            raw_weights[v.index] = {top[0][1]: w0 / (w0 + w1), top[1][1]: w1 / (w0 + w1)}
            continue

        # 5. Upper torso / shoulder / hip blend
        allowed = torso_bones | {"FL_Upper", "FR_Upper", "BL_Upper", "BR_Upper", "Neck_Base"}
        cands = [(pt_seg_dist(p, a, b), bname) for (bname, a, b) in segs if bname in allowed]
        cands.sort(key=lambda x: x[0])
        top = cands[:2]
        w0 = 1.0 / (top[0][0] ** 2.0 + 1e-5)
        w1 = 1.0 / (top[1][0] ** 2.0 + 1e-5)
        raw_weights[v.index] = {top[0][1]: w0 / (w0 + w1), top[1][1]: w1 / (w0 + w1)}

    # 3-pass Laplacian skin-weight smoothing ONLY on non-locked torso/neck/shoulder vertices!
    adj = [[] for _ in range(len(verts))]
    for e in obj.data.edges:
        a, b = e.vertices[0], e.vertices[1]
        adj[a].append(b)
        adj[b].append(a)
    for _ in range(4):
        nxt = dict(raw_weights)
        for v in verts:
            vi = v.index
            if vi in locked_verts or not adj[vi]:
                continue
            acc = {}
            for bn, w in raw_weights[vi].items():
                acc[bn] = acc.get(bn, 0.0) + w * 0.45
            nb_share = 0.55 / len(adj[vi])
            for ni in adj[vi]:
                for bn, w in raw_weights[ni].items():
                    acc[bn] = acc.get(bn, 0.0) + w * nb_share
            # Keep only top 4 weights for clean WebGL/glTF skinning
            items = sorted(acc.items(), key=lambda x: x[1], reverse=True)[:4]
            s = sum(w for _, w in items)
            nxt[vi] = {bn: w / s for bn, w in items if w > 1e-3}
        raw_weights = nxt

    for vi, wdict in raw_weights.items():
        set_weights(vi, wdict)

    obj.parent = arm_obj
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm_obj
    mod.use_vertex_groups = True
    return arm_obj, snout_indices


# ---------------------------------------------------------------------------
# 4. Mastered World-Space Animations (12-15° Stance Bend + 42-48° Lift + Smooth Graze!)
# ---------------------------------------------------------------------------
def set_bone_world_rot(pb, frame, pitch_deg=0.0, yaw_deg=0.0, roll_deg=0.0):
    r_world = Euler((math.radians(-pitch_deg), math.radians(roll_deg), math.radians(yaw_deg)), 'ZXY').to_matrix()
    m_rest = pb.bone.matrix_local.to_3x3()
    pb.rotation_euler = (m_rest.transposed() @ r_world @ m_rest).to_euler('XYZ')
    pb.keyframe_insert(data_path="rotation_euler", frame=frame)


def set_bone_leg_rot(pb, frame, swing_deg=0.0):
    r_world = Euler((math.radians(swing_deg), 0.0, 0.0), 'XYZ').to_matrix()
    m_rest = pb.bone.matrix_local.to_3x3()
    pb.rotation_euler = (m_rest.transposed() @ r_world @ m_rest).to_euler('XYZ')
    pb.keyframe_insert(data_path="rotation_euler", frame=frame)


def set_bone_world_loc(pb, frame, dx=0.0, dy=0.0, dz=0.0):
    m_rest = pb.bone.matrix_local.to_3x3()
    pb.location = m_rest.transposed() @ Vector((dx, dy, dz))
    pb.keyframe_insert(data_path="location", frame=frame)


def make_pose_action(arm_obj, name, frame_end, keyframe_fn):
    act = bpy.data.actions.new(name=name)
    act.use_fake_user = True
    if not arm_obj.animation_data:
        arm_obj.animation_data_create()
    arm_obj.animation_data.action = act
    for pb in arm_obj.pose.bones:
        pb.rotation_mode = 'XYZ'
        pb.rotation_euler = (0.0, 0.0, 0.0)
        pb.location = (0.0, 0.0, 0.0)
    keyframe_fn(arm_obj, frame_end)
    track = arm_obj.animation_data.nla_tracks.new()
    track.name = name
    strip = track.strips.new(name, 1, act)
    strip.frame_start = 1
    strip.frame_end = frame_end
    arm_obj.animation_data.action = None


def apply_relaxed_stance(p, f, fl_k=-11.0, fr_k=-11.0, bl_t=-6.0, bl_h=8.0, br_t=-6.0, br_h=8.0):
    set_bone_leg_rot(p["FL_Lower"], f, swing_deg=fl_k)
    set_bone_leg_rot(p["FR_Lower"], f, swing_deg=fr_k)
    set_bone_leg_rot(p["BL_Tibia"], f, swing_deg=bl_t)
    set_bone_leg_rot(p["BL_Lower"], f, swing_deg=bl_h)
    set_bone_leg_rot(p["BR_Tibia"], f, swing_deg=br_t)
    set_bone_leg_rot(p["BR_Lower"], f, swing_deg=br_h)


def author_animations(arm_obj):
    # 1. `walk` (36f / 1.2s) — Natural 4-beat Chital walk with >= 12° stance bend & 44° swing lift!
    def build_walk(ao, fe):
        p = ao.pose.bones
        steps = 12
        phases = {"BL": 0.0, "FL": 0.25, "BR": 0.50, "FR": 0.75}
        for i in range(steps + 1):
            f = 1 + int(round((i / steps) * (fe - 1)))
            ph = (i / steps) * math.tau
            for pref in ("FL", "FR"):
                lp = ph + phases[pref] * math.tau
                lift = max(0.0, math.sin(lp))
                set_bone_leg_rot(p[f"{pref}_Upper"], f, swing_deg=22.0 * math.cos(lp))
                set_bone_leg_rot(p[f"{pref}_Lower"], f, swing_deg=-(12.0 + 34.0 * lift))
                set_bone_leg_rot(p[f"{pref}_Hoof"],  f, swing_deg=-20.0 * lift + 7.0 * max(0.0, -math.cos(lp)))
            for pref in ("BL", "BR"):
                lp = ph + phases[pref] * math.tau
                lift = max(0.0, math.sin(lp))
                set_bone_leg_rot(p[f"{pref}_Upper"], f, swing_deg=18.0 * math.cos(lp))
                set_bone_leg_rot(p[f"{pref}_Tibia"], f, swing_deg=-(7.0 + 18.0 * lift))
                set_bone_leg_rot(p[f"{pref}_Lower"], f, swing_deg=(10.0 + 28.0 * lift))
                set_bone_leg_rot(p[f"{pref}_Hoof"],  f, swing_deg=-16.0 * lift + 6.0 * max(0.0, -math.cos(lp)))
            set_bone_world_loc(p["Pelvis"],     f, dz=-0.022 + abs(math.sin(ph)) * 0.022)
            set_bone_world_rot(p["Pelvis"],     f, roll_deg=math.sin(ph) * 2.5)
            set_bone_world_rot(p["Spine"],      f, pitch_deg=math.sin(ph * 2.0) * 1.8)
            set_bone_world_rot(p["Neck_Base"],  f, pitch_deg=5.0 + math.sin(ph * 2.0 + 0.4) * 3.5)
            set_bone_world_rot(p["Head"],       f, pitch_deg=-math.sin(ph * 2.0) * 2.5)
            set_bone_world_rot(p["Tail"],       f, yaw_deg=math.sin(ph) * 12.0)

    # 2. `graze_cycle` (135f / 4.5s) — Graceful natural bow forward-down with planted vertical legs!
    def build_graze(ao, fe):
        p = ao.pose.bones
        frames = [
            # (f, sp, ch, nb, nm, nu, hd, hy, fru, frl, frh, tz, pdz)
            (1,    0,  0,   0,   0,   0,   0,   0,   0, -11,   0,   0,  0.000),
            (28,   8, 22,  46,  22,  10, -10,  -4,  -4, -18,   0,  10,  0.022),
            (42,   8, 24,  48,  24,  10, -10,   6,  -4, -18,   0,  -8,  0.024),
            (56,   8, 22,  50,  22,  10, -12,  -6,  -4, -18,   0,  10,  0.022),
            (72,   8, 22,  46,  22,   8,  -8,   4,  -4, -18,   0,  -6,  0.020),
            (92,   2,  4,  16,   8,   4,   0,   8,  20, -38, -16,   8,  0.006),
            (114,  0,  0,   0,   0,   0,  -2,  10,   4, -11,   0,  -8,  0.000),
            (135,  0,  0,   0,   0,   0,   0,   0,   0, -11,   0,   0,  0.000),
        ]
        for (f, sp, ch, nb, nm, nu, hd, hy, fru, frl, frh, tz, pdz) in frames:
            set_bone_world_rot(p["Spine"],      f, pitch_deg=sp)
            set_bone_world_rot(p["Chest"],      f, pitch_deg=ch)
            set_bone_world_rot(p["Neck_Base"],  f, pitch_deg=nb)
            set_bone_world_rot(p["Neck_Mid"],   f, pitch_deg=nm)
            set_bone_world_rot(p["Neck_Upper"], f, pitch_deg=nu)
            set_bone_world_rot(p["Head"],       f, pitch_deg=hd, yaw_deg=hy)
            # Positive swing_deg cancels Spine+Chest forward pitch so front hooves stay planted vertically!
            set_bone_leg_rot(p["FL_Upper"],     f, swing_deg=+(sp + ch) * 1.0 + (10.0 if sp >= 6 else 0.0))
            set_bone_leg_rot(p["FR_Upper"],     f, swing_deg=+(sp + ch) * 1.0 + fru)
            set_bone_leg_rot(p["FR_Hoof"],      f, swing_deg=frh)
            apply_relaxed_stance(p, f, fl_k=-18.0 if sp >= 6 else (-13.0 if sp > 0 else -11.0), fr_k=frl, bl_t=-6.0, bl_h=8.0, br_t=-6.0, br_h=8.0)
            set_bone_world_rot(p["Tail"],       f, yaw_deg=tz)
            set_bone_world_loc(p["Pelvis"],     f, dz=pdz)

    # 3. `look_180` (105f / 3.5s)
    def build_look(ao, fe):
        p = ao.pose.bones
        for (f, cy, nby, nmy, nuy, hdy, hdp, tz) in (
            (1,     0,   0,   0,   0,   0,  0,   0),
            (32,   10,  16,  18,  18,  20, -3,  -8),
            (46,    8,  14,  16,  16,  18, -2,   6),
            (72,  -10, -16, -18, -18, -20, -3,  10),
            (86,   -8, -14, -16, -16, -18, -2,  -6),
            (105,   0,   0,   0,   0,   0,  0,   0),
        ):
            set_bone_world_rot(p["Chest"],      f, yaw_deg=cy)
            set_bone_world_rot(p["Neck_Base"],  f, yaw_deg=nby)
            set_bone_world_rot(p["Neck_Mid"],   f, yaw_deg=nmy)
            set_bone_world_rot(p["Neck_Upper"], f, yaw_deg=nuy)
            set_bone_world_rot(p["Head"],       f, yaw_deg=hdy, pitch_deg=hdp)
            set_bone_world_rot(p["Tail"],       f, yaw_deg=tz)
            apply_relaxed_stance(p, f)
            set_bone_world_loc(p["Pelvis"],     f, dz=-0.012)

    # 4. `idle` (90f / 3.0s)
    def build_idle(ao, fe):
        p = ao.pose.bones
        steps = 9
        for i in range(steps + 1):
            f = 1 + int(round((i / steps) * (fe - 1)))
            ph = (i / steps) * math.tau
            set_bone_world_loc(p["Pelvis"],     f, dz=-0.012 + math.sin(ph * 2.0) * 0.008)
            set_bone_world_rot(p["Neck_Base"],  f, pitch_deg=math.sin(ph) * 2.0, yaw_deg=math.sin(ph) * 5.0)
            set_bone_world_rot(p["Head"],       f, pitch_deg=math.cos(ph) * 2.8, yaw_deg=math.sin(ph + 0.8) * 10.0)
            set_bone_world_rot(p["Tail"],       f, yaw_deg=math.sin(ph * 2.0) * 12.0)
            apply_relaxed_stance(p, f)

    make_pose_action(arm_obj, "graze_cycle", 135, build_graze)
    make_pose_action(arm_obj, "look_180", 105, build_look)
    make_pose_action(arm_obj, "walk", 36, build_walk)
    make_pose_action(arm_obj, "idle", 90, build_idle)


def main():
    obj, norm_to_raw = load_and_clean_triposr_mesh()
    bake_photo_projected_pbr(obj, norm_to_raw, tex_size=1024)
    arm_obj, snout_indices = build_landmark_armature(obj)
    author_animations(arm_obj)

    # Verify evaluated graze height via depsgraph on real snout-tip vertices!
    dg = bpy.context.evaluated_depsgraph_get()
    arm_obj.animation_data.action = bpy.data.actions["graze_cycle"]
    scene.frame_set(42)
    dg.update()
    eo = obj.evaluated_get(dg)
    em = eo.to_mesh()
    zs = [(eo.matrix_world @ v.co).z for v in em.vertices]
    snout_zs = [(eo.matrix_world @ em.vertices[i].co).z for i in snout_indices if i < len(em.vertices)]
    snout_z = sum(snout_zs) / len(snout_zs) if snout_zs else min(zs)
    print(f"Graze check (f42): min_z={min(zs):.3f} m | real_snout_z={snout_z:.3f} m (min={min(snout_zs):.3f} m)")
    eo.to_mesh_clear()

    arm_obj.animation_data.action = bpy.data.actions["walk"]
    scene.frame_set(10)
    dg.update()
    eo = obj.evaluated_get(dg)
    em = eo.to_mesh()
    wzs = [(eo.matrix_world @ v.co).z for v in em.vertices]
    print(f"Walk check (f10): min_z={min(wzs):.3f} m")
    eo.to_mesh_clear()

    arm_obj.animation_data.action = None
    scene.frame_set(1)
    dg.update()

    me = obj.data
    me.calc_loop_triangles()
    unweighted = sum(1 for v in me.vertices if len(v.groups) == 0)

    supported = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
    desired = {
        "filepath": OUT_GLB,
        "export_format": "GLB",
        "export_yup": True,
        "export_apply": False,
        "export_animations": True,
        "export_nla_strips": True,
        "export_def_bones": True,
        "export_texcoords": True,
        "export_normals": True,
        "export_materials": "EXPORT",
        "export_image_format": "JPEG",
        "export_jpeg_quality": 90,
        "export_optimize_animation_size": True,
    }
    bpy.ops.export_scene.gltf(**{k: v for k, v in desired.items() if k in supported})
    print(f"=== TRIPOSR DEER GLB COMPLETE ===")
    print(f"Path: {OUT_GLB} | Size: {os.path.getsize(OUT_GLB)/1024:.1f} KB | Tris: {len(me.loop_triangles)} | Unweighted: {unweighted} | Clips: {[a.name for a in bpy.data.actions]}")


if __name__ == "__main__":
    main()
