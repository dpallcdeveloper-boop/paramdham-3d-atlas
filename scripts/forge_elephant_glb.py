r"""
Paramdham 3D Atlas — Headless Blender Photo-Skinned Airavata Elephant .glb Forge
Built per `glb-3d-asset-forge/SKILL.md` (10-15 ft viewing-distance standard).

Photo texture source (zero background bleed):
  - assets-hq/fauna-flora/airavata_elephant.jpg (1024x1024 pure #000000 bg)

Features:
  - Luminous wrinkled white-ivory elephant hide + finite-difference tangent-space normal map
  - 4 symmetrical curved ivory tusks (Airavata!)
  - Embossed golden `nettipattam` forehead shield & golden leg anklets
  - Draped crimson-gold `jhul` royal saddle blanket with gold trim
  - 6-bone flexible trunk (`Trunk_1..Trunk_6`) + articulated `Jaw` bone!

Clips:
  - `walk`        (48f / 1.6s)  — Heavy 4-beat elephant amble (body roll, swaying trunk, ear flaps)
  - `graze_trunk` (180f / 6.0s) — Authentic Nat Geo grazing:
      reach trunk down to ground -> curl & tug grass tuft upward -> curl under tusks to mouth ->
      jaw opens & chews rhythmically 4x with ear flaps & soft head nods -> reset!
  - `idle`        (90f / 3.0s)  — Calm breathing, ear cooling flaps, gentle trunk sway

Run headless:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python scripts/forge_elephant_glb.py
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
OUT_GLB = os.path.join(MODELS_DIR, "airavata_elephant.glb")
REF_PATH = os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "airavata_elephant.jpg")
os.makedirs(MODELS_DIR, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
scene.frame_start = 1
scene.frame_end = 180


def load_img_rgb(path):
    img = bpy.data.images.load(path, check_existing=True)
    w, h = img.size[0], img.size[1]
    arr = np.array(img.pixels[:], dtype=np.float32).reshape((h, w, 4))[:, :, :3].copy()
    bpy.data.images.remove(img)
    return arr


def mirror_tile_resize(patch, out_h, out_w):
    ph, pw = patch.shape[0], patch.shape[1]
    ty = np.abs((np.linspace(0.0, 2.0, out_h, endpoint=False) % 2.0) - 1.0)
    tx = np.abs((np.linspace(0.0, 2.0, out_w, endpoint=False) % 2.0) - 1.0)
    iy = np.clip((ty * (ph - 1)).astype(np.int32), 0, ph - 1)
    ix = np.clip((tx * (pw - 1)).astype(np.int32), 0, pw - 1)
    return patch[iy[:, None], ix[None, :], :]


def height_to_tangent_normal(height, strength=1.3):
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


def make_materials():
    ref = load_img_rgb(REF_PATH)
    rh, rw = ref.shape[0], ref.shape[1]

    # A. Wrinkled luminous white elephant hide (clean interior shoulder/leg patch)
    h_crop = ref[int(rh * 0.24):int(rh * 0.44), int(rw * 0.40):int(rw * 0.54), :].copy()
    h_lum = h_crop.mean(axis=2)
    h_valid = h_lum > 0.22
    if np.any(h_valid) and not np.all(h_valid):
        h_crop[~h_valid] = h_crop[h_valid].mean(axis=0)
    hide_col = np.clip(mirror_tile_resize(h_crop, 512, 512) * 1.12, 0.0, 1.0)
    hl = (0.299 * hide_col[:, :, 0] + 0.587 * hide_col[:, :, 1] + 0.114 * hide_col[:, :, 2]).astype(np.float32)
    hide_rgh = np.clip(0.84 - hl * 0.12, 0.62, 0.88)
    hide_nrm = height_to_tangent_normal(hl, strength=0.72)

    # B. Crimson-gold royal `jhul` saddle cloth
    j_crop = ref[int(rh * 0.55):int(rh * 0.76), int(rw * 0.18):int(rw * 0.34), :].copy()
    jhul_col = np.clip(mirror_tile_resize(j_crop, 512, 512) * 1.15, 0.0, 1.0)
    jl = (0.299 * jhul_col[:, :, 0] + 0.587 * jhul_col[:, :, 1] + 0.114 * jhul_col[:, :, 2]).astype(np.float32)
    jhul_rgh = np.clip(0.76 - jl * 0.26, 0.38, 0.82)
    jhul_nrm = height_to_tangent_normal(jl, strength=1.25)

    # C. Embossed gold `nettipattam` forehead ornament
    g_crop = ref[int(rh * 0.72):int(rh * 0.85), int(rw * 0.59):int(rw * 0.73), :].copy()
    gold_col = np.clip(mirror_tile_resize(g_crop, 256, 256) * 1.16, 0.0, 1.0)
    gl = (0.299 * gold_col[:, :, 0] + 0.587 * gold_col[:, :, 1] + 0.114 * gold_col[:, :, 2]).astype(np.float32)
    gold_rgh = np.clip(0.42 - gl * 0.16, 0.20, 0.46)
    gold_nrm = height_to_tangent_normal(gl, strength=1.35)

    def pbr_mat(name, alb, rgh, nrm, metallic=0.0, spec=0.25):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        bsdf = nt.nodes.get("Principled BSDF")
        tc = nt.nodes.new("ShaderNodeTexCoord")
        ta = nt.nodes.new("ShaderNodeTexImage"); ta.image = alb
        tr = nt.nodes.new("ShaderNodeTexImage"); tr.image = rgh
        tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = nrm
        nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 0.45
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
        m.use_backface_culling = False
        return m

    def simple_mat(name, rgba, rough, metallic=0.0):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        b = m.node_tree.nodes.get("Principled BSDF")
        b.inputs["Base Color"].default_value = rgba
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metallic
        return m

    return {
        "hide":  pbr_mat("Elephant_Hide", make_packed_image("El_Hide_Alb", hide_col, True),
                         make_packed_image("El_Hide_Rgh", hide_rgh, False),
                         make_packed_image("El_Hide_Nrm", hide_nrm, False), metallic=0.0, spec=0.22),
        "jhul":  pbr_mat("Elephant_Jhul", make_packed_image("El_Jhul_Alb", jhul_col, True),
                         make_packed_image("El_Jhul_Rgh", jhul_rgh, False),
                         make_packed_image("El_Jhul_Nrm", jhul_nrm, False), metallic=0.14, spec=0.32),
        "gold":  pbr_mat("Elephant_Gold", make_packed_image("El_Gold_Alb", gold_col, True),
                         make_packed_image("El_Gold_Rgh", gold_rgh, False),
                         make_packed_image("El_Gold_Nrm", gold_nrm, False), metallic=0.72, spec=0.52),
        "tusk":  simple_mat("Elephant_Tusk",  (0.95, 0.90, 0.78, 1.0), 0.24),
        "nail":  simple_mat("Elephant_Nail",  (0.84, 0.78, 0.68, 1.0), 0.42),
        "eye":   simple_mat("Elephant_Eye",   (0.03, 0.02, 0.02, 1.0), 0.05),
        "mouth": simple_mat("Elephant_Mouth", (0.58, 0.34, 0.34, 1.0), 0.62),
        "trim":  simple_mat("Elephant_Trim",  (0.88, 0.68, 0.22, 1.0), 0.28, metallic=0.78),
    }


def add_lofted_tube(bm, stations, segs=16, mat_idx=0, cap_start=True, cap_end=True,
                    weight_fn=None, dl=None, clamp_z=None):
    rings = []
    n = len(stations)
    world_up = Vector((0, 0, 1))
    world_fwd = Vector((0, 1, 0))
    for i, st in enumerate(stations):
        pos = Vector(st[0])
        rx, rz = st[1], st[2]
        if i == 0:
            tan = (Vector(stations[1][0]) - pos).normalized()
        elif i == n - 1:
            tan = (pos - Vector(stations[n - 2][0])).normalized()
        else:
            tan = (Vector(stations[i + 1][0]) - Vector(stations[i - 1][0])).normalized()
        ref = world_up if abs(tan.dot(world_up)) < 0.88 else world_fwd
        right = tan.cross(ref).normalized()
        up = right.cross(tan).normalized()
        if right.x < -0.5:
            right = -right; up = -up
        ring = []
        for j in range(segs):
            a = (j / segs) * math.tau
            vp = pos + right * (math.cos(a) * rx) + up * (math.sin(a) * rz)
            if clamp_z is not None and vp.z < clamp_z:
                vp.z = clamp_z
            v = bm.verts.new(vp)
            if dl is not None and weight_fn is not None:
                for gi, wv in weight_fn(vp, i / max(1, n - 1)).items():
                    if wv > 1e-4:
                        v[dl][gi] = wv
            ring.append(v)
        rings.append(ring)

    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        for j in range(segs):
            jn = (j + 1) % segs
            f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
            f.material_index = mat_idx
            f.smooth = True

    for end_idx, rev in ((0, True), (-1, False)):
        if (end_idx == 0 and not cap_start) or (end_idx == -1 and not cap_end):
            continue
        r = rings[end_idx]
        c = sum((v.co for v in r), Vector()) / len(r)
        vc = bm.verts.new(c)
        if dl is not None and weight_fn is not None:
            tval = 0.0 if end_idx == 0 else 1.0
            for gi, wv in weight_fn(c, tval).items():
                if wv > 1e-4:
                    vc[dl][gi] = wv
        for j in range(segs):
            jn = (j + 1) % segs
            verts = (r[jn], r[j], vc) if rev else (r[j], r[jn], vc)
            f = bm.faces.new(verts)
            f.material_index = mat_idx; f.smooth = True


def add_uv_sphere(bm, center, radii, segs=10, rings=7, mat_idx=0, dl=None, vg_i=None):
    mat = Matrix.Translation(Vector(center)) @ Matrix.Diagonal((radii[0], radii[1], radii[2], 1.0))
    ret = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0, matrix=mat)
    vs = set(ret["verts"])
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = mat_idx; f.smooth = True
    if dl is not None and vg_i is not None:
        for v in ret["verts"]:
            v[dl][vg_i] = 1.0


def build_elephant_mesh(mats):
    mesh = bpy.data.meshes.new("Airavata_Mesh")
    obj = bpy.data.objects.new("Airavata", mesh)
    scene.collection.objects.link(obj)

    mat_order = ["hide", "jhul", "gold", "tusk", "nail", "eye", "mouth", "trim"]
    mi = {k: i for i, k in enumerate(mat_order)}
    for k in mat_order:
        obj.data.materials.append(mats[k])

    bone_names = [
        "Root", "Body", "Head", "Jaw",
        "Ear_L", "Ear_R",
        "Trunk_1", "Trunk_2", "Trunk_3", "Trunk_4", "Trunk_5", "Trunk_6",
        "LegFL_Upper", "LegFL_Lower", "LegFL_Foot",
        "LegFR_Upper", "LegFR_Lower", "LegFR_Foot",
        "LegRL_Upper", "LegRL_Lower", "LegRL_Foot",
        "LegRR_Upper", "LegRR_Lower", "LegRR_Foot",
        "Tail_1", "Tail_2",
    ]
    vg = {bn: obj.vertex_groups.new(name=bn).index for bn in bone_names}

    bm = bmesh.new()
    dl = bm.verts.layers.deform.verify()
    uv = bm.loops.layers.uv.verify()

    def nw(wd):
        s = sum(v for v in wd.values() if v > 0)
        return {vg["Body"]: 1.0} if s <= 1e-6 else {k: v / s for k, v in wd.items() if v > 1e-4}

    # --- 1. Massive Barrel Torso + High Asian-Elephant Sloped Shoulders ---
    torso = [
        ((0.0, -0.96, 1.24), 0.34, 0.36),  # rump
        ((0.0, -0.68, 1.32), 0.56, 0.54),  # hind barrel
        ((0.0, -0.25, 1.36), 0.64, 0.58),  # deep belly
        ((0.0,  0.22, 1.38), 0.65, 0.61),  # wide chest
        ((0.0,  0.58, 1.44), 0.58, 0.57),  # muscular shoulder hump
        ((0.0,  0.80, 1.48), 0.44, 0.46),  # short thick neck
    ]
    add_lofted_tube(bm, torso, segs=22, mat_idx=mi["hide"], weight_fn=lambda _v, _t: {vg["Body"]: 1.0}, dl=dl)

    # Draped Crimson-Gold Royal `jhul` Saddle Blanket contoured cleanly OUTSIDE the barrel torso!
    u_s, v_s = 16, 14
    grid = []
    for iv in range(v_s + 1):
        vf = iv / v_s  # -Y rump -> +Y shoulders
        y = -0.78 + vf * 1.10
        row = []
        for iu in range(u_s + 1):
            uf = iu / u_s  # left flank -> top spine -> right flank
            ang = math.radians(-100.0 + uf * 200.0)
            rad_x = 0.695 + 0.018 * math.sin(vf * math.pi)
            rad_z = 0.635 + 0.022 * vf
            x = math.sin(ang) * rad_x
            z = 1.37 + math.cos(ang) * rad_z
            if abs(ang) > math.radians(74):
                z -= 0.08 * (abs(ang) - math.radians(74))
            v = bm.verts.new((x, y, z))
            v[dl][vg["Body"]] = 1.0
            row.append((v, (uf, vf)))
        grid.append(row)
    for iv in range(v_s):
        for iu in range(u_s):
            v00, uv00 = grid[iv][iu]
            v10, uv10 = grid[iv][iu + 1]
            v11, uv11 = grid[iv + 1][iu + 1]
            v01, uv01 = grid[iv + 1][iu]
            f = bm.faces.new((v00, v10, v11, v01))
            is_border = (iv == 0 or iv == v_s - 1 or iu == 0 or iu == u_s - 1)
            f.material_index = mi["trim"] if is_border else mi["jhul"]
            f.smooth = True
            for lp, uvc in zip(f.loops, (uv00, uv10, uv11, uv01)):
                lp[uv].uv = uvc

    # --- 2. Smooth Rounded Asian Elephant Cranium & Articulated Lower Jaw ---
    head_st = [
        ((0.0, 0.70, 1.52), 0.43, 0.45),
        ((0.0, 0.84, 1.62), 0.46, 0.50),
        ((0.0, 0.98, 1.66), 0.45, 0.51),  # smooth broad rounded crown (no sharp cone!)
        ((0.0, 1.14, 1.60), 0.40, 0.46),
        ((0.0, 1.26, 1.50), 0.31, 0.36),
        ((0.0, 1.35, 1.40), 0.23, 0.26),  # trunk root socket
    ]
    add_lofted_tube(bm, head_st, segs=22, mat_idx=mi["hide"], weight_fn=lambda _v, _t: {vg["Head"]: 1.0}, dl=dl)

    # Subtle recessed pink inner mouth & articulated lower jaw tucked under trunk base
    add_uv_sphere(bm, (0.0, 1.24, 1.26), (0.14, 0.16, 0.08), segs=10, rings=7, mat_idx=mi["mouth"], dl=dl, vg_i=vg["Head"])
    jaw_st = [
        ((0.0, 1.08, 1.24), 0.20, 0.11),
        ((0.0, 1.26, 1.21), 0.15, 0.09),
        ((0.0, 1.38, 1.18), 0.09, 0.06),
    ]
    add_lofted_tube(bm, jaw_st, segs=12, mat_idx=mi["hide"], weight_fn=lambda _v, _t: {vg["Jaw"]: 1.0}, dl=dl)

    # Embossed golden `nettipattam` forehead ornament gleaming cleanly OUTSIDE the front forehead dome!
    np_grid = []
    for iv in range(10):
        vf = iv / 9.0  # 0 = lower brow above trunk -> 1 = top crown
        row = []
        for iu in range(9):
            uf = iu / 8.0
            a = math.radians(-38.0 + uf * 76.0)
            w_taper = 0.52 + 0.48 * math.sin(vf * math.pi * 0.85)
            x = math.sin(a) * 0.34 * w_taper
            z = 1.54 + vf * 0.60
            # Push +0.10 m cleanly outside front rounded dome so entire shield gleams at 10-15 ft!
            y = 1.44 - (vf ** 1.32) * 0.36 + math.cos(a) * 0.13
            v = bm.verts.new((x, y, z))
            v[dl][vg["Head"]] = 1.0
            row.append((v, (uf, vf)))
        np_grid.append(row)
    for iv in range(9):
        for iu in range(8):
            v00, uv00 = np_grid[iv][iu]
            v10, uv10 = np_grid[iv][iu + 1]
            v11, uv11 = np_grid[iv + 1][iu + 1]
            v01, uv01 = np_grid[iv + 1][iu]
            f = bm.faces.new((v00, v10, v11, v01))
            f.material_index = mi["trim"]
            f.smooth = True
            for lp, uvc in zip(f.loops, (uv00, uv10, uv11, uv01)):
                lp[uv].uv = uvc

    # Obsidian eyes
    for side in (-1.0, 1.0):
        add_uv_sphere(bm, (side * 0.36, 1.14, 1.56), (0.042, 0.044, 0.036), segs=9, rings=6,
                      mat_idx=mi["eye"], dl=dl, vg_i=vg["Head"])

    # --- 3. Large Veined Fan Ears (`Ear_L`, `Ear_R`) ---
    for side, bn in ((-1.0, "Ear_L"), (1.0, "Ear_R")):
        eg = vg[bn]
        eu_s, ev_s = 7, 8
        e_grid = []
        for iv in range(ev_s + 1):
            vf = iv / ev_s
            z = 1.24 + vf * 0.72
            width = 0.06 + 0.44 * math.sin(vf * math.pi) ** 0.75
            row = []
            for iu in range(eu_s + 1):
                uf = iu / eu_s
                x = side * (0.39 + uf * width)
                # Slightly swept back & gently cupped ear
                y = 0.96 - uf * 0.28 - 0.05 * math.sin(uf * math.pi)
                v = bm.verts.new((x, y, z))
                v[dl][eg] = 1.0
                row.append(v)
            e_grid.append(row)
        # Solidify ear lightly by duplicating back face slightly offset
        for iv in range(ev_s):
            for iu in range(eu_s):
                f = bm.faces.new((e_grid[iv][iu], e_grid[iv][iu+1], e_grid[iv+1][iu+1], e_grid[iv+1][iu]))
                f.material_index = mi["hide"]; f.smooth = True

    # --- 4. FOUR Symmetrical Curved Ivory Tusks (Airavata!) ---
    for side in (-1.0, 1.0):
        # Upper outer primary tusks
        t_up = [
            ((side * 0.21, 1.26, 1.38), 0.058, 0.058),
            ((side * 0.28, 1.56, 1.29), 0.046, 0.046),
            ((side * 0.30, 1.88, 1.31), 0.032, 0.032),
            ((side * 0.26, 2.12, 1.44), 0.014, 0.014),
        ]
        add_lofted_tube(bm, t_up, segs=12, mat_idx=mi["tusk"], weight_fn=lambda _v, _t: {vg["Head"]: 1.0}, dl=dl)
        # Lower secondary Airavata tusks
        t_lo = [
            ((side * 0.16, 1.24, 1.29), 0.042, 0.042),
            ((side * 0.21, 1.48, 1.18), 0.033, 0.033),
            ((side * 0.22, 1.72, 1.16), 0.022, 0.022),
            ((side * 0.19, 1.90, 1.22), 0.010, 0.010),
        ]
        add_lofted_tube(bm, t_lo, segs=10, mat_idx=mi["tusk"], weight_fn=lambda _v, _t: {vg["Head"]: 1.0}, dl=dl)

    # --- 5. Flexible 6-Bone Trunk (`Trunk_1..Trunk_6`) ---
    # Rest pose: gentle natural downward hanging curve reaching ~0.22m above ground
    trunk_pts = [
        ((0.0, 1.32, 1.40), 0.195, 0.185),
        ((0.0, 1.42, 1.18), 0.160, 0.150),
        ((0.0, 1.48, 0.94), 0.132, 0.124),
        ((0.0, 1.50, 0.70), 0.108, 0.102),
        ((0.0, 1.51, 0.48), 0.088, 0.084),
        ((0.0, 1.53, 0.30), 0.072, 0.068),
        ((0.0, 1.57, 0.18), 0.058, 0.055),
    ]
    def trunk_w(_vp, t):
        bf = t * 5.0
        i0 = min(5, int(math.floor(bf)))
        i1 = min(5, i0 + 1)
        fr = bf - i0
        g0 = vg[f"Trunk_{i0+1}"]
        g1 = vg[f"Trunk_{i1+1}"]
        return {g0: 1.0 - fr, g1: fr} if i1 != i0 else {g0: 1.0}

    add_lofted_tube(bm, trunk_pts, segs=16, mat_idx=mi["hide"], weight_fn=trunk_w, dl=dl)

    # --- 6. Four Thick Columnar Legs + Golden Anklets + Ivory Toenails (flush Z = 0.0!) ---
    leg_defs = [
        ("LegFL", -0.34,  0.44),
        ("LegFR",  0.34,  0.44),
        ("LegRL", -0.35, -0.62),
        ("LegRR",  0.35, -0.62),
    ]
    for prefix, lx, ly in leg_defs:
        u_id, l_id, f_id = vg[f"{prefix}_Upper"], vg[f"{prefix}_Lower"], vg[f"{prefix}_Foot"]
        def lw(vp, _t, u=u_id, l=l_id, f=f_id):
            z = vp.z
            if z > 0.72:
                return {u: 1.0}
            elif z > 0.56:
                a = (z - 0.56) / 0.16
                return nw({u: a, l: 1.0 - a})
            elif z > 0.14:
                return {l: 1.0}
            return {f: 1.0}

        leg_st = [
            ((lx, ly, 1.18), 0.235, 0.255),
            ((lx, ly, 0.86), 0.205, 0.220),
            ((lx, ly, 0.58), 0.175, 0.185),
            ((lx, ly, 0.28), 0.168, 0.178),
            ((lx, ly + 0.02, 0.11), 0.185, 0.195),
            ((lx, ly + 0.03, 0.00), 0.192, 0.202),
        ]
        add_lofted_tube(bm, leg_st, segs=14, mat_idx=mi["hide"], weight_fn=lw, dl=dl, clamp_z=0.0)

        # Solid metallic golden anklet band right above foot pad! (mi["trim"] = crisp gleaming gold!)
        ank_st = [
            ((lx, ly + 0.015, 0.23), 0.194, 0.204),
            ((lx, ly + 0.015, 0.15), 0.198, 0.208),
        ]
        add_lofted_tube(bm, ank_st, segs=16, mat_idx=mi["trim"], cap_start=False, cap_end=False,
                        weight_fn=lambda _v, _t, l=l_id: {l: 1.0}, dl=dl)

        # 3 subtle ivory toenails around front of foot pad
        for na in (-32.0, 0.0, 32.0):
            nr = math.radians(na)
            nx = lx + math.sin(nr) * 0.175
            ny = ly + 0.03 + math.cos(nr) * 0.195
            add_uv_sphere(bm, (nx, ny, 0.055), (0.042, 0.032, 0.036), segs=7, rings=5,
                          mat_idx=mi["nail"], dl=dl, vg_i=f_id)

    # --- 7. Tail with Small Dark Tuft ---
    tail_st = [
        ((0.0, -0.96, 1.18), 0.068, 0.068),
        ((0.0, -1.08, 0.88), 0.044, 0.044),
        ((0.0, -1.12, 0.54), 0.032, 0.032),
        ((0.0, -1.13, 0.34), 0.046, 0.042),
    ]
    def tw(_vp, t):
        return {vg["Tail_1"]: 1.0} if t < 0.5 else {vg["Tail_2"]: 1.0}
    add_lofted_tube(bm, tail_st, segs=10, mat_idx=mi["hide"], weight_fn=tw, dl=dl)

    min_z = min(v.co.z for v in bm.verts)
    for v in bm.verts:
        v.co.z -= min_z
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # Seamless tri-planar UVs computed AFTER face normals are oriented outward!
    for f in bm.faces:
        if f.material_index in (mi["jhul"], mi["gold"], mi["trim"]):
            continue
        fn = f.normal
        ax, ay, az = abs(fn.x), abs(fn.y), abs(fn.z)
        for lp in f.loops:
            co = lp.vert.co
            if ax >= ay and ax >= az:
                u, v = (co.y * 0.55) % 1.0, (co.z * 0.55) % 1.0
            elif ay >= ax and ay >= az:
                u, v = (co.x * 0.55) % 1.0, (co.z * 0.55) % 1.0
            else:
                u, v = (co.x * 0.55) % 1.0, (co.y * 0.55) % 1.0
            lp[uv].uv = (u, v)
    bm.to_mesh(mesh)
    bm.free()

    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.shade_smooth()
    return obj


def build_armature_and_bind(obj):
    arm_data = bpy.data.armatures.new("ElephantArmature_Data")
    arm_obj = bpy.data.objects.new("ElephantArmature", arm_data)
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

    ab("Root", (0, 0, 0.0), (0, 0, 0.30))
    ab("Body", (0, -0.45, 1.32), (0, 0.65, 1.44), "Root")
    ab("Head", (0, 0.72, 1.50), (0, 1.30, 1.52), "Body")
    ab("Jaw",  (0, 1.08, 1.24), (0, 1.38, 1.18), "Head")
    ab("Ear_L", (-0.39, 0.94, 1.56), (-0.82, 0.72, 1.56), "Head")
    ab("Ear_R", ( 0.39, 0.94, 1.56), ( 0.82, 0.72, 1.56), "Head")

    tp = [
        (0, 1.32, 1.40),
        (0, 1.42, 1.18),
        (0, 1.48, 0.94),
        (0, 1.50, 0.70),
        (0, 1.51, 0.48),
        (0, 1.53, 0.30),
        (0, 1.57, 0.18),
    ]
    for i in range(6):
        ab(f"Trunk_{i+1}", tp[i], tp[i+1], "Head" if i == 0 else f"Trunk_{i}", i > 0)

    for prefix, lx, ly in (("LegFL", -0.34, 0.44), ("LegFR", 0.34, 0.44), ("LegRL", -0.35, -0.62), ("LegRR", 0.35, -0.62)):
        ab(f"{prefix}_Upper", (lx, ly, 1.16), (lx, ly, 0.62), "Body")
        ab(f"{prefix}_Lower", (lx, ly, 0.62), (lx, ly, 0.14), f"{prefix}_Upper", True)
        ab(f"{prefix}_Foot",  (lx, ly, 0.14), (lx, ly + 0.14, 0.02), f"{prefix}_Lower", True)

    ab("Tail_1", (0, -0.96, 1.18), (0, -1.09, 0.74), "Body")
    ab("Tail_2", (0, -1.09, 0.74), (0, -1.13, 0.34), "Tail_1", True)
    bpy.ops.object.mode_set(mode='OBJECT')

    obj.parent = arm_obj
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm_obj
    mod.use_vertex_groups = True
    return arm_obj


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


def set_trunk(p, frame, angles, yaw_base=0.0):
    # For a downward-hanging (-Z) trunk bone with Euler(-pitch_deg, ...):
    #   pitch_deg < 0  -> swings FORWARD (+Y) and UP (reach out / lift tip)
    #   pitch_deg > 0  -> curls BACKWARD (-Y) and UP (curl under tusks to mouth!)
    for i, a in enumerate(angles):
        yb = yaw_base * (1.0 - i * 0.14) if i < 3 else 0.0
        set_bone_world_rot(p[f"Trunk_{i+1}"], frame, pitch_deg=a, yaw_deg=yb)


def author_animations(arm_obj):
    # 1. `walk` (48f / 1.6s) — Heavy 4-beat elephant amble with ALWAYS >= 12° shock-absorbing knee bend!
    def build_walk(ao, fe):
        p = ao.pose.bones
        steps = 12
        phases = {"LegRL": 0.0, "LegFL": 0.25, "LegRR": 0.50, "LegFR": 0.75}
        for st in range(steps + 1):
            f = 1 + int(round((st / steps) * (fe - 1)))
            ph = (st / steps) * math.tau
            for pref, off in phases.items():
                lp = ph + off * math.tau
                lift = max(0.0, math.sin(lp))
                swing = math.cos(lp) * 16.0
                knee = -(12.0 + lift * 22.0)   # ALWAYS >= 12° stance bend -> -34° mid-swing!
                foot = -14.0 * lift + 6.0 * max(0.0, -math.cos(lp))
                set_bone_leg_rot(p[f"{pref}_Upper"], f, swing_deg=swing)
                set_bone_leg_rot(p[f"{pref}_Lower"], f, swing_deg=knee)
                set_bone_leg_rot(p[f"{pref}_Foot"],  f, swing_deg=foot)
            set_bone_world_loc(p["Body"], f, dz=-0.015 + math.sin(ph * 2.0) * 0.025)
            set_bone_world_rot(p["Body"], f, roll_deg=math.sin(ph) * 2.6)
            set_bone_world_rot(p["Head"], f, pitch_deg=math.sin(ph * 2.0) * 3.0)
            set_bone_world_rot(p["Ear_L"], f, yaw_deg= 10.0 + math.sin(ph) * 12.0)
            set_bone_world_rot(p["Ear_R"], f, yaw_deg=-10.0 - math.sin(ph) * 12.0)
            # Gentle forward-curved relaxed hanging trunk
            set_trunk(p, f, [-4, -4, -3, -8, -12, -10], yaw_base=math.sin(ph) * 8.0)
            set_bone_world_rot(p["Tail_1"], f, roll_deg=math.sin(ph) * 10.0)

    # 2. `graze_trunk` (180f / 6.0s) — Authentic Nat Geo grazing:
    #    reach down (ground touch!) -> wrap & pull grass tuft up + shake -> curl under tusks to mouth ->
    #    chew rhythmically 4x with ear flaps -> reset!
    def build_graze(ao, fe):
        p = ao.pose.bones
        frames = [
            # f,   hd_p, jaw_p, jaw_y, ear_y,  trunk_p (T1..T6; -=fwd, +=curl back/up to mouth!), t_yaw
            (1,     0,    0,     0,     8,     [-4,  -4,  -3,  -8, -12, -10],   0),
            (24,   10,    0,     0,    12,     [-12,  2,   2,   0,  -4,  -8],   0), # reaching down
            (42,   15,    0,     0,    10,     [-16,  2,   2,   2,  -6, -12],   0), # ON GROUND grasping grass!
            (54,   12,    0,     0,    16,     [ -8,  8,  12,  18,  24,  22],   8), # TUG UP & wrap tuft!
            (66,    9,    0,     0,    12,     [  0, 12,  18,  22,  20,  14], -10), # quick dirt-shake flick!
            (84,    4,   18,     0,    18,     [ 10, 20,  26,  28,  22,  12],   0), # CURL under tusks to mouth!
            (96,    2,   22,     0,    14,     [ 14, 24,  30,  32,  24,  14],   0), # Tuck grass in open jaw!
            (110,   4,    4,     4,    20,     [  4,  8,   8,   2,  -4,  -8],   0), # CHEW 1 close
            (118,   0,   18,    -4,     6,     [ -2, -2,  -3,  -6, -10, -10],   0), # CHEW 1 open
            (126,   4,    4,     4,    20,     [ -4, -4,  -3,  -8, -12, -10],   0), # CHEW 2 close
            (134,   0,   18,    -4,     6,     [ -4, -4,  -3,  -8, -12, -10],   0), # CHEW 2 open
            (142,   4,    4,     4,    18,     [ -4, -4,  -3,  -8, -12, -10],   0), # CHEW 3 close
            (150,   0,   16,    -4,     6,     [ -4, -4,  -3,  -8, -12, -10],   0), # CHEW 3 open
            (158,   4,    4,     3,    16,     [ -4, -4,  -3,  -8, -12, -10],   0), # CHEW 4 close
            (180,   0,    0,     0,     8,     [ -4, -4,  -3,  -8, -12, -10],   0),
        ]
        for (f, hdp, jp, jy, ey, tp, ty) in frames:
            set_bone_world_rot(p["Head"],  f, pitch_deg=hdp)
            set_bone_world_rot(p["Jaw"],   f, pitch_deg=jp, yaw_deg=jy)
            set_bone_world_rot(p["Ear_L"], f, yaw_deg= ey)
            set_bone_world_rot(p["Ear_R"], f, yaw_deg=-ey)
            set_trunk(p, f, tp, yaw_base=ty)
            set_bone_world_rot(p["Tail_1"], f, roll_deg=math.sin(f * 0.08) * 10.0)

    # 3. `idle` (90f / 3.0s) — Calm breathing, slow cooling ear flaps, lazy trunk sway
    def build_idle(ao, fe):
        p = ao.pose.bones
        steps = 9
        for st in range(steps + 1):
            f = 1 + int(round((st / steps) * (fe - 1)))
            ph = (st / steps) * math.tau
            set_bone_world_loc(p["Body"], f, dz=math.sin(ph * 2.0) * 0.015)
            set_bone_world_rot(p["Ear_L"], f, yaw_deg= 10.0 + math.sin(ph) * 16.0)
            set_bone_world_rot(p["Ear_R"], f, yaw_deg=-10.0 - math.sin(ph) * 16.0)
            set_trunk(p, f, [-4, -4, -3, -8, -12, -10], yaw_base=math.sin(ph) * 11.0)
            set_bone_world_rot(p["Tail_1"], f, roll_deg=math.sin(ph * 2.0) * 10.0)

    make_pose_action(arm_obj, "walk", 48, build_walk)
    make_pose_action(arm_obj, "graze_trunk", 180, build_graze)
    make_pose_action(arm_obj, "idle", 90, build_idle)


def verify_and_export(obj, arm_obj):
    dg = bpy.context.evaluated_depsgraph_get()
    def sample_trunk(act_name, fr):
        arm_obj.animation_data.action = bpy.data.actions[act_name]
        scene.frame_set(fr)
        dg.update()
        eo = obj.evaluated_get(dg)
        em = eo.to_mesh()
        all_z = [(eo.matrix_world @ v.co).z for v in em.vertices]
        tip_pts = [eo.matrix_world @ v.co for v in em.vertices if any(g.group == obj.vertex_groups["Trunk_6"].index and g.weight > 0.5 for g in obj.data.vertices[v.index].groups)]
        tip_min_z = min(p.z for p in tip_pts) if tip_pts else -1.0
        tip_avg_y = sum(p.y for p in tip_pts) / len(tip_pts) if tip_pts else -1.0
        tip_avg_z = sum(p.z for p in tip_pts) / len(tip_pts) if tip_pts else -1.0
        eo.to_mesh_clear()
        return min(all_z), max(all_z), tip_min_z, tip_avg_y, tip_avg_z

    w_min, w_max, _, _, _ = sample_trunk("walk", 1)
    _, _, g_tip_min_z, g_tip_y, _ = sample_trunk("graze_trunk", 42)
    _, _, _, m_tip_y, m_tip_z = sample_trunk("graze_trunk", 96)
    arm_obj.animation_data.action = None
    scene.frame_set(1)
    dg.update()

    print("=== AIRAVATA ELEPHANT EVALUATED POSE CHECK ===")
    print(f"Walk (f1)          : Z={w_min:.3f}..{w_max:.3f} m")
    print(f"Graze ground (f42) : trunk_tip_min_z={g_tip_min_z:.3f} m (y={g_tip_y:.3f} m)")
    print(f"Graze mouth (f96)  : trunk_tip=(y={m_tip_y:.3f}, z={m_tip_z:.3f} m)")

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
        "export_image_format": "AUTO",
        "export_optimize_animation_size": True,
    }
    bpy.ops.export_scene.gltf(**{k: v for k, v in desired.items() if k in supported})
    print(f"Path: {OUT_GLB} | Size: {os.path.getsize(OUT_GLB)/1024:.1f} KB | Tris: {len(me.loop_triangles)} | Unweighted: {unweighted} | Clips: {[a.name for a in bpy.data.actions]}")


def main():
    mats = make_materials()
    obj = build_elephant_mesh(mats)
    arm_obj = build_armature_and_bind(obj)
    author_animations(arm_obj)
    verify_and_export(obj, arm_obj)


if __name__ == "__main__":
    main()
