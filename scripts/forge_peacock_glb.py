r"""
Paramdham 3D Atlas — Headless Blender Indian Peacock (Mayura) .glb Forge
Built per `glb-3d-asset-forge/SKILL.md` (10-15 ft viewing-distance standard).

Photo texture sources (zero background bleed):
  - assets-hq/fauna-flora/Gemini_Generated_Image.jpeg (2688x1512 Front + Side turnaround sheet)
  - assets-hq/fauna-flora/peacock.jpg (1024x1024 fanned iridescent eyespot wheel on pure #000000)

Coordinate convention in Blender:
  - Z-up, +Y forward, meters
  - Feet/toes flush at Z = 0.0
  - Exported with `export_yup=True` -> Three.js Y-up (wrapper aligns nose/beak to +Z)

Outputs:
  - models/peacock.glb (rigged & animated with 4 NLA looping clips:
    `fan_display`, `look_180`, `walk`, `idle`)

Run headless:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python scripts/forge_peacock_glb.py
"""

import math
import os

import bpy
import bmesh
import numpy as np
from mathutils import Vector, Matrix, Euler


# ---------------------------------------------------------------------------
# 1. Clean Scene & Output Path Setup
# ---------------------------------------------------------------------------
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
MODELS_DIR = os.path.join(REPO_ROOT, "models")
OUT_GLB = os.path.join(MODELS_DIR, "peacock.glb")
TURNAROUND_PATH = os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "Gemini_Generated_Image.jpeg")
FAN_REF_PATH = os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "peacock.jpg")
os.makedirs(MODELS_DIR, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
scene.frame_start = 1
scene.frame_end = 150


# ---------------------------------------------------------------------------
# 2. Real Photo-Derived Peacock PBR Textures (with Tangent-Space Normal Maps)
# ---------------------------------------------------------------------------
def make_packed_image(name, arr, is_srgb=True):
    h, w = arr.shape[0], arr.shape[1]
    has_alpha = (arr.ndim == 3 and arr.shape[2] == 4)
    img = bpy.data.images.new(name=name, width=w, height=h, alpha=has_alpha, float_buffer=False)
    rgba = np.ones((h, w, 4), dtype=np.float32)
    if arr.ndim == 2:
        rgba[:, :, 0] = arr
        rgba[:, :, 1] = arr
        rgba[:, :, 2] = arr
    elif has_alpha:
        rgba[:, :, :] = np.clip(arr, 0.0, 1.0)
    else:
        rgba[:, :, :3] = np.clip(arr, 0.0, 1.0)
    img.colorspace_settings.name = 'sRGB' if is_srgb else 'Non-Color'
    img.pixels.foreach_set(rgba.ravel())
    img.pack()
    return img


def height_to_tangent_normal(height, strength=1.2):
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * strength
    nx = -dx
    ny = -dy
    nz = np.ones_like(height)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    return np.stack([(nx / nlen) * 0.5 + 0.5, (ny / nlen) * 0.5 + 0.5, (nz / nlen) * 0.5 + 0.5], axis=-1).astype(np.float32)


def mirror_tile_resize(patch, out_h, out_w):
    ph, pw = patch.shape[0], patch.shape[1]
    ty = np.abs((np.linspace(0.0, 2.0, out_h, endpoint=False) % 2.0) - 1.0)
    tx = np.abs((np.linspace(0.0, 2.0, out_w, endpoint=False) % 2.0) - 1.0)
    iy = np.clip((ty * (ph - 1)).astype(np.int32), 0, ph - 1)
    ix = np.clip((tx * (pw - 1)).astype(np.int32), 0, pw - 1)
    return patch[iy[:, None], ix[None, :], :]


def load_img_rgb(path):
    img = bpy.data.images.load(path, check_existing=True)
    w, h = img.size[0], img.size[1]
    arr = np.array(img.pixels[:], dtype=np.float32).reshape((h, w, 4))[:, :, :3].copy()
    bpy.data.images.remove(img)
    return arr


def build_peacock_textures():
    # A. Iridescent royal cobalt-blue & teal body plumage (from turnaround sheet neck/breast!)
    ta = load_img_rgb(TURNAROUND_PATH)
    th, tw = ta.shape[0], ta.shape[1]
    # Sample interior royal blue neck/breast region (Blender bottom-up: y_bl 0.48..0.64, x 0.84..0.89)
    neck_crop = ta[int(th * 0.48):int(th * 0.64), int(tw * 0.845):int(tw * 0.888), :].copy()
    # Filter out any bright white background pixels cleanly
    n_lum = neck_crop.mean(axis=2)
    n_valid = (n_lum < 0.88) & (neck_crop[:, :, 2] > neck_crop[:, :, 0] * 1.1)
    if np.any(n_valid) and not np.all(n_valid):
        neck_crop[~n_valid] = neck_crop[n_valid].mean(axis=0)
    body_tile = mirror_tile_resize(neck_crop, 512, 512)
    # Add rich deep teal-blue gradient along vertical V (richer emerald-teal underbelly, vibrant royal blue breast/neck)
    v = np.linspace(0.0, 1.0, 512, dtype=np.float32)[:, None]
    u = np.linspace(0.0, 1.0, 512, dtype=np.float32)[None, :]
    royal = np.array([0.04, 0.24, 0.66], dtype=np.float32)
    teal = np.array([0.02, 0.28, 0.34], dtype=np.float32)
    belly_m = np.clip((0.40 - v) / 0.28, 0.0, 1.0)
    body_col = body_tile * 0.72 + (royal[None, None, :] * (1.0 - belly_m[:, :, None]) + teal[None, None, :] * belly_m[:, :, None]) * 0.28
    # Delicate soft feather shimmer lines
    body_lum = (0.299 * body_col[:, :, 0] + 0.587 * body_col[:, :, 1] + 0.114 * body_col[:, :, 2]).astype(np.float32)
    body_rough = np.clip(0.42 - (body_lum - 0.15) * 0.25, 0.26, 0.56)
    body_nrm = height_to_tangent_normal(body_lum, strength=0.95)

    # B. Real mottled cream-and-black barred wing coverts (pure upper wing crop — zero tail eyespots!)
    wing_crop = ta[int(th * 0.42):int(th * 0.50), int(tw * 0.725):int(tw * 0.795), :].copy()
    w_lum = wing_crop.mean(axis=2)
    w_valid = (w_lum < 0.88) & (wing_crop[:, :, 1] < wing_crop[:, :, 0] * 1.25 + 0.08)
    if np.any(w_valid) and not np.all(w_valid):
        wing_crop[~w_valid] = wing_crop[w_valid].mean(axis=0)
    wing_tile = mirror_tile_resize(wing_crop, 512, 512)
    # Warm cinnamon-rufous primary flight feather band at lower edge (V < 0.22)
    rufous = np.array([0.62, 0.34, 0.16], dtype=np.float32)
    ruf_m = np.clip((0.24 - v) / 0.16, 0.0, 1.0)
    wing_col = wing_tile * (1.0 - ruf_m[:, :, None] * 0.85) + rufous[None, None, :] * (ruf_m[:, :, None] * 0.85)
    wing_lum = (0.299 * wing_col[:, :, 0] + 0.587 * wing_col[:, :, 1] + 0.114 * wing_col[:, :, 2]).astype(np.float32)
    wing_rough = np.clip(0.62 - wing_lum * 0.16, 0.40, 0.74)
    wing_nrm = height_to_tangent_normal(wing_lum, strength=1.15)

    # C. REAL photographic radial eyespot fan from assets-hq/fauna-flora/peacock.jpg (1024x1024)!
    fan_src = load_img_rgb(FAN_REF_PATH)
    fh, fw = fan_src.shape[0], fan_src.shape[1]
    yy = np.linspace(0.0, 1.0, fh, dtype=np.float32)[:, None]
    xx = np.linspace(0.0, 1.0, fw, dtype=np.float32)[None, :]
    # Pure #000000 background -> crisp feathered alpha mask!
    f_max = fan_src.max(axis=2)
    fan_alpha = np.clip((f_max - 0.045) / 0.11, 0.0, 1.0)

    # Clean out the painted bird body/head sitting in the lower-center of peacock.jpg
    # so the REAL 3D peacock stands in front of a clean photographic emerald-gold eyespot wheel!
    is_blue_body = (fan_src[:, :, 2] > fan_src[:, :, 1] * 1.12) & (fan_src[:, :, 2] > fan_src[:, :, 0] * 1.45) & (yy < 0.70) & (xx > 0.34) & (xx < 0.56)
    is_lower_legs = (yy < 0.34) & (xx > 0.36) & (xx < 0.62)
    # Also mask out lower dark wing patch right behind rump center
    emerald_fill = np.array([0.14, 0.34, 0.18], dtype=np.float32)
    gold_fill = np.array([0.52, 0.44, 0.20], dtype=np.float32)
    # Copy clean right-hand emerald eyespot shafts symmetrically onto the tiny erased neck gap
    mirror_src = fan_src[:, ::-1, :]
    mirror_alpha = fan_alpha[:, ::-1]
    fan_clean = fan_src.copy()
    alpha_clean = fan_alpha.copy()
    # Replace painted neck/head zone cleanly with mirrored real right-side emerald feathers
    fan_clean[is_blue_body] = mirror_src[is_blue_body]
    alpha_clean[is_blue_body] = mirror_alpha[is_blue_body]
    # Remove legs strictly below fan base
    alpha_clean[is_lower_legs] = 0.0
    # Brighten emerald-gold eyespot plumage for vivid 10-15 ft garden readability
    fan_clean = np.clip(fan_clean * 1.42, 0.0, 1.0)
    # Subtle soft radial fade right near bottom fan center so petals blend smoothly into rump
    dist_c = np.sqrt((xx - 0.50) ** 2 + (yy - 0.42) ** 2)
    inner_m = dist_c < 0.11
    fan_clean[inner_m] = fan_clean[inner_m] * 0.45 + (emerald_fill * 0.6 + gold_fill * 0.4)[None, :] * 0.55

    # Downsample RGBA fan cleanly to 768x768 for lean offline GLB size with zero 10-15 ft detail loss
    idx768 = np.linspace(0, fh - 1, 768).astype(np.int32)
    fan_clean_s = fan_clean[idx768[:, None], idx768[None, :], :]
    alpha_clean_s = alpha_clean[idx768[:, None], idx768[None, :]]
    fan_rgba = np.concatenate([fan_clean_s, alpha_clean_s[:, :, None]], axis=-1).astype(np.float32)
    fan_lum = (0.299 * fan_clean_s[:, :, 0] + 0.587 * fan_clean_s[:, :, 1] + 0.114 * fan_clean_s[:, :, 2]).astype(np.float32)
    fan_nrm = height_to_tangent_normal(fan_lum, strength=0.80)

    return {
        "body_alb": make_packed_image("Peacock_Body_Albedo", body_col, True),
        "body_rgh": make_packed_image("Peacock_Body_Rough", body_rough, False),
        "body_nrm": make_packed_image("Peacock_Body_Normal", body_nrm, False),
        "wing_alb": make_packed_image("Peacock_Wing_Albedo", wing_col, True),
        "wing_rgh": make_packed_image("Peacock_Wing_Rough", wing_rough, False),
        "wing_nrm": make_packed_image("Peacock_Wing_Normal", wing_nrm, False),
        "fan_rgba": make_packed_image("Peacock_Fan_RGBA", fan_rgba, True),
        "fan_nrm": make_packed_image("Peacock_Fan_Normal", fan_nrm, False),
    }


def make_materials():
    t = build_peacock_textures()

    def pbr_mat(name, alb, rgh, nrm, metallic=0.0, rough_val=0.45, alpha_cut=False, spec=0.35):
        m = bpy.data.materials.new(name)
        if not m.use_nodes:
            m.use_nodes = True
        nt = m.node_tree
        bsdf = nt.nodes.get("Principled BSDF")
        tc = nt.nodes.new("ShaderNodeTexCoord")

        ta = nt.nodes.new("ShaderNodeTexImage")
        ta.image = alb
        nt.links.new(tc.outputs["UV"], ta.inputs["Vector"])
        nt.links.new(ta.outputs["Color"], bsdf.inputs["Base Color"])

        if rgh is not None:
            tr = nt.nodes.new("ShaderNodeTexImage")
            tr.image = rgh
            nt.links.new(tc.outputs["UV"], tr.inputs["Vector"])
            nt.links.new(tr.outputs["Color"], bsdf.inputs["Roughness"])
        else:
            bsdf.inputs["Roughness"].default_value = rough_val

        tn = nt.nodes.new("ShaderNodeTexImage")
        tn.image = nrm
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = 0.65
        nt.links.new(tc.outputs["UV"], tn.inputs["Vector"])
        nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])

        bsdf.inputs["Metallic"].default_value = metallic
        if "Specular IOR Level" in bsdf.inputs:
            bsdf.inputs["Specular IOR Level"].default_value = spec

        if alpha_cut:
            nt.links.new(ta.outputs["Alpha"], bsdf.inputs["Alpha"])
            if hasattr(m, "blend_method"):
                m.blend_method = 'CLIP'
            if hasattr(m, "alpha_threshold"):
                m.alpha_threshold = 0.25
        m.use_backface_culling = False
        return m

    def simple_mat(name, rgba, roughness, metallic=0.0):
        m = bpy.data.materials.new(name)
        if not m.use_nodes:
            m.use_nodes = True
        b = m.node_tree.nodes.get("Principled BSDF")
        b.inputs["Base Color"].default_value = rgba
        b.inputs["Roughness"].default_value = roughness
        b.inputs["Metallic"].default_value = metallic
        return m

    return {
        "body": pbr_mat("Peacock_Body", t["body_alb"], t["body_rgh"], t["body_nrm"], metallic=0.22, spec=0.45),
        "wing": pbr_mat("Peacock_Wing", t["wing_alb"], t["wing_rgh"], t["wing_nrm"], metallic=0.04, spec=0.25),
        "fan":  pbr_mat("Peacock_Fan",  t["fan_rgba"], None, t["fan_nrm"], metallic=0.14, rough_val=0.44, alpha_cut=True, spec=0.40),
        "crest": simple_mat("Peacock_Crest", (0.04, 0.22, 0.68, 1.0), 0.34, 0.32),
        "cheek": simple_mat("Peacock_Cheek", (0.94, 0.94, 0.92, 1.0), 0.68),
        "beak":  simple_mat("Peacock_Beak",  (0.68, 0.64, 0.56, 1.0), 0.34),
        "eye":   simple_mat("Peacock_Eye",   (0.02, 0.02, 0.03, 1.0), 0.05),
        "leg":   simple_mat("Peacock_Leg",   (0.58, 0.53, 0.46, 1.0), 0.68),
        "neck_back": simple_mat("Peacock_Mantle", (0.18, 0.48, 0.24, 1.0), 0.38, 0.24),
    }


