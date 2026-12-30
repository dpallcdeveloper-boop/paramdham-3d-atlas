r"""
Paramdham 3D Atlas — Headless Blender Chital Spotted Deer (.glb) Forge v3
Built per `glb-3d-asset-forge/SKILL.md` (Track A + Track D Delighted Photo Projection).

Key v3 Upgrades:
  1. ZERO synthetic polka-dots & ZERO mirror-tile wallpaper seams!
     Direct 1-to-1 bilinear un-tiled photo projection from `assets-hq/fauna-flora/spotted_deer.jpg`
     with Track D coarse-grid illumination delighting + 28-pass morphological foreground dilation
     (zero black background bleed) + finite-difference tangent-space normal maps!
  2. Dedicated real-photo material slots:
     - `Chital_Body`     (1024x512): entire un-tiled spotted flank rump -> chest
     - `Chital_NeckFace` (512x512):  split atlas — real white-throat neck (V 0..0.5) + real face (V 0.5..1)
     - `Chital_Legs`     (256x512):  unspotted sunlit leg fur fading to pale fetlocks
     - `Chital_Antler`   (256x512):  real mottled taupe-brown antler bone fading to warm ivory tips
  3. Smooth 3-bone neck (`Neck_Base -> Neck_Mid -> Neck_Upper -> Head`) eliminates cheek pinch when grazing!
  4. True multi-joint bending legs:
     - Front: `FL/FR_Upper -> Lower -> Hoof`
     - Hind:  `BL/BR_Upper -> Tibia -> Lower -> Hoof` (real stifle + hock + fetlock!)
     - ALWAYS maintains a 12-15 deg shock-absorbing joint bend in stance, folds 44-48 deg on swing/lift,
       and flexes hooves 18-22 deg through push-off and touchdown!

Run headless:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python scripts/forge_spotted_deer_glb.py
"""

import math
import os

import bpy
import bmesh
import numpy as np
from mathutils import Vector, Matrix, Euler


SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
MODELS_DIR = os.path.join(REPO_ROOT, "models")
OUT_GLB = os.path.join(MODELS_DIR, "spotted_deer.glb")
REF_PATH = os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "spotted_deer.jpg")
os.makedirs(MODELS_DIR, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
scene.frame_start = 1
scene.frame_end = 135


# ---------------------------------------------------------------------------
# 1. Track D Photo Processing Helpers (Delighting, Morphological Dilation, Bilinear Resize)
# ---------------------------------------------------------------------------
def load_img_rgb(path):
    img = bpy.data.images.load(path, check_existing=True)
    w, h = img.size[0], img.size[1]
    arr = np.array(img.pixels[:], dtype=np.float32).reshape((h, w, 4))[:, :, :3].copy()
    bpy.data.images.remove(img)
    return arr


def box_blur_masked(rgb, mask, radius=10, passes=2):
    """Smooth foreground illumination ignoring black background pixels."""
    num = rgb * mask[:, :, None]
    den = mask.copy()
    for _ in range(passes):
        acc_n = np.zeros_like(num)
        acc_d = np.zeros_like(den)
        for dy in (-radius, -radius // 2, 0, radius // 2, radius):
            for dx in (-radius, -radius // 2, 0, radius // 2, radius):
                acc_n += np.roll(np.roll(num, dy, axis=0), dx, axis=1)
                acc_d += np.roll(np.roll(den, dy, axis=0), dx, axis=1)
        num = acc_n
        den = acc_d
    return num / np.maximum(den[:, :, None], 1e-4)


def delight_foreground(arr, fg_mask):
    """Track D coarse-grid illumination flattening so shadows don't fight Three.js lights."""
    lum = (0.299 * arr[:, :, 0] + 0.587 * arr[:, :, 1] + 0.114 * arr[:, :, 2]).astype(np.float32)
    valid_lum = lum[fg_mask]
    mean_lum = float(np.median(valid_lum)) if valid_lum.size > 0 else 0.45
    smooth_lum = box_blur_masked(lum[:, :, None], fg_mask.astype(np.float32), radius=24, passes=2)[:, :, 0]
    scale = np.clip((mean_lum / np.maximum(smooth_lum, 0.08)) ** 0.34, 0.86, 1.30)
    out = arr.copy()
    out[fg_mask] = np.clip(arr[fg_mask] * scale[fg_mask, None] * 1.04, 0.0, 1.0)
    return out


def dilate_foreground(arr, fg_mask, iters=28):
    """Morphological 4-neighbor foreground dilation so ZERO black background ever bleeds into UVs."""
    out = arr.copy()
    valid = fg_mask.copy()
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


def bilinear_resize(patch, out_h, out_w):
    """Clean bilinear numpy resize (NO nearest-neighbor pixelation, NO mirror tiling!)."""
    ph, pw = patch.shape[0], patch.shape[1]
    ys = np.linspace(0.0, ph - 1.0, out_h, dtype=np.float32)
    xs = np.linspace(0.0, pw - 1.0, out_w, dtype=np.float32)
    y0 = np.floor(ys).astype(np.int32)
    x0 = np.floor(xs).astype(np.int32)
    y1 = np.minimum(y0 + 1, ph - 1)
    x1 = np.minimum(x0 + 1, pw - 1)
    wy = (ys - y0)[:, None, None]
    wx = (xs - x0)[None, :, None]
    top = patch[y0[:, None], x0[None, :], :] * (1.0 - wx) + patch[y0[:, None], x1[None, :], :] * wx
    bot = patch[y1[:, None], x0[None, :], :] * (1.0 - wx) + patch[y1[:, None], x1[None, :], :] * wx
    return np.clip(top * (1.0 - wy) + bot * wy, 0.0, 1.0).astype(np.float32)


def height_to_tangent_normal(height, strength=0.95):
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * strength
    nx, ny, nz = -dx, -dy, np.ones_like(height)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    return np.stack([(nx / nlen) * 0.5 + 0.5, (ny / nlen) * 0.5 + 0.5, (nz / nlen) * 0.5 + 0.5], axis=-1).astype(np.float32)


def make_packed_image(name, arr, is_srgb=True):
    h, w = arr.shape[0], arr.shape[1]
    img = bpy.data.images.new(name=name, width=w, height=h, alpha=False, float_buffer=False)
    rgba = np.ones((h, w, 4), dtype=np.float32)
    if arr.ndim == 2:
        rgba[:, :, 0] = arr; rgba[:, :, 1] = arr; rgba[:, :, 2] = arr
    else:
        rgba[:, :, :3] = np.clip(arr, 0.0, 1.0)
    img.colorspace_settings.name = 'sRGB' if is_srgb else 'Non-Color'
    img.pixels.foreach_set(rgba.ravel())
    img.pack()
    return img


def make_pbr_mat(name, alb_arr, nrm_strength=0.95, rgh_base=0.76, rgh_var=0.14, spec=0.26, metallic=0.0):
    lum = (0.299 * alb_arr[:, :, 0] + 0.587 * alb_arr[:, :, 1] + 0.114 * alb_arr[:, :, 2]).astype(np.float32)
    rgh = np.clip(rgh_base - (lum - 0.35) * rgh_var, rgh_base - 0.12, rgh_base + 0.10)
    nrm = height_to_tangent_normal(lum, strength=nrm_strength)

    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tc = nt.nodes.new("ShaderNodeTexCoord")

    ta = nt.nodes.new("ShaderNodeTexImage"); ta.image = make_packed_image(name + "_Alb", alb_arr, True)
    tr = nt.nodes.new("ShaderNodeTexImage"); tr.image = make_packed_image(name + "_Rgh", rgh, False)
    tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = make_packed_image(name + "_Nrm", nrm, False)
    nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 0.58

    nt.links.new(tc.outputs["UV"], ta.inputs["Vector"])
    nt.links.new(ta.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tc.outputs["UV"], tr.inputs["Vector"])
    nt.links.new(tr.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(tc.outputs["UV"], tn.inputs["Vector"])
    nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])

    bsdf.inputs["Metallic"].default_value = metallic
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = spec
    return m


def make_materials():
    raw = load_img_rgb(REF_PATH)
    sh, sw = raw.shape[0], raw.shape[1]
    fg = raw.max(axis=2) > 0.045
    delit = delight_foreground(raw, fg)
    clean = dilate_foreground(delit, fg, iters=28)

    def crop(x0, x1, y0, y1):
        return clean[int(sh * y0):int(sh * y1), int(sw * x0):int(sw * x1), :].copy()

    # 1. UN-TILED 1-to-1 full spotted flank (rump left -> chest right, belly bottom -> spine top!)
    body_alb = bilinear_resize(crop(0.195, 0.605, 0.365, 0.580), 512, 1024)

    # 2. Split real photo atlas: neck+white-throat (V 0..0.5) & real deer face (V 0.5..1.0)
    #    Use stricter lum > 0.18 mask so zero dark background strips bleed onto throat/muzzle!
    n_fg = raw.mean(axis=2) > 0.16
    n_clean = dilate_foreground(delit, n_fg, iters=32)
    def ncrop(x0, x1, y0, y1):
        return n_clean[int(sh * y0):int(sh * y1), int(sw * x0):int(sw * x1), :].copy()
    neck_alb = bilinear_resize(ncrop(0.575, 0.725, 0.435, 0.605), 256, 512)
    face_alb = bilinear_resize(ncrop(0.640, 0.768, 0.590, 0.712), 256, 512)
    neckface_alb = np.concatenate([neck_alb, face_alb], axis=0)  # bottom=neck, top=face

    # 3. Clean unspotted sunlit leg fur (NO black background gaps or horizontal bands!)
    v_leg = np.linspace(0.0, 1.0, 512, dtype=np.float32)[:, None, None]
    u_leg = np.linspace(0.0, 1.0, 256, dtype=np.float32)[None, :, None]
    rng_leg = np.random.default_rng(19)
    l_grain = rng_leg.normal(0.0, 0.015, (512, 256, 1)).astype(np.float32)
    # Sample pure golden upper leg mean & pale cream lower fetlock mean directly from photo!
    top_patch = ncrop(0.555, 0.600, 0.340, 0.400)
    mid_patch = ncrop(0.515, 0.545, 0.220, 0.270)
    c_top = np.array(top_patch.mean(axis=(0, 1)), dtype=np.float32)
    c_mid = np.array(mid_patch.mean(axis=(0, 1)), dtype=np.float32)
    c_low = np.array([0.82, 0.70, 0.52], dtype=np.float32)
    t1 = np.clip((v_leg - 0.10) / 0.38, 0.0, 1.0)
    t2 = np.clip((v_leg - 0.48) / 0.45, 0.0, 1.0)
    leg_base = c_low[None, None, :] * (1.0 - t1) + c_mid[None, None, :] * t1
    legs_alb = np.clip(leg_base * (1.0 - t2) + c_top[None, None, :] * t2 + l_grain, 0.0, 1.0).astype(np.float32)

    # 4. Real mottled weathered taupe-brown antler bone fading cleanly to warm ivory tips (ZERO black bands!)
    v_lin = np.linspace(0.0, 1.0, 512, dtype=np.float32)[:, None, None]
    a_grain = rng_leg.normal(0.0, 0.022, (512, 256, 1)).astype(np.float32)
    c_ant_base = np.array([0.46, 0.36, 0.26], dtype=np.float32)
    c_ant_tip = np.array([0.84, 0.77, 0.64], dtype=np.float32)
    antler_alb = np.clip(c_ant_base[None, None, :] * (1.0 - v_lin) + c_ant_tip[None, None, :] * v_lin + a_grain, 0.0, 1.0).astype(np.float32)

    def simple_mat(name, rgba, rough, metallic=0.0):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        b = m.node_tree.nodes.get("Principled BSDF")
        b.inputs["Base Color"].default_value = rgba
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metallic
        return m

    return {
        "body":       make_pbr_mat("Chital_Body", body_alb, nrm_strength=0.95, rgh_base=0.78, rgh_var=0.14),
        "neckface":   make_pbr_mat("Chital_NeckFace", neckface_alb, nrm_strength=0.85, rgh_base=0.76, rgh_var=0.12),
        "legs":       make_pbr_mat("Chital_Legs", legs_alb, nrm_strength=0.80, rgh_base=0.76, rgh_var=0.12),
        "antler":     make_pbr_mat("Chital_Antler", antler_alb, nrm_strength=1.25, rgh_base=0.68, rgh_var=0.16, spec=0.22),
        "hoof":       simple_mat("Chital_Hoof", (0.09, 0.08, 0.07, 1.0), 0.34),
        "nose":       simple_mat("Chital_Nose", (0.07, 0.06, 0.055, 1.0), 0.22),
        "eye":        simple_mat("Chital_Eye", (0.025, 0.02, 0.018, 1.0), 0.05),
        "inner_ear":  simple_mat("Chital_InnerEar", (0.80, 0.67, 0.56, 1.0), 0.72),
        "tail_white": simple_mat("Chital_TailWhite", (0.94, 0.91, 0.85, 1.0), 0.78),
    }


# ---------------------------------------------------------------------------
# 2. Smooth Organic BMesh Lofting & Sculpted Deer Anatomy
# ---------------------------------------------------------------------------
def add_lofted_tube(bm, uv_layer, stations, segs=16, mat_fn=None, uv_fn=None,
                    cap_start=True, cap_end=True, weight_fn=None, dl=None):
    rings = []
    ring_ts = []
    n = len(stations)
    world_up = Vector((0.0, 0.0, 1.0))
    world_fwd = Vector((0.0, 1.0, 0.0))

    for i, st in enumerate(stations):
        pos = Vector(st[0])
        rx, rz = st[1], st[2]
        if i == 0:
            tan = (Vector(stations[1][0]) - pos).normalized()
        elif i == n - 1:
            tan = (pos - Vector(stations[n - 2][0])).normalized()
        else:
            tan = (Vector(stations[i + 1][0]) - Vector(stations[i - 1][0])).normalized()
        if tan.length < 1e-6:
            tan = Vector((0.0, 1.0, 0.0))
        ref = world_up if abs(tan.dot(world_up)) < 0.88 else world_fwd
        right = tan.cross(ref).normalized()
        up = right.cross(tan).normalized()
        if right.x < -0.5:
            right = -right
            up = -up
        ring = []
        t_val = i / max(1, n - 1)
        for j in range(segs):
            ang = (j / segs) * math.tau
            vp = pos + right * (math.cos(ang) * rx) + up * (math.sin(ang) * rz)
            v = bm.verts.new(vp)
            if dl is not None and weight_fn is not None:
                for gi, w in weight_fn(vp, t_val).items():
                    if w > 1e-4:
                        v[dl][gi] = w
            ring.append(v)
        rings.append(ring)
        ring_ts.append(t_val)

    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        t_mid = 0.5 * (ring_ts[i] + ring_ts[i + 1])
        m_i = mat_fn(t_mid) if mat_fn else 0
        for j in range(segs):
            jn = (j + 1) % segs
            f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
            f.material_index = m_i
            f.smooth = True
            if uv_fn:
                for lp in f.loops:
                    lp[uv_layer].uv = uv_fn(lp.vert.co, m_i, t_mid)

    for end_idx, rev in ((0, True), (-1, False)):
        if (end_idx == 0 and not cap_start) or (end_idx == -1 and not cap_end):
            continue
        r = rings[end_idx]
        t_val = ring_ts[end_idx]
        m_i = mat_fn(t_val) if mat_fn else 0
        c = sum((v.co for v in r), Vector()) / len(r)
        vc = bm.verts.new(c)
        if dl is not None and weight_fn is not None:
            for gi, w in weight_fn(c, t_val).items():
                if w > 1e-4:
                    vc[dl][gi] = w
        for j in range(segs):
            jn = (j + 1) % segs
            verts = (r[jn], r[j], vc) if rev else (r[j], r[jn], vc)
            f = bm.faces.new(verts)
            f.material_index = m_i
            f.smooth = True
            if uv_fn:
                for lp in f.loops:
                    lp[uv_layer].uv = uv_fn(lp.vert.co, m_i, t_val)


def add_uv_sphere(bm, uv_layer, center, radii, segs=10, rings=7, mat_idx=0, dl=None, vg_i=None):
    mat = Matrix.Translation(Vector(center)) @ Matrix.Diagonal((radii[0], radii[1], radii[2], 1.0))
    ret = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0, matrix=mat)
    vs = set(ret["verts"])
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = mat_idx
            f.smooth = True
            for lp in f.loops:
                lp[uv_layer].uv = (0.5, 0.5)
    if dl is not None and vg_i is not None:
        for v in ret["verts"]:
            v[dl][vg_i] = 1.0


def clamp01(x):
    return max(0.0, min(1.0, x))


def build_deer_mesh(mats):
    mesh = bpy.data.meshes.new("SpottedDeer_Mesh")
    obj = bpy.data.objects.new("SpottedDeer", mesh)
    scene.collection.objects.link(obj)

    mat_order = ["body", "neckface", "legs", "antler", "hoof", "nose", "eye", "inner_ear", "tail_white"]
    mi = {k: i for i, k in enumerate(mat_order)}
    for k in mat_order:
        obj.data.materials.append(mats[k])

    bone_names = [
        "Root", "Pelvis", "Spine", "Chest",
        "Neck_Base", "Neck_Mid", "Neck_Upper", "Head",
        "Ear_L", "Ear_R", "Tail",
        "FL_Upper", "FL_Lower", "FL_Hoof",
        "FR_Upper", "FR_Lower", "FR_Hoof",
        "BL_Upper", "BL_Tibia", "BL_Lower", "BL_Hoof",
        "BR_Upper", "BR_Tibia", "BR_Lower", "BR_Hoof",
    ]
    vg = {bn: obj.vertex_groups.new(name=bn).index for bn in bone_names}

    bm = bmesh.new()
    dl = bm.verts.layers.deform.verify()
    uv = bm.loops.layers.uv.verify()

    def nw(wd):
        s = sum(v for v in wd.values() if v > 0)
        return {vg["Spine"]: 1.0} if s <= 1e-6 else {k: v / s for k, v in wd.items() if v > 1e-4}

    # --- 2A. Continuous Sculpted Torso -> 3-Bone Graceful Neck -> Refined Head (19 stations!) ---
    # Zero angular cheek pinch when bowing to graze!
    torso_neck_head = [
        ((0.0, -0.58, 0.79), 0.105, 0.105),  # 0  rump cap
        ((0.0, -0.49, 0.81), 0.175, 0.168),  # 1  haunch rear
        ((0.0, -0.36, 0.79), 0.212, 0.208),  # 2  muscular haunch
        ((0.0, -0.19, 0.77), 0.184, 0.194),  # 3  tucked flank/waist
        ((0.0, -0.02, 0.76), 0.192, 0.214),  # 4  ribcage mid
        ((0.0,  0.16, 0.76), 0.206, 0.232),  # 5  barrel chest
        ((0.0,  0.31, 0.80), 0.186, 0.218),  # 6  shoulder / withers
        ((0.0,  0.39, 0.86), 0.136, 0.162),  # 7  lower neck base
        ((0.0,  0.45, 0.95), 0.112, 0.132),  # 8  neck low-mid
        ((0.0,  0.50, 1.05), 0.096, 0.112),  # 9  neck mid
        ((0.0,  0.54, 1.15), 0.086, 0.098),  # 10 neck upper
        ((0.0,  0.57, 1.24), 0.080, 0.088),  # 11 throat latch
        ((0.0,  0.61, 1.28), 0.092, 0.098),  # 12 back cranium / brow
        ((0.0,  0.67, 1.27), 0.086, 0.092),  # 13 eye socket / brow ridge
        ((0.0,  0.74, 1.23), 0.068, 0.076),  # 14 lower cheek
        ((0.0,  0.80, 1.19), 0.052, 0.058),  # 15 nose bridge
        ((0.0,  0.86, 1.16), 0.041, 0.045),  # 16 slender muzzle
        ((0.0,  0.90, 1.15), 0.032, 0.034),  # 17 nose pad root
    ]

    def body_weight(_vp, t):
        if t < 0.14:
            return {vg["Pelvis"]: 1.0}
        elif t < 0.25:
            a = (t - 0.14) / 0.11
            return nw({vg["Pelvis"]: 1.0 - a, vg["Spine"]: a})
        elif t < 0.36:
            a = (t - 0.25) / 0.11
            return nw({vg["Spine"]: 1.0 - a, vg["Chest"]: a})
        elif t < 0.45:
            a = (t - 0.36) / 0.09
            return nw({vg["Chest"]: 1.0 - a, vg["Neck_Base"]: a})
        elif t < 0.56:
            a = (t - 0.45) / 0.11
            return nw({vg["Neck_Base"]: 1.0 - a, vg["Neck_Mid"]: a})
        elif t < 0.67:
            a = (t - 0.56) / 0.11
            return nw({vg["Neck_Mid"]: 1.0 - a, vg["Neck_Upper"]: a})
        elif t < 0.74:
            a = (t - 0.67) / 0.07
            return nw({vg["Neck_Upper"]: 1.0 - a, vg["Head"]: a})
        return {vg["Head"]: 1.0}

    def body_mat(t):
        return mi["body"] if t < 0.42 else mi["neckface"]

    def body_uv(co, m_i, _t):
        if m_i == mi["body"]:
            # Direct 1-to-1 UN-TILED projection of spotted_deer.jpg flank!
            u = clamp01((co.y + 0.58) / 0.96)
            v = clamp01((co.z - 0.56) / 0.46)
            return (u, v)
        # Neck (bottom half V: 0.03..0.47) vs Face (top half V: 0.53..0.97)
        if co.z < 1.18 and co.y < 0.61:
            u = clamp01((co.y - 0.32) / 0.30)
            v = clamp01((co.z - 0.76) / 0.46) * 0.44 + 0.03
            return (u, v)
        u = clamp01((co.y - 0.56) / 0.35)
        v = clamp01((co.z - 1.12) / 0.23) * 0.44 + 0.53
        return (u, v)

    add_lofted_tube(bm, uv, torso_neck_head, segs=18, mat_fn=body_mat, uv_fn=body_uv,
                    cap_start=True, cap_end=True, weight_fn=body_weight, dl=dl)

    # Dark wet nose pad + sculpted brow ridges around sunken glossy dark eyes (NO protruding marbles!)
    add_uv_sphere(bm, uv, (0.0, 0.910, 1.150), (0.029, 0.021, 0.024), segs=10, rings=7,
                  mat_idx=mi["nose"], dl=dl, vg_i=vg["Head"])
    for side in (-1.0, 1.0):
        # Soft brow lid cushion above/around eye
        add_uv_sphere(bm, uv, (side * 0.068, 0.668, 1.278), (0.025, 0.030, 0.015), segs=8, rings=6,
                      mat_idx=mi["neckface"], dl=dl, vg_i=vg["Head"])
        add_uv_sphere(bm, uv, (side * 0.070, 0.674, 1.264), (0.017, 0.020, 0.017), segs=10, rings=7,
                      mat_idx=mi["eye"], dl=dl, vg_i=vg["Head"])

    # --- 2B. Wide Alert Cupped Chital Ears (outer photo fur + warm cream-tan inner ear) ---
    for side, bn in ((-1.0, "Ear_L"), (1.0, "Ear_R")):
        eg = vg[bn]
        ew = lambda _vp, _t, b=eg: {b: 1.0}
        ear_out = [
            ((side * 0.058, 0.588, 1.325), 0.022, 0.028),
            ((side * 0.114, 0.574, 1.378), 0.042, 0.021),
            ((side * 0.160, 0.562, 1.430), 0.034, 0.015),
            ((side * 0.188, 0.554, 1.466), 0.013, 0.007),
        ]
        add_lofted_tube(bm, uv, ear_out, segs=10, mat_fn=lambda _t: mi["legs"],
                        uv_fn=lambda co, _m, t: (0.5, clamp01(t)), weight_fn=ew, dl=dl)
        ear_in = [
            ((side * 0.068, 0.600, 1.334), 0.015, 0.015),
            ((side * 0.116, 0.588, 1.380), 0.025, 0.009),
            ((side * 0.152, 0.576, 1.420), 0.015, 0.006),
        ]
        add_lofted_tube(bm, uv, ear_in, segs=8, mat_fn=lambda _t: mi["inner_ear"],
                        uv_fn=lambda _c, _m, _t: (0.5, 0.5), weight_fn=ew, dl=dl)

    # --- 2C. Symmetrical 3-Tine Lyre-Curved Chital Antlers (real mottled bone + coronet burrs!) ---
    aw = lambda _vp, _t: {vg["Head"]: 1.0}
    auv = lambda _c, _m, t: (0.5, clamp01(t))
    for side in (-1.0, 1.0):
        # Pedicle burr collar at skull crown
        add_uv_sphere(bm, uv, (side * 0.044, 0.608, 1.345), (0.026, 0.026, 0.016), segs=8, rings=5,
                      mat_idx=mi["antler"], dl=dl, vg_i=vg["Head"])
        main_beam = [
            ((side * 0.044, 0.608, 1.350), 0.022, 0.022),
            ((side * 0.092, 0.568, 1.438), 0.018, 0.018),
            ((side * 0.152, 0.518, 1.540), 0.016, 0.016),
            ((side * 0.190, 0.495, 1.660), 0.013, 0.013),
            ((side * 0.196, 0.520, 1.770), 0.009, 0.009),
            ((side * 0.174, 0.562, 1.842), 0.004, 0.004),
        ]
        add_lofted_tube(bm, uv, main_beam, segs=8, mat_fn=lambda _t: mi["antler"], uv_fn=auv, weight_fn=aw, dl=dl)
        brow_tine = [
            ((side * 0.070, 0.586, 1.396), 0.014, 0.014),
            ((side * 0.106, 0.650, 1.452), 0.011, 0.011),
            ((side * 0.122, 0.715, 1.498), 0.006, 0.006),
            ((side * 0.118, 0.748, 1.525), 0.003, 0.003),
        ]
        add_lofted_tube(bm, uv, brow_tine, segs=7, mat_fn=lambda _t: mi["antler"], uv_fn=auv, weight_fn=aw, dl=dl)
        upper_tine = [
            ((side * 0.178, 0.506, 1.618), 0.012, 0.012),
            ((side * 0.146, 0.452, 1.690), 0.008, 0.008),
            ((side * 0.118, 0.418, 1.744), 0.0035, 0.0035),
        ]
        add_lofted_tube(bm, uv, upper_tine, segs=6, mat_fn=lambda _t: mi["antler"], uv_fn=auv, weight_fn=aw, dl=dl)

    # --- 2D. Short Tapered Chital Tail (fawn top + bright white underside) ---
    tw = lambda _vp, _t: {vg["Tail"]: 1.0}
    add_lofted_tube(bm, uv, [
        ((0.0, -0.565, 0.805), 0.044, 0.034),
        ((0.0, -0.618, 0.745), 0.038, 0.030),
        ((0.0, -0.642, 0.660), 0.026, 0.020),
        ((0.0, -0.638, 0.580), 0.011, 0.009),
    ], segs=8, mat_fn=lambda _t: mi["legs"], uv_fn=lambda _c, _m, t: (0.5, 1.0 - t * 0.5), weight_fn=tw, dl=dl)
    add_lofted_tube(bm, uv, [
        ((0.0, -0.558, 0.785), 0.036, 0.022),
        ((0.0, -0.606, 0.728), 0.032, 0.020),
        ((0.0, -0.630, 0.652), 0.022, 0.014),
    ], segs=8, mat_fn=lambda _t: mi["tail_white"], uv_fn=lambda _c, _m, _t: (0.5, 0.5), weight_fn=tw, dl=dl)

    # --- 2E. 4 Slender Multi-Joint Sculpted Legs (dark cloven hooves flush at Z = 0.0!) ---
    leg_uv = lambda co, _m, _t: (clamp01((co.y + 0.55) / 1.0), clamp01(co.z / 0.80))

    # Front legs (`Upper -> Lower -> Hoof`)
    for side, prefix in ((-1.0, "FL"), (1.0, "FR")):
        u_id, l_id, h_id = vg[f"{prefix}_Upper"], vg[f"{prefix}_Lower"], vg[f"{prefix}_Hoof"]
        def flw(vp, _t, u=u_id, l=l_id, h=h_id):
            z = vp.z
            if z > 0.72:
                a = clamp01((z - 0.72) / 0.14)
                return nw({vg["Chest"]: a * 0.6, u: 1.0 - a * 0.6})
            elif z > 0.45:
                return {u: 1.0}
            elif z > 0.37:
                a = (z - 0.37) / 0.08
                return nw({u: a, l: 1.0 - a})
            elif z > 0.10:
                return {l: 1.0}
            elif z > 0.055:
                a = (z - 0.055) / 0.045
                return nw({l: a, h: 1.0 - a})
            return {h: 1.0}

        sx = side * 0.132
        add_lofted_tube(bm, uv, [
            ((sx * 0.88, 0.240, 0.800), 0.086, 0.110),
            ((sx * 0.98, 0.255, 0.655), 0.064, 0.080),
            ((sx * 1.00, 0.248, 0.500), 0.046, 0.054),
            ((sx * 1.00, 0.268, 0.405), 0.041, 0.044),  # carpus (front knee)
            ((sx * 1.00, 0.255, 0.248), 0.029, 0.031),  # slender cannon
            ((sx * 1.00, 0.264, 0.105), 0.032, 0.035),  # fetlock
            ((sx * 1.00, 0.285, 0.052), 0.027, 0.030),  # pastern
        ], segs=12, mat_fn=lambda _t: mi["legs"], uv_fn=leg_uv, cap_end=False, weight_fn=flw, dl=dl)
        add_lofted_tube(bm, uv, [
            ((sx * 1.00, 0.288, 0.056), 0.029, 0.032),
            ((sx * 1.00, 0.306, 0.020), 0.034, 0.039),
            ((sx * 1.00, 0.312, 0.000), 0.032, 0.037),
        ], segs=10, mat_fn=lambda _t: mi["hoof"], uv_fn=lambda _c, _m, _t: (0.5, 0.5), cap_start=False, weight_fn=flw, dl=dl)

    # Hind legs (`Upper -> Tibia -> Lower -> Hoof` — real stifle + hock articulation!)
    for side, prefix in ((-1.0, "BL"), (1.0, "BR")):
        u_id, ti_id, l_id, h_id = vg[f"{prefix}_Upper"], vg[f"{prefix}_Tibia"], vg[f"{prefix}_Lower"], vg[f"{prefix}_Hoof"]
        def blw(vp, _t, u=u_id, ti=ti_id, l=l_id, h=h_id):
            z = vp.z
            if z > 0.72:
                a = clamp01((z - 0.72) / 0.14)
                return nw({vg["Pelvis"]: a * 0.6, u: 1.0 - a * 0.6})
            elif z > 0.56:
                return {u: 1.0}
            elif z > 0.48:
                a = (z - 0.48) / 0.08
                return nw({u: a, ti: 1.0 - a})
            elif z > 0.39:
                return {ti: 1.0}
            elif z > 0.32:
                a = (z - 0.32) / 0.07
                return nw({ti: a, l: 1.0 - a})
            elif z > 0.10:
                return {l: 1.0}
            elif z > 0.055:
                a = (z - 0.055) / 0.045
                return nw({l: a, h: 1.0 - a})
            return {h: 1.0}

        sx = side * 0.138
        add_lofted_tube(bm, uv, [
            ((sx * 0.88, -0.355, 0.815), 0.098, 0.128),  # muscular haunch
            ((sx * 0.98, -0.360, 0.660), 0.078, 0.098),  # upper thigh
            ((sx * 1.00, -0.305, 0.520), 0.054, 0.064),  # stifle (forward knee!)
            ((sx * 1.00, -0.455, 0.355), 0.042, 0.048),  # hock (backward ankle!)
            ((sx * 1.00, -0.422, 0.215), 0.030, 0.032),  # hind cannon
            ((sx * 1.00, -0.402, 0.105), 0.033, 0.036),  # fetlock
            ((sx * 1.00, -0.380, 0.052), 0.027, 0.030),  # pastern
        ], segs=12, mat_fn=lambda _t: mi["legs"], uv_fn=leg_uv, cap_end=False, weight_fn=blw, dl=dl)
        add_lofted_tube(bm, uv, [
            ((sx * 1.00, -0.376, 0.056), 0.029, 0.032),
            ((sx * 1.00, -0.356, 0.020), 0.034, 0.039),
            ((sx * 1.00, -0.350, 0.000), 0.032, 0.037),
        ], segs=10, mat_fn=lambda _t: mi["hoof"], uv_fn=lambda _c, _m, _t: (0.5, 0.5), cap_start=False, weight_fn=blw, dl=dl)

    min_z = min(v.co.z for v in bm.verts)
    if abs(min_z) > 1e-4:
        for v in bm.verts:
            v.co.z -= min_z

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    sub = obj.modifiers.new("Subsurf", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.modifier_apply(modifier=sub.name)
    bpy.ops.object.shade_smooth()
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return obj


# ---------------------------------------------------------------------------
# 3. Hierarchical Armature with 3-Bone Neck & Real Multi-Joint Bending Legs
# ---------------------------------------------------------------------------
def build_armature_and_bind(deer_obj):
    arm_data = bpy.data.armatures.new("DeerArmature_Data")
    arm_obj = bpy.data.objects.new("DeerArmature", arm_data)
    scene.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    arm_obj.select_set(True)

    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_data.edit_bones

    def ab(name, h, t, p=None, c=False):
        b = eb.new(name)
        b.head = Vector(h); b.tail = Vector(t); b.use_connect = c
        if p:
            b.parent = eb[p]

    ab("Root",       (0.0,  0.00, 0.00), (0.0,  0.00, 0.24))
    ab("Pelvis",     (0.0, -0.35, 0.79), (0.0, -0.14, 0.78), "Root")
    ab("Spine",      (0.0, -0.14, 0.78), (0.0,  0.12, 0.78), "Pelvis", True)
    ab("Chest",      (0.0,  0.12, 0.78), (0.0,  0.34, 0.82), "Spine", True)
    ab("Neck_Base",  (0.0,  0.34, 0.82), (0.0,  0.45, 0.95), "Chest", True)
    ab("Neck_Mid",   (0.0,  0.45, 0.95), (0.0,  0.52, 1.11), "Neck_Base", True)
    ab("Neck_Upper", (0.0,  0.52, 1.11), (0.0,  0.58, 1.24), "Neck_Mid", True)
    ab("Head",       (0.0,  0.58, 1.24), (0.0,  0.88, 1.16), "Neck_Upper", True)
    ab("Ear_L",      (-0.06, 0.59, 1.32), (-0.18, 0.55, 1.46), "Head")
    ab("Ear_R",      ( 0.06, 0.59, 1.32), ( 0.18, 0.55, 1.46), "Head")
    ab("Tail",       (0.0, -0.56, 0.80), (0.0, -0.64, 0.58), "Pelvis")

    for side, prefix in ((-1.0, "FL"), (1.0, "FR")):
        sx = side * 0.132
        ab(f"{prefix}_Upper", (sx, 0.25, 0.76), (sx, 0.268, 0.405), "Chest")
        ab(f"{prefix}_Lower", (sx, 0.268, 0.405), (sx, 0.264, 0.105), f"{prefix}_Upper", True)
        ab(f"{prefix}_Hoof",  (sx, 0.264, 0.105), (sx, 0.310, 0.004), f"{prefix}_Lower", True)

    for side, prefix in ((-1.0, "BL"), (1.0, "BR")):
        sx = side * 0.138
        ab(f"{prefix}_Upper", (sx, -0.355, 0.78), (sx, -0.305, 0.520), "Pelvis")
        ab(f"{prefix}_Tibia", (sx, -0.305, 0.520), (sx, -0.455, 0.355), f"{prefix}_Upper", True)
        ab(f"{prefix}_Lower", (sx, -0.455, 0.355), (sx, -0.402, 0.105), f"{prefix}_Tibia", True)
        ab(f"{prefix}_Hoof",  (sx, -0.402, 0.105), (sx, -0.352, 0.004), f"{prefix}_Lower", True)

    bpy.ops.object.mode_set(mode='OBJECT')
    deer_obj.parent = arm_obj
    mod = deer_obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm_obj
    mod.use_vertex_groups = True
    return arm_obj


def set_bone_world_rot(pb, frame, pitch_deg=0.0, yaw_deg=0.0, roll_deg=0.0):
    r_world = Euler((math.radians(-pitch_deg), math.radians(roll_deg), math.radians(yaw_deg)), 'ZXY').to_matrix()
    m_rest = pb.bone.matrix_local.to_3x3()
    pb.rotation_euler = (m_rest.transposed() @ r_world @ m_rest).to_euler('XYZ')
    pb.keyframe_insert(data_path="rotation_euler", frame=frame)


def set_bone_leg_rot(pb, frame, swing_deg=0.0):
    # For downward-hanging (-Z) leg bones: +swing_deg swings forward (+Y), -swing_deg bends back (-Y)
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


def apply_relaxed_stance(p, frame, fl_k=-11.0, fr_k=-11.0, bl_t=-6.0, bl_h=8.0, br_t=-6.0, br_h=8.0):
    """Natural 8-12° relaxed knee/stifle/hock softness (proud natural posture, never ramrod straight!)."""
    set_bone_leg_rot(p["FL_Lower"], frame, swing_deg=fl_k)
    set_bone_leg_rot(p["FR_Lower"], frame, swing_deg=fr_k)
    set_bone_leg_rot(p["BL_Tibia"], frame, swing_deg=bl_t)
    set_bone_leg_rot(p["BL_Lower"], frame, swing_deg=bl_h)
    set_bone_leg_rot(p["BR_Tibia"], frame, swing_deg=br_t)
    set_bone_leg_rot(p["BR_Lower"], frame, swing_deg=br_h)


def author_animations(arm_obj):
    # 1. `walk` (36f / 1.2s) — Authentic 4-beat Chital walk with ALWAYS >= 12° joint bend!
    #    Stance: 12-16° shock-absorbing bend; Swing lift: front knee -48°, hind stifle -28° / hock +44°, hooves flex -22°!
    def build_walk(ao, fe):
        p = ao.pose.bones
        steps = 12
        phases = {"BL": 0.0, "FL": 0.25, "BR": 0.50, "FR": 0.75}
        for i in range(steps + 1):
            f = 1 + int(round((i / steps) * (fe - 1)))
            ph = (i / steps) * math.tau

            # Front legs (natural shoulder swing + ALWAYS >= 12° knee bend -> -48° on lift + hoof flex!)
            for pref in ("FL", "FR"):
                lp = ph + phases[pref] * math.tau
                swing_lift = max(0.0, math.sin(lp))       # 0 stance -> 1 mid-swing lift
                u_ang = 24.0 * math.cos(lp)               # smooth fore/aft reach
                knee_bend = -(13.0 + 35.0 * swing_lift)   # -13° stance ALWAYS bent -> -48° mid-lift!
                hoof_flex = -22.0 * swing_lift + 8.0 * max(0.0, -math.cos(lp))
                set_bone_leg_rot(p[f"{pref}_Upper"], f, swing_deg=u_ang)
                set_bone_leg_rot(p[f"{pref}_Lower"], f, swing_deg=knee_bend)
                set_bone_leg_rot(p[f"{pref}_Hoof"],  f, swing_deg=hoof_flex)

            # Hind legs (stifle bends back, hock bends forward — NEVER straight!)
            for pref in ("BL", "BR"):
                lp = ph + phases[pref] * math.tau
                swing_lift = max(0.0, math.sin(lp))
                u_ang = 18.0 * math.cos(lp)
                tibia_bend = -(7.0 + 18.0 * swing_lift)    # -7° stance -> -25° mid-lift (natural upright hock!)
                hock_bend = (10.0 + 30.0 * swing_lift)     # +10° stance -> +40° mid-lift
                hoof_flex = -18.0 * swing_lift + 6.0 * max(0.0, -math.cos(lp))
                set_bone_leg_rot(p[f"{pref}_Upper"], f, swing_deg=u_ang)
                set_bone_leg_rot(p[f"{pref}_Tibia"], f, swing_deg=tibia_bend)
                set_bone_leg_rot(p[f"{pref}_Lower"], f, swing_deg=hock_bend)
                set_bone_leg_rot(p[f"{pref}_Hoof"],  f, swing_deg=hoof_flex)

            # Weight transfer bob & fluid head/neck counter-balance (Pelvis lowered slightly to keep bent-knee hooves flush at Z=0!)
            set_bone_world_loc(p["Pelvis"],     f, dz=-0.028 + abs(math.sin(ph)) * 0.026)
            set_bone_world_rot(p["Pelvis"],     f, roll_deg=math.sin(ph) * 2.8)
            set_bone_world_rot(p["Spine"],      f, pitch_deg=math.sin(ph * 2.0) * 2.0)
            set_bone_world_rot(p["Neck_Base"],  f, pitch_deg=6.0 + math.sin(ph * 2.0 + 0.5) * 4.0)
            set_bone_world_rot(p["Neck_Mid"],   f, pitch_deg=math.sin(ph * 2.0 - 0.3) * 2.5)
            set_bone_world_rot(p["Neck_Upper"], f, pitch_deg=-math.sin(ph * 2.0) * 2.0)
            set_bone_world_rot(p["Head"],       f, pitch_deg=-math.sin(ph * 2.0) * 2.5)
            set_bone_world_rot(p["Tail"],       f, yaw_deg=math.sin(ph) * 14.0)

    # 2. `graze_cycle` (135f / 4.5s) — Smooth 3-bone neck bow (ZERO cheek pinch!), nose on grass, bent-knee step!
    def build_graze(ao, fe):
        p = ao.pose.bones
        frames = [
            # f,   nb_p, nm_p, nu_p, hd_p, hd_y, earL, earR, frU, frL, frH, tail
            (1,     4,    0,    0,    0,    0,    0,    0,   0, -12,   0,    0),
            (28,   74,   42,   22,  -46,   -4,   12,  -10,   4, -14,   0,   10), # smooth arch -> nose on grass!
            (42,   72,   44,   24,  -46,    7,  -10,   14,   4, -14,   0,   -8), # nibble 1
            (56,   76,   42,   22,  -48,   -7,   10,   -8,   4, -14,   0,   10), # nibble 2
            (72,   72,   42,   22,  -44,    4,   -8,   10,   4, -14,   0,   -6), # nibble 3
            (92,   24,   16,    8,   -6,    8,   14,  -12,  26, -46, -18,    8), # graceful bent-knee foreleg step
            (114,   0,   -2,    0,   -4,   12,  -14,   14,   4, -12,   0,   -8),
            (135,   4,    0,    0,    0,    0,    0,    0,   0, -12,   0,    0),
        ]
        for (f, nb, nm, nu, hd, hy, el, er, fru, frl, frh, tz) in frames:
            set_bone_world_rot(p["Chest"],      f, pitch_deg=(8.0 if nb > 40 else 0.0))
            set_bone_world_rot(p["Neck_Base"],  f, pitch_deg=nb)
            set_bone_world_rot(p["Neck_Mid"],   f, pitch_deg=nm)
            set_bone_world_rot(p["Neck_Upper"], f, pitch_deg=nu)
            set_bone_world_rot(p["Head"],       f, pitch_deg=hd, yaw_deg=hy)
            set_bone_world_rot(p["Ear_L"],      f, yaw_deg=el)
            set_bone_world_rot(p["Ear_R"],      f, yaw_deg=er)
            set_bone_leg_rot(p["FL_Upper"],     f, swing_deg=0.0)
            set_bone_leg_rot(p["FR_Upper"],     f, swing_deg=fru)
            set_bone_leg_rot(p["FR_Hoof"],      f, swing_deg=frh)
            apply_relaxed_stance(p, f, fl_k=-12.0, fr_k=frl, bl_t=-10.0, bl_h=12.0, br_t=-10.0, br_h=12.0)
            set_bone_world_rot(p["Tail"],       f, yaw_deg=tz)
            set_bone_world_loc(p["Pelvis"],     f, dz=-0.025)

    # 3. `look_180` (105f / 3.5s) — Symmetric +90° left / -90° right alert scan with relaxed 12° knees
    def build_look_180(ao, fe):
        p = ao.pose.bones
        frames = [
            (1,     0,    0,    0,    0,    0,    0,    0,    0,    0),
            (32,   10,   18,   20,   20,   22,   -4,  -18,   16,  -10),
            (46,    8,   16,   18,   18,   20,   -2,   14,  -12,    6),
            (72,  -10,  -18,  -20,  -20,  -22,   -4,   16,  -18,   12),
            (86,   -8,  -16,  -18,  -18,  -20,   -2,  -12,   14,   -6),
            (105,   0,    0,    0,    0,    0,    0,    0,    0,    0),
        ]
        for (f, cy, nby, nmy, nuy, hdy, hdp, el, er, tz) in frames:
            set_bone_world_rot(p["Chest"],      f, yaw_deg=cy)
            set_bone_world_rot(p["Neck_Base"],  f, yaw_deg=nby)
            set_bone_world_rot(p["Neck_Mid"],   f, yaw_deg=nmy)
            set_bone_world_rot(p["Neck_Upper"], f, yaw_deg=nuy)
            set_bone_world_rot(p["Head"],       f, pitch_deg=hdp, yaw_deg=hdy)
            set_bone_world_rot(p["Ear_L"],      f, yaw_deg=el)
            set_bone_world_rot(p["Ear_R"],      f, yaw_deg=er)
            set_bone_world_rot(p["Tail"],       f, yaw_deg=tz)
            apply_relaxed_stance(p, f)
            set_bone_world_loc(p["Pelvis"],     f, dz=-0.015)

    # 4. `idle` (90f / 3.0s) — Calm breathing, relaxed 12° knee softness, ear flicks
    def build_idle(ao, fe):
        p = ao.pose.bones
        steps = 9
        for i in range(steps + 1):
            f = 1 + int(round((i / steps) * (fe - 1)))
            ph = (i / steps) * math.tau
            set_bone_world_loc(p["Pelvis"],     f, dz=-0.015 + math.sin(ph * 2.0) * 0.010)
            set_bone_world_rot(p["Chest"],      f, pitch_deg=math.sin(ph * 2.0) * 1.2)
            set_bone_world_rot(p["Neck_Base"],  f, pitch_deg=math.sin(ph) * 2.5, yaw_deg=math.sin(ph) * 5.0)
            set_bone_world_rot(p["Neck_Upper"], f, yaw_deg=math.sin(ph + 0.4) * 6.0)
            set_bone_world_rot(p["Head"],       f, pitch_deg=math.cos(ph) * 3.0, yaw_deg=math.sin(ph + 0.8) * 10.0)
            set_bone_world_rot(p["Ear_L"],      f, yaw_deg=math.sin(ph * 2.0) * 12.0)
            set_bone_world_rot(p["Ear_R"],      f, yaw_deg=math.cos(ph * 2.0 + 0.7) * 12.0)
            set_bone_world_rot(p["Tail"],       f, yaw_deg=math.sin(ph * 2.0) * 14.0)
            apply_relaxed_stance(p, f)

    make_pose_action(arm_obj, "graze_cycle", 135, build_graze)
    make_pose_action(arm_obj, "look_180", 105, build_look_180)
    make_pose_action(arm_obj, "walk", 36, build_walk)
    make_pose_action(arm_obj, "idle", 90, build_idle)


def verify_and_export(deer_obj, arm_obj):
    dg = bpy.context.evaluated_depsgraph_get()
    nose_mi = [i for i, m in enumerate(deer_obj.data.materials) if m and m.name == "Chital_Nose"][0]
    hoof_mi = [i for i, m in enumerate(deer_obj.data.materials) if m and m.name == "Chital_Hoof"][0]

    def sample(act_name, fr):
        arm_obj.animation_data.action = bpy.data.actions[act_name]
        scene.frame_set(fr)
        dg.update()
        eo = deer_obj.evaluated_get(dg)
        em = eo.to_mesh()
        ns, hs = [], []
        for poly in em.polygons:
            if poly.material_index == nose_mi:
                for vi in poly.vertices:
                    ns.append(eo.matrix_world @ em.vertices[vi].co)
            elif poly.material_index == hoof_mi:
                for vi in poly.vertices:
                    hs.append((eo.matrix_world @ em.vertices[vi].co).z)
        eo.to_mesh_clear()
        return (sum(p.x for p in ns)/len(ns), min(p.z for p in ns), min(hs), max(hs))

    gx, gz, gh_min, _ = sample("graze_cycle", 42)
    lx, _, _, _ = sample("look_180", 32)
    rx, _, _, _ = sample("look_180", 72)
    _, _, wh_min, wh_max = sample("walk", 10)
    arm_obj.animation_data.action = None
    scene.frame_set(1)
    dg.update()

    print("=== DEER V3 EVALUATED POSE CHECK ===")
    print(f"Graze peak (f42): nose_z={gz:.3f} m | hoof_min_z={gh_min:.3f} m")
    print(f"Look180 L  (f32): nose_x={lx:+.3f} m | R (f72): nose_x={rx:+.3f} m")
    print(f"Walk lift  (f10): hoof_min_z={wh_min:.3f} m | lifted hoof_max_z={wh_max:.3f} m")

    me = deer_obj.data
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
    print(f"=== SPOTTED DEER V3 GLB COMPLETE ===")
    print(f"Path: {OUT_GLB} | Size: {os.path.getsize(OUT_GLB)/1024:.1f} KB | Tris: {len(me.loop_triangles)} | Unweighted: {unweighted} | Clips: {[a.name for a in bpy.data.actions]}")


def main():
    mats = make_materials()
    deer_obj = build_deer_mesh(mats)
    arm_obj = build_armature_and_bind(deer_obj)
    author_animations(arm_obj)
    verify_and_export(deer_obj, arm_obj)


if __name__ == "__main__":
    main()
