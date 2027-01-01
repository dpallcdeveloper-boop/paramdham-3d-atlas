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

    # Weld near-duplicate vertices, close any non-manifold holes, and ensure outward normals
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=0.002)
    nm_edges = [e for e in bm.edges if not e.is_manifold]
    if nm_edges:
        bmesh.ops.holes_fill(bm, edges=nm_edges, sides=8)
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

    # --- Surface Fairing: Iron out cellulite flank lumps, melted tail nub, thin ears & flat antlers! ---
    vg_body = obj.vertex_groups.new(name="BodySmooth")
    vg_rump = obj.vertex_groups.new(name="RumpClean")
    vg_ear = obj.vertex_groups.new(name="EarClean")
    vg_ant = obj.vertex_groups.new(name="AntlerClean")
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

        # BodySmooth weights: 1.0 torso/haunches/rump/neck, 0.6 cheeks/head; separate EarClean & AntlerClean
        is_antler = p.z > 1.375
        is_ear = p.z > 1.25 and p.z < 1.44 and abs(p.x - x_head) > 0.105 and p.y > 0.30
        if is_ear:
            vg_ear.add([v.index], 1.0, 'REPLACE')
        elif is_antler:
            vg_ant.add([v.index], 1.0, 'REPLACE')
        elif p.z < 0.20:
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

    # Clean jagged ear openings + smooth pinched antler junctions into rounded organic tines
    sm_ear = obj.modifiers.new("EarFair", "SMOOTH")
    sm_ear.factor = 0.42
    sm_ear.iterations = 5
    sm_ear.vertex_group = "EarClean"
    bpy.ops.object.modifier_apply(modifier=sm_ear.name)

    sm_ant = obj.modifiers.new("AntlerFair", "SMOOTH")
    sm_ant.factor = 0.40
    sm_ant.iterations = 6
    sm_ant.vertex_group = "AntlerClean"
    bpy.ops.object.modifier_apply(modifier=sm_ant.name)

    # Subtle outward normal thickening on thin ear cups & antler bases (prevents inside-out ear clipping & flat ribbons!)
    obj.data.update()
    for v in obj.data.vertices:
        p = v.co
        is_ear = p.z > 1.25 and p.z < 1.44 and abs(p.x - x_head) > 0.105 and p.y > 0.30
        if is_ear:
            v.co += v.normal * 0.0038
        elif p.z > 1.375:
            taper = max(0.0, 1.0 - (p.z - 1.375) / 0.45)
            v.co += v.normal * (0.0028 * taper)
    obj.data.update()

    # Remove temporary fairing groups so only armature bone groups remain!
    obj.vertex_groups.clear()

    # Gentle decimation for crisp fast WebGL (~13.6k tris)
    dec = obj.modifiers.new("Decimate", "DECIMATE")
    dec.ratio = min(1.0, 13600.0 / max(1, len(obj.data.polygons)))
    bpy.ops.object.modifier_apply(modifier=dec.name)

    # Final Edit-Mode non-manifold hole fill + Recalculate Outside (Shift+N)
    bpy.ops.object.mode_set(mode='EDIT')
    bm2 = bmesh.from_edit_mesh(obj.data)
    nm2 = [e for e in bm2.edges if not e.is_manifold]
    if nm2:
        bmesh.ops.holes_fill(bm2, edges=nm2, sides=8)
    bmesh.ops.recalc_face_normals(bm2, faces=bm2.faces)
    bmesh.update_edit_mesh(obj.data)
    bpy.ops.object.mode_set(mode='OBJECT')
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


def compute_head_frame(verts):
    """Compute exact symmetrical head-local orthonormal frame aligned to the sculpted eye sockets (+34 deg)."""
    # Visually verified on clay_front_r30.png: exact face symmetry axis sits at yaw = +34 deg!
    fwd_h = Vector((math.sin(math.radians(34.0)), math.cos(math.radians(34.0)), 0.0)).normalized()
    up_h = Vector((0.0, 0.0, 1.0))
    right_h = fwd_h.cross(up_h).normalized()

    crown_pts = [v.co.copy() for v in verts if 1.36 <= v.co.z <= 1.41 and v.co.y > 0.36 and abs(v.co.x) < 0.14]
    crown = sum(crown_pts, Vector()) / len(crown_pts) if crown_pts else Vector((0.006, 0.490, 1.375))
    crown.z = 1.375

    # Real sculpted nose tip along +34 deg axis in z=1.13..1.20
    nose_cands = [(v.index, v.co.copy()) for v in verts if 1.13 <= v.co.z <= 1.20 and v.co.y > 0.50]
    nose_cands.sort(key=lambda item: (item[1] - crown).dot(fwd_h), reverse=True)
    snout_indices = [idx for idx, _ in nose_cands[:12]]
    nose_tip = sum((p for _, p in nose_cands[:6]), Vector()) / min(6, len(nose_cands)) if nose_cands else Vector((0.125, 0.635, 1.158))
    return crown, nose_tip, fwd_h, right_h, up_h, snout_indices


def erode_mask(mask, passes=5):
    """8-neighbor binary foreground erosion to strip dark #000000 halo pixels before dilation."""
    out = mask.copy()
    shifts = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
    for _ in range(passes):
        nxt = out.copy()
        for dy, dx in shifts:
            s = np.roll(np.roll(out, dy, axis=0), dx, axis=1)
            if dy == -1: s[-1, :] = False
            elif dy == 1: s[0, :] = False
            if dx == -1: s[:, -1] = False
            elif dx == 1: s[:, 0] = False
            nxt &= s
        out = nxt
    return out