# ---------------------------------------------------------------------------
# 3. Clean 360° BMesh Lofting + Curved Articulated 5-Petal Eyespot Wheel
# ---------------------------------------------------------------------------
def add_lofted_tube(bm, stations, segs=12, mat_idx=0, cap_start=True, cap_end=True,
                    weight_fn=None, deform_layer=None):
    rings = []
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
        ref = world_up if abs(tan.dot(world_up)) < 0.90 else world_fwd
        right = tan.cross(ref).normalized()
        up = right.cross(tan).normalized()
        if right.x < -0.5:
            right = -right
            up = -up
        ring = []
        for j in range(segs):
            ang = (j / segs) * math.tau
            vp = pos + right * (math.cos(ang) * rx) + up * (math.sin(ang) * rz)
            v = bm.verts.new(vp)
            if deform_layer is not None and weight_fn is not None:
                for gi, w in weight_fn(vp, i / max(1, n - 1)).items():
                    if w > 1e-4:
                        v[deform_layer][gi] = w
            ring.append(v)
        rings.append(ring)

    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        for j in range(segs):
            jn = (j + 1) % segs
            f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
            f.material_index = mat_idx
            f.smooth = True

    if cap_start:
        cp = Vector(stations[0][0]) - (Vector(stations[1][0]) - Vector(stations[0][0])).normalized() * (stations[0][1] * 0.25)
        vc = bm.verts.new(cp)
        if deform_layer is not None and weight_fn is not None:
            for gi, w in weight_fn(cp, 0.0).items():
                if w > 1e-4:
                    vc[deform_layer][gi] = w
        for j in range(segs):
            jn = (j + 1) % segs
            f = bm.faces.new((rings[0][jn], rings[0][j], vc))
            f.material_index = mat_idx
            f.smooth = True

    if cap_end:
        cp = Vector(stations[-1][0]) + (Vector(stations[-1][0]) - Vector(stations[-2][0])).normalized() * (stations[-1][1] * 0.25)
        vc = bm.verts.new(cp)
        if deform_layer is not None and weight_fn is not None:
            for gi, w in weight_fn(cp, 1.0).items():
                if w > 1e-4:
                    vc[deform_layer][gi] = w
        for j in range(segs):
            jn = (j + 1) % segs
            f = bm.faces.new((rings[-1][j], rings[-1][jn], vc))
            f.material_index = mat_idx
            f.smooth = True