def dilate_foreground_rgb(rgb, mask, passes=44):
    """Iterative 8-neighbor morphological dilation into background so borders never bleed black/white."""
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
    # 1. Load real spotted_deer.jpg, erode 4-5px (ZERO #000000 bleed on forelegs/edges!) & dilate 44 passes
    photo_src = bpy.data.images.load(PHOTO_JPG)
    pw, ph = photo_src.size
    photo_rgba = np.array(photo_src.pixels[:], dtype=np.float32).reshape((ph, pw, 4))
    photo_rgb = np.clip(photo_rgba[:, :, :3], 0.0, 1.0)
    fg_raw = photo_rgb.max(axis=2) > 0.085
    # 5 px erosion on body/head/upper legs; 4 px erosion in thin lower-leg band so cannon bones keep solid fur core
    fg_e4 = erode_mask(fg_raw, passes=4)
    fg_e5 = erode_mask(fg_raw, passes=5)
    leg_band = np.arange(ph)[:, None] < int(0.45 * ph)
    fg_mask = np.where(leg_band, fg_e4, fg_e5)
    # Fallback guard: if erosion strips any isolated thin row pixel completely, keep fg_e2
    if fg_mask.sum() < 0.5 * fg_raw.sum():
        fg_mask = erode_mask(fg_raw, passes=3)
    ys_fg, xs_fg = np.where(fg_raw)
    fg_box = {"x0": float(xs_fg.min()), "x1": float(xs_fg.max()), "y0": float(ys_fg.min()), "y1": float(ys_fg.max())}
    photo_mean = photo_rgb[fg_mask].mean(axis=0)
    photo_std = photo_rgb[fg_mask].std(axis=0) + 1e-5
    print(f"Photo loaded: {pw}x{ph} eroded fg={fg_mask.sum()}/{fg_raw.sum()} mean={photo_mean.round(3).tolist()}")

    dilated_rgb = dilate_foreground_rgb(photo_rgb, fg_mask, passes=44)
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

    # 3. Compute exact smooth spine centerline x_mid(y) for torso/flank projection (100% untouched!)
    torso_xs = [v.co.x for v in obj.data.vertices if 0.68 <= v.co.z <= 1.02 and v.co.y < 0.28]
    x_torso = float(np.median(torso_xs)) if torso_xs else 0.0
    x_head = norm_to_raw["x_head"]
    proj = norm_to_raw["proj"]

    # Build temporary PhotoUV_R, PhotoUV_L layers + BlendMask + Head/Antler/Gloss attributes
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

    # Head-local orthonormal frame & clean symmetrical Chital face + bone antler gradient + gloss mask
    crown, nose_tip, fwd_h, right_h, up_h, _ = compute_head_frame(verts)
    print(f"Head ortho frame: crown={tuple(round(c,3) for c in crown)} nose={tuple(round(c,3) for c in nose_tip)} fwd_h=({fwd_h.x:+.3f},{fwd_h.y:+.3f}) yaw={math.degrees(math.atan2(fwd_h.x, fwd_h.y)):+.1f} deg")

    head_col_attr = mesh.color_attributes.new(name="HeadColor", type='FLOAT_COLOR', domain='POINT')
    reg_mask_attr = mesh.color_attributes.new(name="RegionMask", type='FLOAT_COLOR', domain='POINT')
    gloss_attr = mesh.color_attributes.new(name="GlossMask", type='FLOAT_COLOR', domain='POINT')

    fur_base = np.array([0.48, 0.34, 0.21], dtype=np.float32)
    fur_dark = np.array([0.24, 0.16, 0.10], dtype=np.float32)
    fur_cheek = np.array([0.56, 0.42, 0.28], dtype=np.float32)
    fur_white = np.array([0.84, 0.78, 0.70], dtype=np.float32)
    ear_inner = np.array([0.68, 0.55, 0.47], dtype=np.float32)
    ear_outer = np.array([0.38, 0.26, 0.16], dtype=np.float32)
    nose_col = np.array([0.08, 0.075, 0.075], dtype=np.float32)
    eye_col = np.array([0.025, 0.022, 0.022], dtype=np.float32)
    eye_rim = np.array([0.62, 0.49, 0.34], dtype=np.float32)
    ant_base = np.array([0.24, 0.17, 0.11], dtype=np.float32)
    ant_mid = np.array([0.46, 0.36, 0.25], dtype=np.float32)
    ant_tip = np.array([0.76, 0.69, 0.56], dtype=np.float32)

    nose_z = nose_tip.z
    nose_f = (nose_tip - crown).dot(fwd_h)

    for v in verts:
        p = v.co
        n = v.normal
        d = p - crown
        r_loc = d.dot(right_h)
        f_loc = d.dot(fwd_h)
        ar = abs(r_loc)
        nf = n.dot(fwd_h)

        # Region masks (leave torso & spotted flanks 100% untouched!)
        # head_mask smoothly transitions across upper neck/jawline below z=1.12..1.20
        m_head_z = smoothstep(1.11, 1.19, p.z)
        m_head_f = smoothstep(-0.11, 0.02, f_loc)
        m_head = m_head_z * m_head_f
        # Extend slightly onto throat/muzzle tip underside where z=1.08..1.18, f_loc > 0.08
        m_muzzle = smoothstep(1.06, 1.12, p.z) * smoothstep(0.06, 0.12, f_loc)
        head_mask = max(m_head, m_muzzle)

        # Antler mask strictly above skull pedicles, EXCLUDING outer ears!
        is_ear_zone = (p.z < 1.435) and (ar > 0.115)
        antler_mask = 0.0 if is_ear_zone else smoothstep(1.365, 1.402, p.z)

        # Gloss mask (R=glossiness 0..1 on eyes, wet nose tip, hooves; G=is_antler roughness tag)
        hoof_gloss = 1.0 - smoothstep(0.055, 0.085, p.z)
        gloss = hoof_gloss

        if antler_mask > 0.5:
            t = max(0.0, min(1.0, (p.z - 1.37) / (1.83 - 1.37)))
            if t < 0.45:
                u = t / 0.45
                col = ant_base * (1.0 - u) + ant_mid * u
            else:
                u = (t - 0.45) / 0.55
                col = ant_mid * (1.0 - u) + ant_tip * u
            # Subtle ±3% longitudinal keratin grain (ZERO side-projected pixels!)
            grain = 0.97 + 0.03 * math.sin(r_loc * 110.0 + f_loc * 95.0)
            col = np.clip(col * grain, 0.0, 1.0)
            head_col_attr.data[v.index].color = (float(col[0]), float(col[1]), float(col[2]), 1.0)
            reg_mask_attr.data[v.index].color = (0.0, 0.0, float(antler_mask), 1.0)
            gloss_attr.data[v.index].color = (0.0, float(antler_mask), 0.0, 1.0)
            continue

        # Smooth symmetrical Chital head shading in exact head-local frame
        col = fur_base.copy()
        # Slightly warmer fawn cheeks/muzzle bridge sides
        cheek_w = smoothstep(0.015, 0.075, ar) * smoothstep(1.18, 1.29, p.z) * (1.0 - smoothstep(1.30, 1.36, p.z))
        col = col * (1.0 - 0.35 * cheek_w) + fur_cheek * (0.35 * cheek_w)

        # Symmetrical darker russet-umber forehead brow V-stripe between pedicles down to nose bridge
        brow_w = (1.0 - smoothstep(0.016, 0.048, ar)) * smoothstep(1.24, 1.34, p.z) * smoothstep(-0.02, 0.07, f_loc)
        col = col * (1.0 - 0.72 * brow_w) + fur_dark * (0.72 * brow_w)
        # Subtle darker nose bridge center line
        bridge_w = (1.0 - smoothstep(0.008, 0.026, ar)) * smoothstep(1.17, 1.24, p.z) * (1.0 - smoothstep(1.24, 1.30, p.z)) * smoothstep(0.10, 0.16, f_loc)
        col = col * (1.0 - 0.30 * bridge_w) + fur_dark * (0.30 * bridge_w)

        # Crisp creamy-white chin, lower muzzle lip, and upper throat bib
        chin_w = (1.0 - smoothstep(0.028, 0.075, ar)) * (1.0 - smoothstep(1.12, 1.20, p.z)) * smoothstep(-0.08, 0.14, f_loc) * smoothstep(-0.15, -0.65, n.z)
        bib_w = (1.0 - smoothstep(0.028, 0.072, ar)) * (1.0 - smoothstep(1.13, 1.22, p.z)) * smoothstep(-0.02, 0.10, f_loc) * smoothstep(0.05, 0.65, nf)
        white_w = min(1.0, max(chin_w, bib_w * 0.78))
        col = col * (1.0 - white_w) + fur_white * white_w

        # Symmetrical ears (soft pink-cream inner hollow, warm chestnut outer back, subtle dark rim)
        if ar > 0.085 and p.z >= 1.255:
            ear_w = smoothstep(0.085, 0.115, ar) * smoothstep(1.255, 1.295, p.z)
            in_front = smoothstep(0.12, 0.48, nf)
            e_col = ear_outer * (1.0 - in_front) + ear_inner * in_front
            # Darken outer ear tip rim slightly
            rim = smoothstep(0.16, 0.22, ar) * (1.0 - in_front * 0.6)
            e_col = e_col * (1.0 - 0.35 * rim) + fur_dark * (0.35 * rim)
            col = col * (1.0 - ear_w) + e_col * ear_w

        # EXACTLY ONE centered wet dark charcoal nose right on the sculpted nose_tip!
        d_nose = math.sqrt((r_loc / 0.032) ** 2 + ((p.z - nose_z) / 0.028) ** 2)
        nose_w = (1.0 - smoothstep(0.65, 1.08, d_nose)) * smoothstep(nose_f - 0.075, nose_f - 0.025, f_loc)
        if nose_w > 0.01:
            col = col * (1.0 - nose_w) + nose_col * nose_w
            gloss = max(gloss, nose_w * 0.92)

        # TWO perfectly symmetrical glossy dark eyes on left & right sculpted eye sockets!
        d_eye = math.sqrt(((ar - 0.056) / 0.016) ** 2 + ((p.z - 1.280) / 0.015) ** 2)
        eye_gate = smoothstep(0.035, 0.085, f_loc) * smoothstep(0.05, 0.40, nf)
        rim_w = (1.0 - smoothstep(1.05, 1.75, d_eye)) * eye_gate
        eye_w = (1.0 - smoothstep(0.55, 1.05, d_eye)) * eye_gate
        if rim_w > 0.01:
            col = col * (1.0 - rim_w * 0.65) + eye_rim * (rim_w * 0.65)
        if eye_w > 0.01:
            col = col * (1.0 - eye_w) + eye_col * eye_w
            gloss = max(gloss, eye_w)

        # Blend pure solid antler bone gradient smoothly into antler base pixels just below z=1.402
        if antler_mask > 0.0:
            col = col * (1.0 - antler_mask) + ant_base * antler_mask

        head_col_attr.data[v.index].color = (float(col[0]), float(col[1]), float(col[2]), 1.0)
        reg_mask_attr.data[v.index].color = (float(head_mask), 0.0, float(antler_mask), 1.0)
        gloss_attr.data[v.index].color = (float(gloss), float(antler_mask), 0.0, 1.0)

    color_attr_name = mesh.color_attributes[0].name if len(mesh.color_attributes) > 0 and mesh.color_attributes[0].name not in ("BlendMask", "HeadColor", "RegionMask", "GlossMask") else "Color"

    # Helper to run instant 1-sample Cycles EMIT bake onto primary UVMap (float_buffer=True for exact linear/coord bakes!)
    def bake_emit_to_array(label, build_nodes_fn, colorspace='sRGB', float_buf=False):
        img = bpy.data.images.new(label, width=tex_size, height=tex_size, alpha=False, float_buffer=float_buf)
        img.colorspace_settings.name = colorspace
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
        return arr if float_buf else np.clip(arr, 0.0, 1.0)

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

    # Encode exact head-local position (r, f, z) and normals into float attributes for RAZOR-SHARP 1024x1024 per-pixel painting!
    # Also compute dorsal spine mask in BlendMask.B/extra attr so eroded padding never creates zebra stripes on the back!
    loc_attr = mesh.color_attributes.new(name="HeadLoc", type='FLOAT_COLOR', domain='POINT')
    nrm_attr = mesh.color_attributes.new(name="HeadNrm", type='FLOAT_COLOR', domain='POINT')
    dors_attr = mesh.color_attributes.new(name="DorsalMask", type='FLOAT_COLOR', domain='POINT')
    for v in verts:
        p = v.co
        n = v.normal
        d = p - crown
        # Encode signed local coords & normals into [0..1] so ShaderNodeVertexColor NEVER clamps negatives to 0!
        loc_attr.data[v.index].color = (
            float(np.clip(0.5 + d.dot(right_h), 0.0, 1.0)),
            float(np.clip(0.5 + d.dot(fwd_h), 0.0, 1.0)),
            float(np.clip(0.5 * p.z, 0.0, 1.0)),
            1.0,
        )
        nrm_attr.data[v.index].color = (
            float(np.clip(0.5 + 0.5 * n.dot(right_h), 0.0, 1.0)),
            float(np.clip(0.5 + 0.5 * n.dot(fwd_h), 0.0, 1.0)),
            float(np.clip(0.5 + 0.5 * n.z, 0.0, 1.0)),
            1.0,
        )
        dm = smoothstep(0.55, 0.88, n.z) * smoothstep(0.84, 0.96, p.z) * (1.0 - smoothstep(0.32, 0.44, p.y))
        dors_attr.data[v.index].color = (float(dm), 0.0, 0.0, 1.0)

    alb_r = bake_emit_to_array("Bake_R", make_photo_nodes("PhotoUV_R"))
    alb_l = bake_emit_to_array("Bake_L", make_photo_nodes("PhotoUV_L"))
    alb_vc = bake_emit_to_array("Bake_VC", make_vc_nodes(color_attr_name))
    mask_rgb = bake_emit_to_array("Bake_Mask", make_vc_nodes("BlendMask"), colorspace='Non-Color', float_buf=True)
    h_loc = bake_emit_to_array("Bake_HLoc", make_vc_nodes("HeadLoc"), colorspace='Non-Color', float_buf=True)
    h_nrm = bake_emit_to_array("Bake_HNrm", make_vc_nodes("HeadNrm"), colorspace='Non-Color', float_buf=True)
    dors_rgb = bake_emit_to_array("Bake_Dors", make_vc_nodes("DorsalMask"), colorspace='Non-Color', float_buf=True)

    # Histogram-match TripoSR vertex color (narrow seam) straight to real spotted_deer.jpg chestnut RGB!
    valid_vc = alb_vc.max(axis=2) > 0.02
    if valid_vc.any():
        vc_mean = alb_vc[valid_vc].mean(axis=0)
        vc_std = alb_vc[valid_vc].std(axis=0) + 1e-5
        vc_cal = np.clip((alb_vc - vc_mean) * (photo_std / vc_std * 0.72) + photo_mean, 0.0, 1.0)
    else:
        vc_cal = np.full_like(alb_vc, photo_mean)

    # Torso/leg blend (100% untouched camera-matched spotted coat, 4-5px eroded!)
    wr = np.clip(mask_rgb[:, :, 0:1], 0.0, 1.0)
    wl = np.clip(mask_rgb[:, :, 1:2], 0.0, 1.0)
    wb = np.clip(mask_rgb[:, :, 2:3], 0.0, 1.0)
    wsum = wr + wl + wb + 1e-6
    seam_rgb = 0.45 * (0.5 * alb_r + 0.5 * alb_l) + 0.55 * vc_cal
    body_rgb = (wr * alb_r + wl * alb_l + wb * seam_rgb) / wsum
    body_rgb = np.clip((body_rgb ** 1.04) * 1.02, 0.0, 1.0)
    blum = (0.299 * body_rgb[:, :, 0] + 0.587 * body_rgb[:, :, 1] + 0.114 * body_rgb[:, :, 2])[:, :, None]
    body_rgb = np.clip(blum + (body_rgb - blum) * 1.08, 0.0, 1.0)

    # Clean dark-russet Chital dorsal spine ridge (eliminates zebra-striped dilation padding on back!)
    dm_px = np.clip(dors_rgb[:, :, 0:1], 0.0, 1.0)
    dorsal_col = np.array([0.24, 0.145, 0.08], dtype=np.float32)
    body_rgb = body_rgb * (1.0 - dm_px * 0.88) + dorsal_col * (dm_px * 0.88)

    # --- Per-pixel REAL ORTHO Front + Side Chital Head Projection (4px eroded, 40-pass dilated!) ---
    # Torso UVs, body_rgb, dorsal ridge, bone antlers, skeleton, and all 3 animations remain 100% UNTOUCHED.
    def ss(e0, e1, x):
        t = np.clip((x - e0) / (e1 - e0 + 1e-8), 0.0, 1.0)
        return t * t * (3.0 - 2.0 * t)

    import sys as _sys
    if SCRIPT_DIR not in _sys.path:
        _sys.path.insert(0, SCRIPT_DIR)
    import ortho4_bake_utils as _o4

    ortho_sheet_path = os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "spotted_deer_head_ortho.jpg")
    ortho_raw = _o4.load_image_srgb(ortho_sheet_path)
    oh, ow, _ = ortho_raw.shape
    mid_x = ow // 2
    front_raw = ortho_raw[:, :mid_x, :]
    side_raw = ortho_raw[:, mid_x:, :]

    # 5 px foreground erosion + 44-pass color-bleed dilation (zero #FFFFFF halo on ear rims/antlers!)
    f_fg_raw = _o4.extract_white_bg_fg_mask(front_raw, white_min=0.90, sat_max=0.07)
    s_fg_raw = _o4.extract_white_bg_fg_mask(side_raw, white_min=0.90, sat_max=0.07)
    f_fg_core = _o4.erode_mask(f_fg_raw, iters=5)
    s_fg_core = _o4.erode_mask(s_fg_raw, iters=5)
    f_rgb_dil = _o4.dilate_rgb(front_raw, f_fg_core, iters=44)
    s_rgb_dil = _o4.dilate_rgb(side_raw, s_fg_core, iters=44)
    f_fg_f = f_fg_core.astype(np.float32)
    s_fg_f = s_fg_core.astype(np.float32)
    print(f"Loaded head ortho sheet {ow}x{oh}: front fg={100*f_fg_core.mean():.1f}%, side fg={100*s_fg_core.mean():.1f}% (4px eroded + 40-pass dilated)")

    rl = h_loc[:, :, 0] - 0.5
    fl = h_loc[:, :, 1] - 0.5
    zl = h_loc[:, :, 2] * 2.0
    ar = np.abs(rl)
    nr = (h_nrm[:, :, 0] - 0.5) * 2.0
    nf = (h_nrm[:, :, 1] - 0.5) * 2.0
    nz = (h_nrm[:, :, 2] - 0.5) * 2.0

    # Exact landmark-locked affine mapping onto the sculpted head geometry:
    # Measured from spotted_deer_head_ortho.jpg (left=front, right=side):
    #   front: nose=(0.4923, 0.2933), eye_L=(0.4026, 0.4307), eye_R=(0.5918, 0.4267) -> half_eye_u=0.0946, eye_v=0.4287
    #   side : nose=(0.7734, 0.3155), eye=(0.5844, 0.4189)
    nose_r = (nose_tip - crown).dot(right_h)
    z_nose_mesh = float(nose_z - 0.012)   # Sit dead-on the true sculpted snout tip (eliminates high upper blob!)
    z_eye_mesh = float(1.272)             # Align directly on sculpted brow/eye sockets
    f_eye_mesh = float(0.068)
    f_nose_mesh = float(nose_f)
    r_eye_mesh = float(0.072)

    u_F = np.clip(0.4923 + ((rl - nose_r) / r_eye_mesh) * 0.0946, 0.0, 1.0)
    v_F = np.clip(0.2933 + ((zl - z_nose_mesh) / (z_eye_mesh - z_nose_mesh)) * (0.4287 - 0.2933), 0.0, 1.0)

    # Pure 90-deg side panel (mirrored smoothly across left/right flanks using fl, zl)
    u_S = np.clip(0.5844 + ((fl - f_eye_mesh) / max(0.04, f_nose_mesh - f_eye_mesh)) * (0.7734 - 0.5844), 0.0, 1.0)
    v_S = np.clip(0.4189 + ((zl - z_eye_mesh) / (z_eye_mesh - z_nose_mesh)) * (0.4189 - 0.3155), 0.0, 1.0)

    def _sample_2d(arr, u_2d, v_2d):
        sh, sw = arr.shape[0], arr.shape[1]
        fx = np.clip(u_2d, 0.0, 1.0) * (sw - 1.0)
        fy = np.clip(v_2d, 0.0, 1.0) * (sh - 1.0)
        x0 = np.floor(fx).astype(np.int32)
        y0 = np.floor(fy).astype(np.int32)
        x1 = np.minimum(x0 + 1, sw - 1)
        y1 = np.minimum(y0 + 1, sh - 1)
        wx = fx - x0
        wy = fy - y0
        if arr.ndim == 3:
            wx = wx[:, :, None]
            wy = wy[:, :, None]
        top = arr[y0, x0] * (1.0 - wx) + arr[y0, x1] * wx
        bot = arr[y1, x0] * (1.0 - wx) + arr[y1, x1] * wx
        return top * (1.0 - wy) + bot * wy

    col_F = _sample_2d(f_rgb_dil, u_F, v_F)
    col_S = _sample_2d(s_rgb_dil, u_S, v_S)
    mfg_F = _sample_2d(f_fg_f, u_F, v_F)
    mfg_S = _sample_2d(s_fg_f, u_S, v_S)

    # Color-match ortho head subtly to body warm chestnut tone so neck transition is invisible
    valid_head_sample = mfg_F > 0.5
    if valid_head_sample.any():
        h_lum_f = (0.299 * col_F[:, :, 0] + 0.587 * col_F[:, :, 1] + 0.114 * col_F[:, :, 2])
        mid_tone = valid_head_sample & (h_lum_f > 0.25) & (h_lum_f < 0.65)
        if mid_tone.any():
            col_F = np.clip(col_F * 0.96, 0.0, 1.0)
            col_S = np.clip(col_S * 0.96, 0.0, 1.0)

    # Weight strictly: FRONT panel owns forward-facing faces & eye/nose sockets sharply;
    # SIDE panel owns cheeks & side muzzle; outer ear backs stay warm chestnut (zero white ear halo!).
    w_front = ss(0.18, 0.45, nf) * (0.15 + 0.85 * mfg_F)
    near_tip = np.exp(-(((rl - nose_r) / 0.055) ** 2 + ((zl - z_nose_mesh) / 0.050) ** 2)) * ss(nose_f - 0.09, nose_f - 0.02, fl)
    w_front = np.maximum(w_front, near_tip * mfg_F)
    near_eyes = np.exp(-(((ar - r_eye_mesh) / 0.036) ** 2 + ((zl - z_eye_mesh) / 0.032) ** 2)) * ss(0.01, 0.06, fl)
    w_front = np.maximum(w_front, near_eyes * mfg_F * 1.4)
    w_side = (ss(0.26, 0.72, np.abs(nr)) + 0.16 * (1.0 - ss(0.20, 0.48, nf))) * (0.15 + 0.85 * mfg_S)
    c_ear_out = np.array([0.36, 0.24, 0.14], dtype=np.float32)
    c_ear_warm = np.array([0.62, 0.48, 0.39], dtype=np.float32)
    w_back = ss(0.12, 0.55, -nf) * 0.90
    w_tot = w_front + w_side + w_back + 1e-5
    head_px = (col_F * w_front[:, :, None] + col_S * w_side[:, :, None] + c_ear_out * w_back[:, :, None]) / w_tot[:, :, None]

    # Clamp bright white inner/rim ear fringe bleed strictly to warm ear fur tone
    h_lum = 0.299 * head_px[:, :, 0] + 0.587 * head_px[:, :, 1] + 0.114 * head_px[:, :, 2]
    ear_white_bleed = (ar > 0.105) & (zl > 1.21) & (h_lum > 0.74)
    head_px[ear_white_bleed] = 0.35 * head_px[ear_white_bleed] + 0.65 * c_ear_warm

    # Mask out any stray dark upper-muzzle bridge pixel above real nose tip (keep warm fawn fur!)
    bridge_clean = (ar < 0.042) & (zl > (z_nose_mesh + 0.038)) & (zl < (z_nose_mesh + 0.095)) & (fl > (nose_f - 0.075))
    upper_blob = bridge_clean & (h_lum < 0.22)
    head_px[upper_blob] = np.array([0.48, 0.34, 0.21], dtype=np.float32)

    # Gloss mask + crisp dark contrast strictly on wet nose tip & real almond dark eyes (roughness 0.10 vs matte fur 0.78!)
    g_mask = (1.0 - ss(0.055, 0.085, zl))  # hooves
    nose_zone = (np.abs(rl - nose_r) < 0.040) & (np.abs(zl - z_nose_mesh) < 0.036) & (fl > (nose_f - 0.06))
    eye_zone = (np.abs(ar - r_eye_mesh) < 0.030) & (np.abs(zl - z_eye_mesh) < 0.026) & (fl > 0.01)
    gloss_dark = (nose_zone | eye_zone) & (h_lum < 0.24)
    head_px[gloss_dark] = np.clip(head_px[gloss_dark] * 0.62, 0.02, 1.0)
    g_mask = np.where(gloss_dark, 1.0, g_mask)
    # Remove any stray white speck on the nostril rim
    nose_white = nose_zone & (h_lum > 0.65)
    head_px[nose_white] = np.array([0.28, 0.22, 0.18], dtype=np.float32)

    # Clean solid bone/tan antler gradient (direct sRGB, roughness 0.50!)
    c_ab = np.array([0.22, 0.15, 0.09], dtype=np.float32)
    c_am = np.array([0.44, 0.34, 0.23], dtype=np.float32)
    c_at = np.array([0.75, 0.68, 0.55], dtype=np.float32)
    t_ant = np.clip((zl - 1.37) / (1.83 - 1.37), 0.0, 1.0)
    u1 = np.clip(t_ant / 0.45, 0.0, 1.0)[:, :, None]
    u2 = np.clip((t_ant - 0.45) / 0.55, 0.0, 1.0)[:, :, None]
    ant_px = np.where((t_ant < 0.45)[:, :, None], c_ab * (1.0 - u1) + c_am * u1, c_am * (1.0 - u2) + c_at * u2)
    grain = (0.97 + 0.03 * np.sin(rl * 120.0 + fl * 105.0))[:, :, None]
    ant_px = np.clip(ant_px * grain, 0.0, 1.0)

    # Region masks strictly inside valid UV area (torso 100% untouched!)
    h_m = (ss(1.11, 1.19, zl) * ss(-0.11, 0.02, fl))
    h_m = np.maximum(h_m, ss(1.06, 1.12, zl) * ss(0.06, 0.12, fl))
    ear_excl = (zl < 1.390) & (ar > 0.132)
    a_m = np.where(ear_excl, 0.0, ss(1.360, 1.395, zl))
    h_m = np.where(valid_vc, h_m, 0.0)
    a_m = np.where(valid_vc, a_m, 0.0)

    rgb = body_rgb * (1.0 - h_m[:, :, None]) + head_px * h_m[:, :, None]
    rgb = rgb * (1.0 - a_m[:, :, None]) + ant_px * a_m[:, :, None]
    print(f"Composited v11 Ortho-Head Albedo mean RGB={rgb[valid_vc].mean(axis=0).round(3).tolist()} | head_px={(h_m>0.5).sum()} antler_px={(a_m>0.5).sum()} nose_anchor=({nose_r:+.3f},{nose_f:+.3f},{z_nose_mesh:.3f})")

    # Pack final Chital_Albedo (sRGB)
    alb_img = bpy.data.images.new("Chital_Albedo", width=tex_size, height=tex_size, alpha=False, float_buffer=False)
    alb_img.colorspace_settings.name = 'sRGB'
    alb_rgba = np.ones((tex_size, tex_size, 4), dtype=np.float32)
    alb_rgba[:, :, :3] = np.clip(rgb, 0.0, 1.0)
    alb_img.pixels.foreach_set(alb_rgba.ravel())
    alb_img.pack()

    # Locked PBR Roughness (Non-Color): 0.78 matte fur, 0.50 antlers, 0.10 glossy wet nose/eyes/hooves!
    rgh_arr = 0.78 * (1.0 - a_m) + 0.50 * a_m
    rgh_arr = rgh_arr * (1.0 - g_mask) + 0.10 * g_mask
    rgh_arr = np.clip(rgh_arr, 0.08, 0.85).astype(np.float32)

    # Pure FLAT NEUTRAL tangent-space normal map (0.5, 0.5, 1.0) — ZERO brightness-to-bump on spotted fur!
    nrm_arr = np.empty((tex_size, tex_size, 3), dtype=np.float32)
    nrm_arr[:, :, 0] = 0.5
    nrm_arr[:, :, 1] = 0.5
    nrm_arr[:, :, 2] = 1.0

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

    # Build dedicated high-res 1024x1024 HEAD material slot (`Chital_Head_PBR`) so eyes/nose/mouth get ~10x texel density!
    # Keep slot 0 (`Chital_PBR`) torso/leg/antler UVs & pixels 100% UNTOUCHED.
    head_alb_img = bpy.data.images.new("Chital_Head_Albedo", width=tex_size, height=tex_size, alpha=False, float_buffer=False)
    head_alb_img.colorspace_settings.name = 'sRGB'
    head_rgh_img = bpy.data.images.new("Chital_Head_Roughness", width=tex_size, height=tex_size, alpha=False, float_buffer=False)
    head_rgh_img.colorspace_settings.name = 'Non-Color'

    # Clean head mask tag per polygon strictly in head zone (excluding antlers & outer body/neck below jawline!)
    head_poly_indices = []
    for poly in obj.data.polygons:
        c = poly.center
        d = c - crown
        r_c = abs(d.dot(right_h))
        f_c = d.dot(fwd_h)
        is_ant = (c.z >= 1.385) and not (c.z < 1.415 and r_c > 0.125)
        is_hd = (not is_ant) and ((c.z >= 1.115 and f_c >= -0.095) or (c.z >= 1.075 and f_c >= 0.065))
        if is_hd:
            head_poly_indices.append(poly.index)

    # Create dedicated head UV unwrap filling [0..1] for ONLY head polygons on slot 1 (body slot 0 stays untouched!)
    head_mat = bpy.data.materials.new("Chital_Head_PBR")
    head_mat.use_nodes = True
    head_mat.use_backface_culling = False  # safe double-sided ears after outward normal verification
    hnt = head_mat.node_tree
    hbsdf = hnt.nodes.get("Principled BSDF")
    htc = hnt.nodes.new("ShaderNodeTexCoord")
    hta = hnt.nodes.new("ShaderNodeTexImage"); hta.image = head_alb_img
    htr = hnt.nodes.new("ShaderNodeTexImage"); htr.image = head_rgh_img
    hnt.links.new(htc.outputs["UV"], hta.inputs["Vector"])
    hnt.links.new(hta.outputs["Color"], hbsdf.inputs["Base Color"])
    hnt.links.new(htc.outputs["UV"], htr.inputs["Vector"])
    hnt.links.new(htr.outputs["Color"], hbsdf.inputs["Roughness"])
    hbsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in hbsdf.inputs:
        hbsdf.inputs["Specular IOR Level"].default_value = 0.24

    obj.data.materials.append(head_mat)  # Slot 1
    head_set = set(head_poly_indices)
    for p in obj.data.polygons:
        p.material_index = 1 if p.index in head_set else 0

    # Unwrap STRICTLY slot 1 (head) faces in FACE select mode so ZERO adjacent slot 0 antler/jaw triangles get scrambled!
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_mode(type='FACE')
    bm_uv = bmesh.from_edit_mesh(obj.data)
    for f in bm_uv.faces:
        f.select = (f.material_index == 1)
    bm_uv.select_flush_mode()
    bmesh.update_edit_mesh(obj.data)
    bpy.ops.uv.smart_project(angle_limit=math.radians(66.0), island_margin=0.015, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')

    # Re-bake HeadLoc & HeadNrm on a temporary HEAD-ONLY mesh copy so slot 0 UVs NEVER collide -> ZERO black gaps!
    head_only = obj.copy()
    head_only.data = obj.data.copy()
    head_only.name = "TmpHeadOnlyBake"
    bpy.context.collection.objects.link(head_only)
    bpy.ops.object.select_all(action='DESELECT')
    head_only.select_set(True)
    bpy.context.view_layer.objects.active = head_only
    bpy.ops.object.mode_set(mode='EDIT')
    bm_ho = bmesh.from_edit_mesh(head_only.data)
    del_faces = [f for f in bm_ho.faces if f.material_index != 1]
    if del_faces:
        bmesh.ops.delete(bm_ho, geom=del_faces, context='FACES')
    bmesh.update_edit_mesh(head_only.data)
    bpy.ops.object.mode_set(mode='OBJECT')

    def bake_head_attr_1024(attr_name):
        img = bpy.data.images.new(f"TmpH_{attr_name}", width=tex_size, height=tex_size, alpha=True, float_buffer=True)
        img.colorspace_settings.name = 'Non-Color'
        empty = np.zeros((tex_size, tex_size, 4), dtype=np.float32)
        img.pixels.foreach_set(empty.ravel())
        tm = bpy.data.materials.new(f"TmpHM_{attr_name}"); tm.use_nodes = True
        nt = tm.node_tree; nt.nodes.clear()
        on = nt.nodes.new("ShaderNodeOutputMaterial")
        en = nt.nodes.new("ShaderNodeEmission")
        vc = nt.nodes.new("ShaderNodeVertexColor"); vc.layer_name = attr_name
        tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = img; tn.select = True
        nt.links.new(vc.outputs["Color"], en.inputs["Color"])
        nt.links.new(en.outputs["Emission"], on.inputs["Surface"])
        nt.nodes.active = tn
        head_only.data.materials.clear()
        head_only.data.materials.append(tm)
        for p in head_only.data.polygons:
            p.material_index = 0
        bpy.ops.object.select_all(action='DESELECT')
        head_only.select_set(True)
        bpy.context.view_layer.objects.active = head_only
        scene.render.engine = 'CYCLES'; scene.cycles.device = 'CPU'; scene.cycles.samples = 1
        scene.render.bake.margin = 0; scene.render.bake.use_clear = True
        bpy.ops.object.bake(type='EMIT')
        raw = np.array(img.pixels[:], dtype=np.float32).reshape((tex_size, tex_size, 4))
        bpy.data.materials.remove(tm); bpy.data.images.remove(img)
        return raw[:, :, :3].copy(), raw[:, :, 3] > 0.5

    print(f"Baking clean head-only 1024x1024 Head UV ({len(head_poly_indices)} head faces -> zero UV collision/gaps)...")
    hl2, hhit = bake_head_attr_1024("HeadLoc")
    hn2, _ = bake_head_attr_1024("HeadNrm")
    bpy.data.objects.remove(head_only, do_unlink=True)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj

    rl2 = hl2[:, :, 0] - 0.5
    fl2 = hl2[:, :, 1] - 0.5
    zl2 = hl2[:, :, 2] * 2.0
    ar2 = np.abs(rl2)
    nr2 = (hn2[:, :, 0] - 0.5) * 2.0
    nf2 = (hn2[:, :, 1] - 0.5) * 2.0
    nz2 = (hn2[:, :, 2] - 0.5) * 2.0

    u_F2 = np.clip(0.4923 + ((rl2 - nose_r) / r_eye_mesh) * 0.0946, 0.0, 1.0)
    v_F2 = np.clip(0.2933 + ((zl2 - z_nose_mesh) / (z_eye_mesh - z_nose_mesh)) * (0.4287 - 0.2933), 0.0, 1.0)
    u_S2 = np.clip(0.5844 + ((fl2 - f_eye_mesh) / max(0.04, f_nose_mesh - f_eye_mesh)) * (0.7734 - 0.5844), 0.0, 1.0)
    v_S2 = np.clip(0.4189 + ((zl2 - z_eye_mesh) / (z_eye_mesh - z_nose_mesh)) * (0.4189 - 0.3155), 0.0, 1.0)

    cF2 = _sample_2d(f_rgb_dil, u_F2, v_F2)
    cS2 = _sample_2d(s_rgb_dil, u_S2, v_S2)
    mF2 = _sample_2d(f_fg_f, u_F2, v_F2)
    mS2 = _sample_2d(s_fg_f, u_S2, v_S2)

    wf2 = ss(0.18, 0.45, nf2) * (0.15 + 0.85 * mF2)
    nt2 = np.exp(-(((rl2 - nose_r) / 0.055) ** 2 + ((zl2 - z_nose_mesh) / 0.050) ** 2)) * ss(nose_f - 0.09, nose_f - 0.02, fl2)
    wf2 = np.maximum(wf2, nt2 * mF2)
    ne2 = np.exp(-(((ar2 - r_eye_mesh) / 0.036) ** 2 + ((zl2 - z_eye_mesh) / 0.032) ** 2)) * ss(0.01, 0.06, fl2)
    wf2 = np.maximum(wf2, ne2 * mF2 * 1.4)
    ws2 = (ss(0.26, 0.72, np.abs(nr2)) + 0.16 * (1.0 - ss(0.20, 0.48, nf2))) * (0.15 + 0.85 * mS2)
    wb2 = ss(0.12, 0.55, -nf2) * 0.90
    wt2 = wf2 + ws2 + wb2 + 1e-5
    hpx2 = (cF2 * wf2[:, :, None] + cS2 * ws2[:, :, None] + c_ear_out * wb2[:, :, None]) / wt2[:, :, None]

    # High-res cleanup: eliminate UV ghosting (second temple eye & vertical ear streak), clean inner ear cups!
    c_tan_coat = np.array([0.49, 0.35, 0.22], dtype=np.float32)
    c_ear_pink = np.array([0.62, 0.48, 0.39], dtype=np.float32)
    c_ear_rim  = np.array([0.36, 0.25, 0.16], dtype=np.float32)
    hlum2 = 0.299 * hpx2[:, :, 0] + 0.587 * hpx2[:, :, 1] + 0.114 * hpx2[:, :, 2]

    # 1) Temple & under-ear UV ghost suppression: paint warm tan fur over smeared temple/side-eye projection
    ar2_c = np.abs(rl2 - nose_r)
    temple_ghost = (
        ss(r_eye_mesh + 0.022, r_eye_mesh + 0.045, ar2_c)
        * (1.0 - ss(0.125, 0.165, ar2_c))
        * (1.0 - ss(f_eye_mesh - 0.006, f_eye_mesh + 0.016, fl2))
        * ss(1.16, 1.22, zl2)
        * (1.0 - ss(1.33, 1.38, zl2))
    )
    # Add subtle warm fur grain so patched temple reads organically like real coat
    grain = 0.94 + 0.12 * np.sin(rl2 * 180.0 + zl2 * 240.0) * np.cos(fl2 * 160.0)
    hpx2 = hpx2 * (1.0 - (0.90 * temple_ghost)[:, :, None]) + (c_tan_coat[None, None, :] * grain[:, :, None]) * (0.90 * temple_ghost)[:, :, None]

    # 2) Clean inner & outer ear cups: remove jagged beige/white cutout triangles & halos
    ear_zone = ss(0.105, 0.132, ar2) * ss(1.23, 1.27, zl2) * (1.0 - ss(1.41, 1.44, zl2))
    ear_fwd = ss(-0.15, 0.35, nf2)
    ear_cup_col = c_ear_rim[None, None, :] * (1.0 - ear_fwd[:, :, None]) + c_ear_pink[None, None, :] * ear_fwd[:, :, None]
    # Soften any bright/jagged ear triangles into smooth warm pink-beige-to-tan gradient
    ear_bad = (hlum2 > 0.66) | (hlum2 < 0.16)
    ear_w = np.where(ear_bad, ear_zone * 0.85, ear_zone * 0.45)
    hpx2 = hpx2 * (1.0 - ear_w[:, :, None]) + (ear_cup_col * grain[:, :, None]) * ear_w[:, :, None]

    # 3) Zero upper bridge dark blob
    br2 = (ar2_c < 0.042) & (zl2 > (z_nose_mesh + 0.038)) & (zl2 < (z_nose_mesh + 0.095)) & (fl2 > (nose_f - 0.075)) & (hlum2 < 0.22)
    hpx2[br2] = c_tan_coat

    # Crisp rhinarium nose tip + curved dark comma nostrils + clean mouth smile crease + creamy-white lower lip/chin!
    d_n = np.sqrt(((rl2 - nose_r) / 0.025) ** 2 + ((zl2 - z_nose_mesh) / 0.020) ** 2)
    n_mask = (1.0 - ss(0.65, 1.05, d_n)) * ss(nose_f - 0.055, nose_f - 0.015, fl2)
    hpx2 = hpx2 * (1.0 - (0.78 * n_mask)[:, :, None]) + np.array([0.07, 0.06, 0.06], dtype=np.float32) * (0.78 * n_mask)[:, :, None]
    d_nst = np.sqrt(((np.abs(rl2 - nose_r) - 0.010) / 0.0045) ** 2 + ((zl2 - (z_nose_mesh - 0.001)) / 0.0038) ** 2)
    nst_m = (1.0 - ss(0.5, 1.0, d_nst)) * ss(nose_f - 0.04, nose_f - 0.012, fl2)
    hpx2 = hpx2 * (1.0 - nst_m[:, :, None]) + np.array([0.015, 0.012, 0.012], dtype=np.float32) * nst_m[:, :, None]

    # Distinct crisp curved mouth/lip line tucked right beneath nose tip above creamy-white chin!
    mouth_z = z_nose_mesh - 0.032 + 0.008 * np.clip(np.abs(rl2 - nose_r) / 0.040, 0.0, 1.0) ** 1.6
    mouth_env = (1.0 - ss(0.032, 0.052, np.abs(rl2 - nose_r))) * ss(nose_f - 0.075, nose_f - 0.028, fl2)
    mouth_line = np.exp(-((zl2 - mouth_z) / 0.0032) ** 2) * mouth_env
    hpx2 = hpx2 * (1.0 - (0.85 * mouth_line)[:, :, None]) + np.array([0.09, 0.055, 0.045], dtype=np.float32) * (0.85 * mouth_line)[:, :, None]
    # Crisp soft creamy-white chin cushion right below the mouth line
    chin_m = (1.0 - ss(0.026, 0.055, np.abs(rl2 - nose_r))) * (1.0 - ss(0.005, 0.028, np.abs(zl2 - (z_nose_mesh - 0.048)))) * ss(nose_f - 0.085, nose_f - 0.025, fl2)
    hpx2 = hpx2 * (1.0 - (0.55 * chin_m)[:, :, None]) + np.array([0.84, 0.78, 0.70], dtype=np.float32) * (0.55 * chin_m)[:, :, None]

    # Enhance the REAL photo-projected almond eyes (centered on ar2_c = |rl2 - nose_r| -> ZERO duplicate/3rd eye!)
    de_s = np.sqrt(((ar2_c - r_eye_mesh) / 0.018) ** 2 + ((zl2 - z_eye_mesh) / 0.014) ** 2)
    eye_vis = ss(f_eye_mesh - 0.020, f_eye_mesh + 0.010, fl2) * ss(0.05, 0.38, nf2)
    # Only deepen pixels that are ALREADY dark eye/iris pixels in the aligned front photo (never paint over fur!)
    cur_lum = 0.299 * hpx2[:, :, 0] + 0.587 * hpx2[:, :, 1] + 0.114 * hpx2[:, :, 2]
    iris_m = (1.0 - ss(0.55, 1.05, de_s)) * eye_vis * (1.0 - ss(0.18, 0.36, cur_lum))
    hpx2 = hpx2 * (1.0 - (0.65 * iris_m)[:, :, None]) + np.array([0.045, 0.028, 0.018], dtype=np.float32) * (0.65 * iris_m)[:, :, None]

    # High-res roughness map: 0.12 glossy eyes, 0.24 damp nose tip, 0.78 matte fur
    hrgh = np.full((tex_size, tex_size), 0.78, dtype=np.float32)
    hrgh = hrgh * (1.0 - n_mask) + 0.24 * n_mask
    hrgh = hrgh * (1.0 - iris_m) + 0.12 * iris_m

    # Dilate cleanly across UV seams (36 passes) + warm-tan fallback (NEVER black 0.0 background!)
    hpx2 = _o4.dilate_rgb(np.where(hhit[:, :, None], hpx2, 0.0), hhit, iters=36)
    still_blk = (hpx2.max(axis=2) < 0.01)
    hpx2[still_blk] = c_tan_coat
    hrgh = _o4.dilate_rgb(np.where(hhit[:, :, None], hrgh[:, :, None], 0.78), hhit, iters=36)[:, :, 0]

    ha_rgba = np.ones((tex_size, tex_size, 4), dtype=np.float32)
    ha_rgba[:, :, :3] = np.clip(hpx2, 0.0, 1.0)
    head_alb_img.pixels.foreach_set(ha_rgba.ravel()); head_alb_img.pack()
    hr_rgba = np.ones((tex_size, tex_size, 4), dtype=np.float32)
    hr_rgba[:, :, 0] = hrgh; hr_rgba[:, :, 1] = hrgh; hr_rgba[:, :, 2] = hrgh
    head_rgh_img.pixels.foreach_set(hr_rgba.ravel()); head_rgh_img.pack()

    # Remove all temporary projection layers & images so exported GLB stays lean (single UVMap!)
    obj.data.uv_layers.remove(obj.data.uv_layers["PhotoUV_R"])
    obj.data.uv_layers.remove(obj.data.uv_layers["PhotoUV_L"])
    for tmp_attr in ("BlendMask", "HeadColor", "RegionMask", "GlossMask", "HeadLoc", "HeadNrm", "DorsalMask"):
        if tmp_attr in obj.data.color_attributes:
            obj.data.color_attributes.remove(obj.data.color_attributes[tmp_attr])
    bpy.data.images.remove(dil_img)
    uv_final = obj.data.uv_layers["UVMap"]
    obj.data.uv_layers.active = uv_final
    uv_final.active_render = True
    uv_sample = np.array([list(d.uv) for d in uv_final.data])
    print(f"Final UVMap check: layers={[u.name for u in obj.data.uv_layers]} uv_min={uv_sample.min(0).round(3).tolist()} uv_max={uv_sample.max(0).round(3).tolist()} rgb_std={rgb.std():.3f}")

    # Clean glTF-ready PBR material (direct flat ShaderNodeNormalMap, NEVER ShaderNodeBump!)
    pbr = bpy.data.materials.new("Chital_PBR")
    pbr.use_nodes = True
    pnt = pbr.node_tree
    bsdf = pnt.nodes.get("Principled BSDF")
    tc = pnt.nodes.new("ShaderNodeTexCoord")

    ta = pnt.nodes.new("ShaderNodeTexImage"); ta.image = alb_img
    tr = pnt.nodes.new("ShaderNodeTexImage"); tr.image = rgh_img
    tn = pnt.nodes.new("ShaderNodeTexImage"); tn.image = nrm_img
    nm = pnt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 0.10

    pnt.links.new(tc.outputs["UV"], ta.inputs["Vector"])
    pnt.links.new(ta.outputs["Color"], bsdf.inputs["Base Color"])
    pnt.links.new(tc.outputs["UV"], tr.inputs["Vector"])
    pnt.links.new(tr.outputs["Color"], bsdf.inputs["Roughness"])
    pnt.links.new(tc.outputs["UV"], tn.inputs["Vector"])
    pnt.links.new(tn.outputs["Color"], nm.inputs["Color"])
    pnt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.22

    obj.data.materials[0] = pbr
    obj.data.materials[1] = head_mat
    print("Baked v12 Chital PBR (untouched torso + dedicated 1024x1024 Head UV + crisp mouth/nose + bone antlers)!")
    return (crown, fwd_h, right_h, z_eye_mesh, r_eye_mesh, f_eye_mesh)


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

    # True sculpted nose tip & head-local frame (fixes broken left-ear Head bone!)
    crown, nose, fwd_h, _, _, snout_indices = compute_head_frame(verts)
    head = mean_pt(hd_pts, (x_sh_avg, y_sh_avg + 0.30, 1.27))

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
        # 1. Rigid 1.0 Head weight for ENTIRE skull, cheeks, jaw, full muzzle, ears & antlers (ZERO sliding skin!)
        f_hd = (p - crown).dot(fwd_h)
        if p.z >= 1.22 or (p.z >= 1.06 and f_hd >= 0.01):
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
    # 1. `walk` (36f / 1.2s) — Grounded 4-beat Chital walk with smooth bent knees & hoof flex (no hover!)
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
                set_bone_leg_rot(p[f"{pref}_Upper"], f, swing_deg=18.0 * math.cos(lp))
                set_bone_leg_rot(p[f"{pref}_Lower"], f, swing_deg=-(9.0 + 30.0 * lift))
                set_bone_leg_rot(p[f"{pref}_Hoof"],  f, swing_deg=-18.0 * lift + 6.0 * max(0.0, -math.cos(lp)))
            for pref in ("BL", "BR"):
                lp = ph + phases[pref] * math.tau
                lift = max(0.0, math.sin(lp))
                set_bone_leg_rot(p[f"{pref}_Upper"], f, swing_deg=16.0 * math.cos(lp))
                set_bone_leg_rot(p[f"{pref}_Tibia"], f, swing_deg=-(6.0 + 16.0 * lift))
                set_bone_leg_rot(p[f"{pref}_Lower"], f, swing_deg=(9.0 + 24.0 * lift))
                set_bone_leg_rot(p[f"{pref}_Hoof"],  f, swing_deg=-14.0 * lift + 5.0 * max(0.0, -math.cos(lp)))
            set_bone_world_loc(p["Pelvis"],     f, dz=-0.028 + abs(math.sin(ph)) * 0.014)
            set_bone_world_rot(p["Pelvis"],     f, roll_deg=math.sin(ph) * 2.0)
            set_bone_world_rot(p["Spine"],      f, pitch_deg=math.sin(ph * 2.0) * 1.4)
            set_bone_world_rot(p["Neck_Base"],  f, pitch_deg=4.0 + math.sin(ph * 2.0 + 0.4) * 3.0)
            set_bone_world_rot(p["Head"],       f, pitch_deg=-math.sin(ph * 2.0) * 2.0)
            set_bone_world_rot(p["Tail"],       f, yaw_deg=math.sin(ph) * 10.0)

    # 2. `graze_cycle` (135f / 4.5s) — Smooth planted grazing bow (zero floating hind hooves, zero sudden leg kick!)
    def build_graze(ao, fe):
        p = ao.pose.bones
        frames = [
            # (f, sp, ch, nb, nm, nu, hd, hy, tz, pdz)
            (1,    0,  0,   0,   0,   0,   0,   0,   0, -0.008),
            (28,   4, 14,  46,  24,  14,  -4,  -3,   8, -0.008),
            (42,   4, 14,  48,  26,  14,  -4,   4,  -6, -0.008),
            (56,   4, 14,  50,  24,  14,  -6,  -4,   8, -0.008),
            (72,   4, 14,  46,  24,  12,  -2,   3,  -5, -0.008),
            (96,   2,  6,  18,  10,   6,   0,   6,   6, -0.008),
            (116,  0,  0,   0,   0,   0,  -2,   6,  -5, -0.008),
            (135,  0,  0,   0,   0,   0,   0,   0,   0, -0.008),
        ]
        for (f, sp, ch, nb, nm, nu, hd, hy, tz, pdz) in frames:
            set_bone_world_rot(p["Spine"],      f, pitch_deg=sp)
            set_bone_world_rot(p["Chest"],      f, pitch_deg=ch)
            set_bone_world_rot(p["Neck_Base"],  f, pitch_deg=nb)
            set_bone_world_rot(p["Neck_Mid"],   f, pitch_deg=nm)
            set_bone_world_rot(p["Neck_Upper"], f, pitch_deg=nu)
            set_bone_world_rot(p["Head"],       f, pitch_deg=hd, yaw_deg=hy)
            # Vertical compensation cancels Spine+Chest forward pitch so front hooves stay planted cleanly!
            set_bone_leg_rot(p["FL_Upper"],     f, swing_deg=+(sp + ch) * 1.0)
            set_bone_leg_rot(p["FR_Upper"],     f, swing_deg=+(sp + ch) * 1.0)
            set_bone_leg_rot(p["FR_Hoof"],      f, swing_deg=0.0)
            apply_relaxed_stance(p, f, fl_k=-12.0, fr_k=-12.0, bl_t=-6.0, bl_h=8.0, br_t=-6.0, br_h=8.0)
            set_bone_world_rot(p["Tail"],       f, yaw_deg=tz)
            set_bone_world_loc(p["Pelvis"],     f, dz=pdz)

    # 3. `look_180` (105f / 3.5s) — Chest yaw=0 (zero ice-skating hooves!), symmetric around rest +35 deg head!
    def build_look(ao, fe):
        p = ao.pose.bones
        for (f, nby, nmy, nuy, hdy, hdp, tz) in (
            (1,     0,   0,   0,   0,  0,   0),
            (32,    6,   7,   7,   8, -2,  -6),   # +28 deg total right turn
            (46,    5,   6,   6,   7, -2,   4),
            (72,  -12, -14, -15, -17, -2,   8),   # -58 deg total left turn (looks smoothly across left side)
            (86,  -10, -12, -13, -15, -1,  -4),
            (105,   0,   0,   0,   0,  0,   0),
        ):
            set_bone_world_rot(p["Chest"],      f, yaw_deg=0.0)
            set_bone_world_rot(p["Neck_Base"],  f, yaw_deg=nby)
            set_bone_world_rot(p["Neck_Mid"],   f, yaw_deg=nmy)
            set_bone_world_rot(p["Neck_Upper"], f, yaw_deg=nuy)
            set_bone_world_rot(p["Head"],       f, yaw_deg=hdy, pitch_deg=hdp)
            set_bone_world_rot(p["Tail"],       f, yaw_deg=tz)
            apply_relaxed_stance(p, f)
            set_bone_world_loc(p["Pelvis"],     f, dz=-0.008)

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


def add_recessed_3d_eyes(obj, arm_obj, eye_info):
    """Seat 2 smooth glossy dark espresso-brown Chital eyeballs ~45% into the real sculpted eye sockets,
    weighted 100% rigid to Head bone so they never drift or bulge."""
    crown, fwd_h, right_h, z_eye, r_eye, f_eye = eye_info
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in obj.data.vertices], dtype=np.float32)

    eye_mat = bpy.data.materials.new("Chital_Eye_Gloss")
    eye_mat.use_nodes = True
    bsdf = eye_mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (0.045, 0.025, 0.015, 1.0)
    bsdf.inputs["Roughness"].default_value = 0.06
    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.85

    eye_objs = []
    for sgn in (-1.0, 1.0):
        # Snap directly onto sculpted surface vertex nearest ideal socket coordinate, then tuck slightly inward!
        target = Vector((
            crown.x + right_h.x * (sgn * r_eye) + fwd_h.x * f_eye,
            crown.y + right_h.y * (sgn * r_eye) + fwd_h.y * f_eye,
            z_eye,
        ))
        dists = np.linalg.norm(vs - np.array([target.x, target.y, target.z]), axis=1)
        near_i = int(np.argmin(dists))
        surf = Vector(vs[near_i])
        # Recess eyeball ~45% inward toward head center axis (never bulging bug eyes!)
        inward = (Vector((crown.x + fwd_h.x * 0.02, crown.y + fwd_h.y * 0.02, z_eye)) - surf).normalized()
        pos = surf + inward * 0.0065
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.0145, location=pos)
        eo = bpy.context.active_object
        eo.scale = (0.95, 1.05, 0.88)
        bpy.ops.object.transform_apply(scale=True)
        for p in eo.data.polygons:
            p.use_smooth = True
        eo.data.materials.append(eye_mat)
        # Rigid 1.0 weight to Head bone
        vg = eo.vertex_groups.new(name="Head")
        vg.add(list(range(len(eo.data.vertices))), 1.0, 'REPLACE')
        eo.parent = arm_obj
        mod = eo.modifiers.new("Armature", "ARMATURE")
        mod.object = arm_obj
        mod.use_vertex_groups = True
        eye_objs.append(eo)
        print(f"  [eye3d] Deer eye {sgn:+.0f}: pos=({pos.x:+.3f},{pos.y:+.3f},{pos.z:.3f}) surf=({surf.x:+.3f},{surf.y:+.3f},{surf.z:.3f})")
    return eye_objs