def add_uv_sphere(bm, center, radii, segs=10, rings=7, mat_idx=0, deform_layer=None, vgroup_idx=None):
    mat = Matrix.Translation(Vector(center)) @ Matrix.Diagonal((radii[0], radii[1], radii[2], 1.0))
    ret = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0, matrix=mat)
    verts = ret["verts"]
    vs = set(verts)
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = mat_idx
            f.smooth = True
    if deform_layer is not None and vgroup_idx is not None:
        for v in verts:
            v[deform_layer][vgroup_idx] = 1.0


def add_curved_fan_petal(bm, uv_layer, dl, vgroup_idx, mat_idx,
                         pivot, ang_start_deg, ang_end_deg, inner_r, outer_r, z_offset):
    """
    Creates a gently cupped 3D curved feather-wheel sector mapped DIRECTLY onto
    the exact matching polar slice of `peacock.jpg` (so all 5 articulated petals
    reassemble the full real photorealistic emerald-gold eyespot wheel!).
    Blender frame: pivot at rump (0, -0.26, 0.56); rest fan opens upward (+Z) & laterally (+/-X).
    """
    u_segs = 10
    v_segs = 10
    # Image UV center matching peacock.jpg fan base (x=0.50, y_bl=0.45)
    img_cx, img_cy = 0.50, 0.45
    img_r_max = 0.44

    grid = []
    for iv in range(v_segs + 1):
        vf = iv / v_segs
        r = inner_r + vf * (outer_r - inner_r)
        row = []
        for iu in range(u_segs + 1):
            uf = iu / u_segs
            ang = math.radians(ang_start_deg + uf * (ang_end_deg - ang_start_deg))
            # 0 deg = straight UP (+Z); +deg = RIGHT (+X); -deg = LEFT (-X)
            x = pivot[0] + math.sin(ang) * r
            z = pivot[2] + math.cos(ang) * r
            # Gentle organic 3D forward cup & slight backward bow near outer feather tips!
            cup_y = -0.10 * (vf ** 1.4) + 0.05 * math.cos(ang) * vf + z_offset
            y = pivot[1] + cup_y
            v = bm.verts.new((x, y, z))
            v[dl][vgroup_idx] = 1.0

            # Exact polar UV onto peacock.jpg real eyespot wheel!
            uv_r = (0.14 + vf * 0.86) * img_r_max
            uv_u = max(0.01, min(0.99, img_cx + math.sin(ang) * uv_r))
            uv_v = max(0.01, min(0.99, img_cy + math.cos(ang) * uv_r))
            row.append((v, (uv_u, uv_v)))
        grid.append(row)

    for iv in range(v_segs):
        for iu in range(u_segs):
            v00, uv00 = grid[iv][iu]
            v10, uv10 = grid[iv][iu + 1]
            v11, uv11 = grid[iv + 1][iu + 1]
            v01, uv01 = grid[iv + 1][iu]
            f = bm.faces.new((v00, v10, v11, v01))
            f.material_index = mat_idx
            f.smooth = True
            for loop, uv in zip(f.loops, (uv00, uv10, uv11, uv01)):
                loop[uv_layer].uv = uv


def clamp01(x):
    return max(0.0, min(1.0, x))


def build_peacock_mesh(mats):
    mesh = bpy.data.meshes.new("Peacock_Mesh")
    obj = bpy.data.objects.new("Peacock", mesh)
    scene.collection.objects.link(obj)

    mat_order = ["body", "wing", "fan", "crest", "cheek", "beak", "eye", "leg", "neck_back"]
    mi = {k: i for i, k in enumerate(mat_order)}
    for k in mat_order:
        obj.data.materials.append(mats[k])

    bone_names = [
        "Root", "Body", "Neck_Base", "Neck_Mid", "Head",
        "Wing_L", "Wing_R",
        "LegL_Upper", "LegL_Lower", "LegL_Foot",
        "LegR_Upper", "LegR_Lower", "LegR_Foot",
        "Tail_Base", "Fan_OL", "Fan_L", "Fan_C", "Fan_R", "Fan_OR",
    ]
    vg_idx = {bn: obj.vertex_groups.new(name=bn).index for bn in bone_names}

    bm = bmesh.new()
    dl = bm.verts.layers.deform.verify()
    uv_layer = bm.loops.layers.uv.verify()

    def norm_w(wd):
        s = sum(v for v in wd.values() if v > 0)
        return {vg_idx["Body"]: 1.0} if s <= 1e-6 else {k: v / s for k, v in wd.items() if v > 1e-4}

    def body_w(_vp, t):
        if t < 0.42:
            return {vg_idx["Body"]: 1.0}
        elif t < 0.56:
            a = (t - 0.42) / 0.14
            return norm_w({vg_idx["Body"]: 1.0 - a, vg_idx["Neck_Base"]: a})
        elif t < 0.72:
            a = (t - 0.56) / 0.16
            return norm_w({vg_idx["Neck_Base"]: 1.0 - a, vg_idx["Neck_Mid"]: a})
        elif t < 0.84:
            a = (t - 0.72) / 0.12
            return norm_w({vg_idx["Neck_Mid"]: 1.0 - a, vg_idx["Head"]: a})
        return {vg_idx["Head"]: 1.0}

    # --- 3A. Plump Avian Torso + Graceful S-Curved Cobalt-Blue Neck + Head ---
    torso_neck_head = [
        ((0.0, -0.34, 0.56), 0.068, 0.062),  # tail cushion
        ((0.0, -0.22, 0.54), 0.135, 0.128),  # rear back
        ((0.0, -0.05, 0.52), 0.168, 0.158),  # plump belly / ribcage
        ((0.0,  0.12, 0.55), 0.162, 0.172),  # proud cobalt-blue breast
        ((0.0,  0.22, 0.63), 0.118, 0.128),  # upper breast transition
        ((0.0,  0.26, 0.74), 0.072, 0.078),  # lower S-neck
        ((0.0,  0.24, 0.88), 0.056, 0.062),  # mid S-neck
        ((0.0,  0.26, 1.01), 0.050, 0.054),  # upper neck
        ((0.0,  0.30, 1.09), 0.056, 0.058),  # cranium / crown
        ((0.0,  0.36, 1.08), 0.044, 0.044),  # face taper
        ((0.0,  0.39, 1.07), 0.028, 0.028),  # beak root
    ]
    add_lofted_tube(bm, torso_neck_head, segs=22, mat_idx=mi["body"],
                    cap_start=True, cap_end=True, weight_fn=body_w, deform_layer=dl)

    # Curved horn-colored avian beak
    beak_stations = [
        ((0.0, 0.388, 1.070), 0.022, 0.020),
        ((0.0, 0.435, 1.064), 0.014, 0.015),
        ((0.0, 0.472, 1.050), 0.005, 0.006),
    ]
    add_lofted_tube(bm, beak_stations, segs=10, mat_idx=mi["beak"],
                    cap_start=True, cap_end=True, weight_fn=lambda _vp, _t: {vg_idx["Head"]: 1.0}, deform_layer=dl)

    # Refined natural peacock white facial eye-patches & glossy obsidian eyes
    for side in (-1.0, 1.0):
        add_uv_sphere(bm, (side * 0.044, 0.326, 1.088), (0.010, 0.022, 0.014), segs=10, rings=7,
                      mat_idx=mi["cheek"], deform_layer=dl, vgroup_idx=vg_idx["Head"])
        add_uv_sphere(bm, (side * 0.049, 0.335, 1.091), (0.011, 0.012, 0.011), segs=8, rings=6,
                      mat_idx=mi["eye"], deform_layer=dl, vgroup_idx=vg_idx["Head"])

    # --- 3B. Royal Sapphire Crown Crest (Kalgi — 7 delicate fan shafts + sapphire tips!) ---
    for ci in range(-3, 4):
        ang = math.radians(ci * 14.0)
        tip_y = 0.275 - math.sin(abs(ang)) * 0.045 - 0.015
        tip_x = math.sin(ang) * 0.068
        tip_z = 1.245 + math.cos(ang) * 0.030
        shaft = [
            ((0.0, 0.295, 1.132), 0.0035, 0.0035),
            ((tip_x * 0.55, 0.285, 1.195), 0.003, 0.003),
            ((tip_x, tip_y, tip_z), 0.0025, 0.0025),
        ]
        add_lofted_tube(bm, shaft, segs=5, mat_idx=mi["crest"],
                        cap_start=True, cap_end=True, weight_fn=lambda _vp, _t: {vg_idx["Head"]: 1.0}, deform_layer=dl)
        add_uv_sphere(bm, (tip_x, tip_y, tip_z + 0.012), (0.011, 0.007, 0.016), segs=7, rings=5,
                      mat_idx=mi["crest"], deform_layer=dl, vgroup_idx=vg_idx["Head"])

    # --- 3C. Iridescent Emerald-Green Scaled Saddle Mantle nestled flush into Upper Back ---
    mantle = [
        ((0.0, -0.20, 0.625), 0.125, 0.058),
        ((0.0, -0.04, 0.638), 0.138, 0.064),
        ((0.0,  0.11, 0.642), 0.112, 0.056),
    ]
    add_lofted_tube(bm, mantle, segs=14, mat_idx=mi["neck_back"],
                    cap_start=True, cap_end=True, weight_fn=lambda _vp, _t: {vg_idx["Body"]: 1.0}, deform_layer=dl)

    # --- 3D. Sculpted 3D Folded Wings (real barred covert texture!) ---
    for side, bn in ((-1.0, "Wing_L"), (1.0, "Wing_R")):
        ww = lambda _vp, _t, b=vg_idx[bn]: {b: 1.0}
        wing_stations = [
            ((side * 0.135,  0.12, 0.57), 0.042, 0.082),
            ((side * 0.168,  0.00, 0.55), 0.056, 0.112),
            ((side * 0.155, -0.16, 0.51), 0.048, 0.098),
            ((side * 0.118, -0.32, 0.45), 0.032, 0.068),
            ((side * 0.075, -0.44, 0.41), 0.014, 0.032),
        ]
        add_lofted_tube(bm, wing_stations, segs=14, mat_idx=mi["wing"],
                        cap_start=True, cap_end=True, weight_fn=ww, deform_layer=dl)

    # --- 3E. Two Slender Articulated Avian Legs + Flat 3-Forward/1-Rear Toes (Z = 0.0!) ---
    for side, prefix in ((-1.0, "LegL"), (1.0, "LegR")):
        lx = side * 0.082
        u_id, l_id, f_id = vg_idx[f"{prefix}_Upper"], vg_idx[f"{prefix}_Lower"], vg_idx[f"{prefix}_Foot"]

        def lw(vp, _t, u=u_id, l=l_id, f=f_id):
            z = vp.z
            if z > 0.30:
                return {u: 1.0}
            elif z > 0.23:
                a = (z - 0.23) / 0.07
                return norm_w({u: a, l: 1.0 - a})
            elif z > 0.035:
                return {l: 1.0}
            return {f: 1.0}

        # Feathered upper drumstick (body plumage color)
        drum = [
            ((lx, -0.02, 0.46), 0.058, 0.068),
            ((lx, -0.03, 0.36), 0.042, 0.048),
            ((lx, -0.04, 0.28), 0.026, 0.028),
        ]
        add_lofted_tube(bm, drum, segs=8, mat_idx=mi["body"], cap_start=True, cap_end=True, weight_fn=lw, deform_layer=dl)

        # Slender scaly lower leg (tarsus)
        tarsus = [
            ((lx, -0.04, 0.29), 0.017, 0.019),
            ((lx, -0.01, 0.16), 0.014, 0.015),
            ((lx,  0.00, 0.025), 0.015, 0.015),
        ]
        add_lofted_tube(bm, tarsus, segs=8, mat_idx=mi["leg"], cap_start=True, cap_end=True, weight_fn=lw, deform_layer=dl)

        # Flat avian toes grounded cleanly at Z = 0.00
        for ta_deg, tlen in ((-26.0, 0.105), (0.0, 0.125), (26.0, 0.105), (180.0, 0.065)):
            tr = math.radians(ta_deg)
            toe = [
                ((lx, 0.00, 0.014), 0.011, 0.010),
                ((lx + math.sin(tr) * tlen * 0.65, math.cos(tr) * tlen * 0.65, 0.009), 0.008, 0.007),
                ((lx + math.sin(tr) * tlen, math.cos(tr) * tlen, 0.004), 0.004, 0.004),
            ]
            add_lofted_tube(bm, toe, segs=6, mat_idx=mi["leg"], cap_start=True, cap_end=True, weight_fn=lw, deform_layer=dl)

    # --- 3F. Analytic Side/Cylindrical UVs for Body, Wings, & Simple Materials ---
    # (Fan petals already received exact polar UVs inside `add_curved_fan_petal`!)
    for f in bm.faces:
        for loop in f.loops:
            co = loop.vert.co
            if f.material_index == mi["wing"]:
                u = clamp01((co.y + 0.44) / 0.58)
                v = clamp01((co.z - 0.39) / 0.28)
            else:
                u = clamp01((co.y + 0.36) / 0.86)
                v = clamp01((co.z - 0.36) / 0.82)
            loop[uv_layer].uv = (u, v)

    # --- 3G. 5 Articulated Curved 3D Eyespot Fan Petals (generous overlap -> ZERO seam gaps!) ---
    # Rest pose = majestic open 170° cupped wheel behind rump (folds cleanly in `walk`/`idle`!)
    fan_pivot = (0.0, -0.26, 0.56)
    petal_defs = [
        ("Fan_OL", -86.0, -39.0, -0.012),
        ("Fan_L",  -53.0, -10.0, -0.006),
        ("Fan_C",  -24.0,  24.0,  0.000),
        ("Fan_R",   10.0,  53.0, -0.006),
        ("Fan_OR",  39.0,  86.0, -0.012),
    ]
    for bn, a0, a1, z_off in petal_defs:
        add_curved_fan_petal(bm, uv_layer, dl, vg_idx[bn], mi["fan"],
                             fan_pivot, a0, a1, inner_r=0.10, outer_r=1.08, z_offset=z_off)

    # Guarantee exact grounding at Z = 0.0
    min_z = min(v.co.z for v in bm.verts)
    if abs(min_z) > 1e-4:
        for v in bm.verts:
            v.co.z -= min_z

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.shade_smooth()
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return obj