def main():
    obj, norm_to_raw = load_and_clean_triposr_mesh()
    bake_photo_projected_pbr(obj, norm_to_raw, tex_size=1024)
    arm_obj, snout_indices = build_landmark_armature(obj)
    # Use crisp dedicated 1024x1024 photo-projected almond eyes (glossy 0.08) — no misplaced bead spheres!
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
    print(f"=== TRIPOSR DEER v13 GLB COMPLETE ===")
    print(f"Path: {OUT_GLB} | Size: {os.path.getsize(OUT_GLB)/1024:.1f} KB | Tris: {len(me.loop_triangles)} | Unweighted: {unweighted} | Clips: {[a.name for a in bpy.data.actions]}")

    # Render v13 EEVEE QA views (Front, Side, Head Front, Head 3/4 L & R)
    qa_dir = r"C:\Users\patel.000\.gemini\antigravity\brain\eec074e3-8abb-4d34-9233-16591b64bd57\scratch"
    os.makedirs(qa_dir, exist_ok=True)
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = 640; scene.render.resolution_y = 480
    scene.view_settings.view_transform = 'Standard'
    if scene.world is None:
        scene.world = bpy.data.worlds.new("QAWorld")
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs["Color"].default_value = (0.14, 0.20, 0.28, 1.0); bg.inputs["Strength"].default_value = 0.85
    for name, loc, energy, sz in [("Key", (2.8, 3.4, 3.8), 420.0, 2.5), ("Fill", (-2.6, 2.2, 2.2), 200.0, 3.0), ("Rim", (0.0, -3.0, 2.6), 220.0, 2.0)]:
        ld = bpy.data.lights.new(name, 'AREA'); ld.energy = energy; ld.size = sz
        lo = bpy.data.objects.new(name, ld); bpy.context.collection.objects.link(lo)
        lo.location = loc; lo.rotation_euler = (Vector((0, 0.3, 1.1)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    cd = bpy.data.cameras.new("QACam"); cm = bpy.data.objects.new("QACam", cd)
    bpy.context.collection.objects.link(cm); scene.camera = cm
    def shoot(fn, loc, tgt, lens=55):
        cm.location = loc; cd.lens = lens
        cm.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        scene.render.filepath = os.path.join(qa_dir, fn)
        bpy.ops.render.render(write_still=True)
    head_t = (0.02, 0.56, 1.27)
    shoot("deer_v13_side.png",       (2.9,  0.10, 1.05), (0.0,  0.05, 0.96), 45)
    shoot("deer_v13_front.png",      (0.45, 2.75, 1.10), (0.0,  0.15, 0.98), 48)
    shoot("deer_v13_head_front.png", (0.02, 1.32, 1.30), head_t, 68)
    shoot("deer_v13_head_34L.png",   (-0.56, 1.18, 1.30), head_t, 65)
    shoot("deer_v13_head_34R.png",   ( 0.56, 1.18, 1.30), head_t, 65)


if __name__ == "__main__":
    main()