# ---------------------------------------------------------------------------
# 4. Hierarchical Armature (`PeacockArmature`) + 4 Smooth Looping NLA Clips
# ---------------------------------------------------------------------------
def build_armature_and_bind(obj):
    arm_data = bpy.data.armatures.new("PeacockArmature_Data")
    arm_obj = bpy.data.objects.new("PeacockArmature", arm_data)
    scene.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    arm_obj.select_set(True)

    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_data.edit_bones

    def add_bone(name, head, tail, parent=None, connected=False):
        b = eb.new(name)
        b.head = Vector(head)
        b.tail = Vector(tail)
        b.use_connect = connected
        if parent is not None:
            b.parent = eb[parent]
        return b

    add_bone("Root",      (0.0,  0.00, 0.00), (0.0,  0.00, 0.22))
    add_bone("Body",      (0.0, -0.14, 0.54), (0.0,  0.18, 0.58), "Root")
    add_bone("Neck_Base", (0.0,  0.18, 0.58), (0.0,  0.25, 0.80), "Body", connected=True)
    add_bone("Neck_Mid",  (0.0,  0.25, 0.80), (0.0,  0.26, 1.02), "Neck_Base", connected=True)
    add_bone("Head",      (0.0,  0.26, 1.02), (0.0,  0.42, 1.08), "Neck_Mid", connected=True)

    add_bone("Wing_L", (-0.135, 0.08, 0.56), (-0.115, -0.34, 0.44), "Body")
    add_bone("Wing_R", ( 0.135, 0.08, 0.56), ( 0.115, -0.34, 0.44), "Body")

    for side, prefix in ((-1.0, "LegL"), (1.0, "LegR")):
        lx = side * 0.082
        add_bone(f"{prefix}_Upper", (lx, -0.02, 0.44), (lx, -0.04, 0.28), "Body")
        add_bone(f"{prefix}_Lower", (lx, -0.04, 0.28), (lx,  0.00, 0.025), f"{prefix}_Upper", connected=True)
        add_bone(f"{prefix}_Foot",  (lx,  0.00, 0.025), (lx, 0.11, 0.005), f"{prefix}_Lower", connected=True)

    add_bone("Tail_Base", (0.0, -0.26, 0.56), (0.0, -0.26, 0.72), "Body")
    for bn in ("Fan_OL", "Fan_L", "Fan_C", "Fan_R", "Fan_OR"):
        add_bone(bn, (0.0, -0.26, 0.56), (0.0, -0.26, 1.25), "Tail_Base")

    bpy.ops.object.mode_set(mode='OBJECT')

    obj.parent = arm_obj
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm_obj
    mod.use_vertex_groups = True
    return arm_obj


def set_bone_world_rot(pb, frame, pitch_deg=0.0, yaw_deg=0.0, roll_deg=0.0):
    """World-to-bone-local rotation helper (Blender Z-up, +Y forward)."""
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


def set_fan_fold(p, frame, fold_amt=0.0, shimmer=0.0):
    """
    fold_amt = 0.0 -> full open 170° courtship wheel
    fold_amt = 0.96 -> sleek folded trailing train (petals stacked compactly behind Fan_C!)
    """
    # Positive roll around +Y rotates -X -> +Z, negative rotates +X -> +Z.
    set_bone_world_rot(p["Fan_OL"], frame, roll_deg= fold_amt * 58.0 + shimmer * 0.9)
    set_bone_world_rot(p["Fan_L"],  frame, roll_deg= fold_amt * 28.0 - shimmer * 0.8)
    set_bone_world_rot(p["Fan_C"],  frame, roll_deg= shimmer * 0.5)
    set_bone_world_rot(p["Fan_R"],  frame, roll_deg=-fold_amt * 28.0 + shimmer * 0.8)
    set_bone_world_rot(p["Fan_OR"], frame, roll_deg=-fold_amt * 58.0 - shimmer * 0.9)
    # Compact lateral gather when closed so trailing train reads sleek & narrow (no wide paddle!)
    sx = 1.0 - fold_amt * 0.62
    for bn in ("Fan_OL", "Fan_L", "Fan_C", "Fan_R", "Fan_OR"):
        p[bn].scale = (sx, 1.0, 1.0)
        p[bn].keyframe_insert(data_path="scale", frame=frame)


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
    return act


def author_animations(arm_obj):
    # 1. `fan_display` (150f / 5.0s) — Starts FULLY CLOSED, unfolds swiftly into full 170°
    #    eyespot wheel, executes a crisp rapid feather shake/rattle (NO walking/grazing!),
    #    then folds smoothly back to fully CLOSED trailing train.
    def build_display(ao, fe):
        p = ao.pose.bones
        frames = [
            # f,   tail_p, tail_y, fold, shim, wing_r, nb_p, hd_y, hd_p
            (1,     -96,     0.0,  0.96,  0.0,   2,      0,    0,    0), # starts closed
            (26,      5,     0.0,  0.00,  0.0,  18,     -8,   10,   -4), # FULL 170° wheel open!
            (32,      6,     3.2,  0.00,  5.8,  19,     -6,   -8,   -2), # rapid rattle/shake
            (38,      4,    -3.2,  0.00, -5.8,  17,     -9,   10,   -4),
            (45,      6,     3.5,  0.00,  6.2,  19,     -6,  -10,   -3),
            (52,      4,    -3.5,  0.00, -6.2,  17,     -9,   12,   -4),
            (60,      6,     3.4,  0.00,  6.0,  19,     -6,  -10,   -2),
            (68,      4,    -3.4,  0.00, -6.0,  17,     -8,    8,   -4),
            (76,      6,     3.5,  0.00,  6.2,  19,     -6,   -8,   -2),
            (84,      4,    -3.5,  0.00, -6.2,  17,     -9,   10,   -4),
            (92,      6,     3.2,  0.00,  5.6,  19,     -6,   -6,   -2),
            (100,     4,    -3.2,  0.00, -5.6,  17,     -8,    6,   -3),
            (108,     6,     2.8,  0.00,  5.0,  18,     -6,   -4,   -2),
            (118,     4,    -2.6,  0.00, -4.6,  16,     -7,    4,   -3),
            (136,   -50,     0.0,  0.55,  0.0,   8,     -3,    0,   -1),
            (150,   -96,     0.0,  0.96,  0.0,   2,      0,    0,    0), # ends closed
        ]
        for (f, tp, ty, fold, sh, wr, nbp, hdy, hdp) in frames:
            set_bone_world_rot(p["Tail_Base"], f, pitch_deg=tp, yaw_deg=ty)
            set_fan_fold(p, f, fold_amt=fold, shimmer=sh)
            set_bone_world_rot(p["Wing_L"], f, roll_deg=-wr)
            set_bone_world_rot(p["Wing_R"], f, roll_deg= wr)
            set_bone_world_rot(p["Neck_Base"], f, pitch_deg=nbp)
            set_bone_world_rot(p["Head"], f, yaw_deg=hdy, pitch_deg=hdp)

    # 2. `graze_closed` (120f / 4.0s) — Feathers stay 100% CLOSED while dipping beak cleanly
    #    to the ground (z <= 0.06 m) for 3 crisp pecking taps, then lifting upright!
    def build_graze_closed(ao, fe):
        p = ao.pose.bones
        frames = [
            # f,   bd_dz, bd_p, nb_p, nm_p, hd_p, hd_y, tail_p
            (1,     0.00,   0,    0,    0,    0,    0,   -96),
            (22,   -0.04,  17,   58,   26,  -24,    4,  -110), # bowing down
            (34,   -0.05,  20,   70,   31,  -30,    6,  -113), # PECK 1 flush at ground!
            (43,   -0.04,  17,   56,   24,  -23,    0,  -110), # quick lift
            (56,   -0.05,  20,   71,   32,  -31,   -6,  -113), # PECK 2 flush at ground!
            (66,   -0.04,  17,   56,   24,  -23,    0,  -110), # quick lift
            (78,   -0.05,  20,   70,   31,  -30,    5,  -113), # PECK 3 flush at ground!
            (94,   -0.02,  12,   38,   15,  -15,    2,  -106), # rising back up
            (120,   0.00,   0,    0,    0,    0,    0,   -96), # upright, still closed
        ]
        for (f, bdz, bdp, nbp, nmp, hdp, hdy, tp) in frames:
            set_bone_world_loc(p["Body"],      f, dz=bdz)
            set_bone_world_rot(p["Body"],      f, pitch_deg=bdp)
            set_bone_world_rot(p["Neck_Base"], f, pitch_deg=nbp)
            set_bone_world_rot(p["Neck_Mid"],  f, pitch_deg=nmp)
            set_bone_world_rot(p["Head"],      f, pitch_deg=hdp, yaw_deg=hdy)
            set_bone_world_rot(p["Tail_Base"], f, pitch_deg=tp)
            set_fan_fold(p, f, fold_amt=0.96, shimmer=0.0) # strictly CLOSED!

    # 3. `look_180` (90f / 3.0s) — Alert 180° avian left-to-right panoramic scan with folded trailing train
    def build_look_180(ao, fe):
        p = ao.pose.bones
        frames = [
            (1,     0,    0,    0,   0,  0),
            (28,   28,   30,   32,  -4,  4), # +90° LEFT
            (40,   24,   26,   28,  -2, -3),
            (62,  -28,  -30,  -32,  -4, -4), # -90° RIGHT (180° total!)
            (74,  -24,  -26,  -28,  -2,  3),
            (90,    0,    0,    0,   0,  0),
        ]
        for (f, nby, nmy, hdy, hdp, hdr) in frames:
            set_bone_world_rot(p["Tail_Base"], f, pitch_deg=-96.0) # sleek trailing train behind rump
            set_fan_fold(p, f, fold_amt=0.96, shimmer=0.0)
            set_bone_world_rot(p["Neck_Base"], f, yaw_deg=nby)
            set_bone_world_rot(p["Neck_Mid"],  f, yaw_deg=nmy)
            set_bone_world_rot(p["Head"],      f, yaw_deg=hdy, pitch_deg=hdp, roll_deg=hdr)

    # 4. `walk` (36f / 1.2s) — Crisp bipedal peacock strut with ALWAYS >= 12° knee bend, 42° lift & foot flex!
    def build_walk(ao, fe):
        p = ao.pose.bones
        steps = 12
        for i in range(steps + 1):
            f = 1 + int(round((i / steps) * (fe - 1)))
            ph = (i / steps) * math.tau
            l_lift = max(0.0, math.sin(ph))
            r_lift = max(0.0, math.sin(ph + math.pi))
            ls = math.cos(ph) * 24.0
            ll = -(13.0 + l_lift * 29.0)     # ALWAYS >= 13° bent, folds to -42° mid-swing!
            lf = -18.0 * l_lift + 8.0 * max(0.0, -math.cos(ph))
            rs = math.cos(ph + math.pi) * 24.0
            rl = -(13.0 + r_lift * 29.0)
            rf = -18.0 * r_lift + 8.0 * max(0.0, -math.cos(ph + math.pi))

            set_bone_leg_rot(p["LegL_Upper"], f, swing_deg=ls)
            set_bone_leg_rot(p["LegL_Lower"], f, swing_deg=ll)
            set_bone_leg_rot(p["LegL_Foot"],  f, swing_deg=lf)
            set_bone_leg_rot(p["LegR_Upper"], f, swing_deg=rs)
            set_bone_leg_rot(p["LegR_Lower"], f, swing_deg=rl)
            set_bone_leg_rot(p["LegR_Foot"],  f, swing_deg=rf)

            bob = -0.012 + abs(math.sin(ph)) * 0.025
            set_bone_world_loc(p["Body"],      f, dz=bob)
            set_bone_world_rot(p["Neck_Base"], f, pitch_deg=math.sin(ph * 2.0) * 8.0) # classic bird walk head-bob
            set_bone_world_rot(p["Neck_Mid"],  f, pitch_deg=-math.sin(ph * 2.0) * 5.0)
            set_bone_world_rot(p["Tail_Base"], f, pitch_deg=-96.0, yaw_deg=math.sin(ph) * 5.0)
            set_fan_fold(p, f, fold_amt=0.96, shimmer=math.sin(ph) * 1.2)

    # 5. `idle` (90f / 3.0s) — Calm breathing, strictly closed trailing train gentle sway
    def build_idle(ao, fe):
        p = ao.pose.bones
        steps = 9
        for i in range(steps + 1):
            f = 1 + int(round((i / steps) * (fe - 1)))
            ph = (i / steps) * math.tau
            set_bone_world_loc(p["Body"],      f, dz=math.sin(ph * 2.0) * 0.010)
            set_bone_world_rot(p["Neck_Base"], f, pitch_deg=math.sin(ph) * 3.5, yaw_deg=math.sin(ph) * 8.0)
            set_bone_world_rot(p["Head"],      f, yaw_deg=math.sin(ph + 0.7) * 14.0, pitch_deg=math.cos(ph) * 3.0)
            set_bone_world_rot(p["Tail_Base"], f, pitch_deg=-96.0 + math.sin(ph * 2.0) * 2.5, yaw_deg=math.sin(ph) * 4.0)
            set_fan_fold(p, f, fold_amt=0.96, shimmer=math.sin(ph * 2.0) * 1.0)

    make_pose_action(arm_obj, "fan_display", 150, build_display)
    make_pose_action(arm_obj, "graze_closed", 120, build_graze_closed)
    make_pose_action(arm_obj, "look_180", 90, build_look_180)
    make_pose_action(arm_obj, "walk", 36, build_walk)
    make_pose_action(arm_obj, "idle", 90, build_idle)


def verify_evaluated_poses(obj, arm_obj):
    depsgraph = bpy.context.evaluated_depsgraph_get()
    fan_mi = [i for i, m in enumerate(obj.data.materials) if m and m.name == "Peacock_Fan"][0]
    beak_mi = [i for i, m in enumerate(obj.data.materials) if m and m.name == "Peacock_Beak"][0]

    def sample(act_name, frame):
        arm_obj.animation_data.action = bpy.data.actions[act_name]
        scene.frame_set(frame)
        depsgraph.update()
        eo = obj.evaluated_get(depsgraph)
        me = eo.to_mesh()
        f_xs, f_zs, b_xs, b_zs = [], [], [], []
        all_zs = []
        for poly in me.polygons:
            for vi in poly.vertices:
                p = eo.matrix_world @ me.vertices[vi].co
                all_zs.append(p.z)
                if poly.material_index == fan_mi:
                    f_xs.append(p.x); f_zs.append(p.z)
                elif poly.material_index == beak_mi:
                    b_xs.append(p.x); b_zs.append(p.z)
        eo.to_mesh_clear()
        return {
            "min_z": min(all_zs),
            "fan_w": max(f_xs) - min(f_xs),
            "fan_min_z": min(f_zs),
            "fan_max_z": max(f_zs),
            "beak_x": sum(b_xs) / len(b_xs),
            "beak_min_z": min(b_zs),
        }

    d_open = sample("fan_display", 68)
    g_peck = sample("graze_closed", 34)
    w_fold = sample("walk", 1)
    l_left = sample("look_180", 28)
    l_right = sample("look_180", 62)

    arm_obj.animation_data.action = None
    scene.frame_set(1)
    depsgraph.update()

    print("=== PEACOCK EVALUATED POSE CHECK ===")
    print(f"Display (f68)  : fan_w={d_open['fan_w']:.3f} m | fan_z={d_open['fan_min_z']:.3f}..{d_open['fan_max_z']:.3f} m | min_z={d_open['min_z']:.3f}")
    print(f"Graze cl (f34) : fan_w={g_peck['fan_w']:.3f} m | beak_min_z={g_peck['beak_min_z']:.3f} m | fan_min_z={g_peck['fan_min_z']:.3f} m")
    print(f"Walk train (f1): fan_w={w_fold['fan_w']:.3f} m | fan_z={w_fold['fan_min_z']:.3f}..{w_fold['fan_max_z']:.3f} m | min_z={w_fold['min_z']:.3f}")
    print(f"Look180 L (f28): beak_x={l_left['beak_x']:.3f} m | R (f62): beak_x={l_right['beak_x']:.3f} m")


def export_glb(out_path):
    supported = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
    desired = {
        "filepath": out_path,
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


def main():
    mats = make_materials()
    obj = build_peacock_mesh(mats)
    arm_obj = build_armature_and_bind(obj)
    author_animations(arm_obj)
    verify_evaluated_poses(obj, arm_obj)

    me = obj.data
    me.calc_loop_triangles()
    export_glb(OUT_GLB)
    print("=== PEACOCK GLB FORGE COMPLETE ===")
    print(f"Output path     : {OUT_GLB}")
    print(f"File size       : {os.path.getsize(OUT_GLB) / 1024.0:.1f} KB")
    print(f"Triangles       : {len(me.loop_triangles)}")
    print(f"Animation clips : {[a.name for a in bpy.data.actions]}")
    print(f"Unweighted verts: {sum(1 for v in me.vertices if len(v.groups) == 0)}")


if __name__ == "__main__":
    main()
