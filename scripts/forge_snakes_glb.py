r"""
Paramdham 3D Atlas — Headless Blender Photo-Skinned Snakes & Nagas .glb Forge
Generates 3 SEPARATE, rigged, animated .glb assets sharing real photographic Takshaka skin:
  1. models/naga_standing.glb   — Single coiled standing King Cobra (full spread hood + emerald jewel, 1-axis L/R sway)
  2. models/naga_slither.glb    — Separate ground-crawling/slithering snake (12-bone spine traveling S-wave)
  3. models/naga_multihead.glb  — 5-headed Sovereign Naga (shared coil, 5 fanned spread hoods + jewels, 1-axis L/R sway)

Photo texture sources (zero background bleed):
  - fauna-flora/naga_scales_takshaka.jpg (512x512 dorsal olive-emerald & gold diamond scales)
  - fauna-flora/naga_throat_takshaka.jpg (256x512 ribbed cream-gold ventral throat plates)

Run headless:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python scripts/forge_snakes_glb.py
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
SCALES_PATH = os.path.join(REPO_ROOT, "fauna-flora", "naga_scales_takshaka.jpg")
THROAT_PATH = os.path.join(REPO_ROOT, "fauna-flora", "naga_throat_takshaka.jpg")
os.makedirs(MODELS_DIR, exist_ok=True)


# ---------------------------------------------------------------------------
# Shared Texture, PBR, BMesh & Bone Helpers
# ---------------------------------------------------------------------------
def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.fps = 30
    sc.frame_start = 1
    sc.frame_end = 120
    return sc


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


def resize_clamp(patch, out_h, out_w):
    ph, pw = patch.shape[0], patch.shape[1]
    iy = np.linspace(0, ph - 1, out_h).astype(np.int32)
    ix = np.linspace(0, pw - 1, out_w).astype(np.int32)
    return patch[iy[:, None], ix[None, :], :]


def height_to_tangent_normal(height, strength=1.25):
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * strength
    nx = -dx
    ny = -dy
    nz = np.ones_like(height)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    return np.stack([(nx / nlen) * 0.5 + 0.5, (ny / nlen) * 0.5 + 0.5, (nz / nlen) * 0.5 + 0.5], axis=-1).astype(np.float32)


def make_packed_image(name, arr, is_srgb=True):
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


def make_naga_materials():
    # A. Dorsal & coil emerald-olive + gold diamond scales (avoid dark seam between coils!)
    raw_s = load_img_rgb(SCALES_PATH)
    sh, sw = raw_s.shape[0], raw_s.shape[1]
    crop_s = raw_s[int(sh * 0.08):int(sh * 0.42), int(sw * 0.04):int(sw * 0.96), :].copy()
    scales_col = np.clip(mirror_tile_resize(crop_s, 512, 512) * 1.18, 0.0, 1.0)
    s_lum = (0.299 * scales_col[:, :, 0] + 0.587 * scales_col[:, :, 1] + 0.114 * scales_col[:, :, 2]).astype(np.float32)
    s_rgh = np.clip(0.54 - s_lum * 0.24, 0.30, 0.58)
    s_nrm = height_to_tangent_normal(s_lum, strength=1.45)

    # B. Ribbed cream-gold ventral throat & inner hood face (+ subtle dark flanking cobra ocelli)
    raw_t = load_img_rgb(THROAT_PATH)
    th, tw = raw_t.shape[0], raw_t.shape[1]
    crop_t = raw_t[int(th * 0.08):int(th * 0.92), int(tw * 0.18):int(tw * 0.84), :].copy()
    throat_col = np.clip(resize_clamp(crop_t, 512, 512) * 1.08, 0.0, 1.0)
    # Blend dark emerald-brown outer hood flanks with subtle dark cobra throat spots
    v = np.linspace(0.0, 1.0, 512, dtype=np.float32)[:, None]
    u = np.linspace(0.0, 1.0, 512, dtype=np.float32)[None, :]
    edge_dist = np.abs(u - 0.5) * 2.0  # 0 center -> 1 rim
    flank_m = np.clip((edge_dist - 0.52) / 0.42, 0.0, 1.0)
    flank_tint = np.array([0.16, 0.24, 0.12], dtype=np.float32)
    # Soft flanking dark cobra markings matching naga_takshaka.jpg
    spot_l = np.exp(-(((u - 0.23) / 0.09) ** 2 + ((v - 0.68) / 0.11) ** 2))
    spot_r = np.exp(-(((u - 0.77) / 0.09) ** 2 + ((v - 0.68) / 0.11) ** 2))
    spots = np.clip(spot_l + spot_r, 0.0, 1.0) * 0.72
    throat_col = throat_col * (1.0 - flank_m[:, :, None] * 0.55) + flank_tint[None, None, :] * (flank_m[:, :, None] * 0.55)
    throat_col = throat_col * (1.0 - spots[:, :, None]) + np.array([0.04, 0.05, 0.03], dtype=np.float32)[None, None, :] * spots[:, :, None]
    t_lum = (0.299 * throat_col[:, :, 0] + 0.587 * throat_col[:, :, 1] + 0.114 * throat_col[:, :, 2]).astype(np.float32)
    t_rgh = np.clip(0.58 - t_lum * 0.18, 0.36, 0.62)
    t_nrm = height_to_tangent_normal(t_lum, strength=1.20)

    def pbr_mat(name, alb, rgh, nrm, spec=0.42, metallic=0.05):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        bsdf = nt.nodes.get("Principled BSDF")
        tc = nt.nodes.new("ShaderNodeTexCoord")

        ta = nt.nodes.new("ShaderNodeTexImage")
        ta.image = alb
        nt.links.new(tc.outputs["UV"], ta.inputs["Vector"])
        nt.links.new(ta.outputs["Color"], bsdf.inputs["Base Color"])

        tr = nt.nodes.new("ShaderNodeTexImage")
        tr.image = rgh
        nt.links.new(tc.outputs["UV"], tr.inputs["Vector"])
        nt.links.new(tr.outputs["Color"], bsdf.inputs["Roughness"])

        tn = nt.nodes.new("ShaderNodeTexImage")
        tn.image = nrm
        nm = nt.nodes.new("ShaderNodeNormalMap")
        nm.inputs["Strength"].default_value = 0.78
        nt.links.new(tc.outputs["UV"], tn.inputs["Vector"])
        nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])

        bsdf.inputs["Metallic"].default_value = metallic
        if "Specular IOR Level" in bsdf.inputs:
            bsdf.inputs["Specular IOR Level"].default_value = spec
        m.use_backface_culling = False
        return m

    def simple_mat(name, rgba, rough, metallic=0.0, emit=None, emit_str=0.0):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        b = m.node_tree.nodes.get("Principled BSDF")
        b.inputs["Base Color"].default_value = rgba
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metallic
        if emit is not None and "Emission Color" in b.inputs:
            b.inputs["Emission Color"].default_value = emit
            b.inputs["Emission Strength"].default_value = emit_str
        return m

    return {
        "scales": pbr_mat(
            "Naga_Scales",
            make_packed_image("Naga_Scales_Albedo", scales_col, True),
            make_packed_image("Naga_Scales_Rough", s_rgh, False),
            make_packed_image("Naga_Scales_Normal", s_nrm, False),
            spec=0.45,
            metallic=0.10,
        ),
        "throat": pbr_mat(
            "Naga_Throat",
            make_packed_image("Naga_Throat_Albedo", throat_col, True),
            make_packed_image("Naga_Throat_Rough", t_rgh, False),
            make_packed_image("Naga_Throat_Normal", t_nrm, False),
            spec=0.32,
            metallic=0.02,
        ),
        "jewel": simple_mat(
            "Naga_Jewel",
            (0.03, 0.85, 0.36, 1.0),
            rough=0.08,
            metallic=0.18,
            emit=(0.06, 0.95, 0.42, 1.0),
            emit_str=0.95,
        ),
        "gold_rim": simple_mat("Naga_Jewel_Gold", (0.88, 0.68, 0.24, 1.0), rough=0.25, metallic=0.82),
        "eye": simple_mat("Naga_Eye", (0.86, 0.56, 0.14, 1.0), rough=0.06, metallic=0.10, emit=(0.82, 0.48, 0.08, 1.0), emit_str=0.25),
        "pupil": simple_mat("Naga_Pupil", (0.02, 0.02, 0.02, 1.0), rough=0.04),
        "tongue": simple_mat("Naga_Tongue", (0.68, 0.06, 0.08, 1.0), rough=0.35),
    }


def add_uv_sphere(bm, uv_layer, center, radii, segs=10, rings=7, mat_idx=0, dl=None, vgroup_idx=None):
    mat = Matrix.Translation(Vector(center)) @ Matrix.Diagonal((radii[0], radii[1], radii[2], 1.0))
    ret = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0, matrix=mat)
    verts = ret["verts"]
    vs = set(verts)
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = mat_idx
            f.smooth = True
            for lp in f.loops:
                lp[uv_layer].uv = (0.5, 0.5)
    if dl is not None and vgroup_idx is not None:
        for v in verts:
            v[dl][vgroup_idx] = 1.0


def add_faceted_jewel(bm, uv_layer, center, rx, ry, rz, mat_jewel, mat_gold, dl, vgroup_idx):
    """Faceted emerald Nagamani jewel nested inside a subtle golden bezel on the cobra crown."""
    bezel = Matrix.Translation(Vector(center) + Vector((0, 0, -rz * 0.25))) @ Matrix.Diagonal((rx * 1.18, ry * 1.18, rz * 0.52, 1.0))
    ret_b = bmesh.ops.create_uvsphere(bm, u_segments=10, v_segments=5, radius=1.0, matrix=bezel)
    vb = set(ret_b["verts"])
    for f in bm.faces:
        if all(v in vb for v in f.verts):
            f.material_index = mat_gold
            f.smooth = False
            for lp in f.loops:
                lp[uv_layer].uv = (0.5, 0.5)
    for v in ret_b["verts"]:
        v[dl][vgroup_idx] = 1.0

    gem = Matrix.Translation(Vector(center) + Vector((0, 0, rz * 0.12))) @ Matrix.Diagonal((rx, ry, rz, 1.0))
    ret_g = bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=4, radius=1.0, matrix=gem)
    vg = set(ret_g["verts"])
    for f in bm.faces:
        if all(v in vg for v in f.verts):
            f.material_index = mat_jewel
            f.smooth = False  # crisp faceted emerald sparkle
            for lp in f.loops:
                lp[uv_layer].uv = (0.5, 0.5)
    for v in ret_g["verts"]:
        v[dl][vgroup_idx] = 1.0


def add_coiled_base(bm, uv_layer, dl, vgroup_idx, mat_scales, scale=1.0, turns=2.35):
    """
    2.35 thick plump overlapping coils resting flush on Z = 0.0 with a smooth rounded tail tip.
    """
    n_pts = 88
    segs = 14
    rings = []
    ring_s = []
    for i in range(n_pts):
        t = i / (n_pts - 1)  # 0 = inner rising root -> 1 = outer rounded tail tip
        ang = t * turns * math.tau + math.pi * 0.25
        # Inner radius tightly hugs rising neck root; outer coil sweeps wider and rests flat on ground
        r_maj = (0.14 + t * 0.34) * scale
        tube_r = (0.095 - 0.068 * (t ** 1.65)) * scale
        # Double-tier stack: inner turn slightly elevated above outer ground coil
        z_tier = (1.0 - t) ** 1.6 * 0.105 * scale
        cx = math.cos(ang) * r_maj
        cy = math.sin(ang) * r_maj
        cz = max(tube_r * 0.90, tube_r * 0.92 + z_tier)

        # Tangent approximation
        if i == 0:
            t_next = 1.0 / (n_pts - 1)
            an = t_next * turns * math.tau + math.pi * 0.25
            rn = (0.14 + t_next * 0.34) * scale
            zn = tube_r * 0.92 + (1.0 - t_next) ** 1.6 * 0.105 * scale
            tan = (Vector((math.cos(an) * rn, math.sin(an) * rn, zn)) - Vector((cx, cy, cz))).normalized()
        else:
            tp = (i - 1) / (n_pts - 1)
            ap = tp * turns * math.tau + math.pi * 0.25
            rp = (0.14 + tp * 0.34) * scale
            trp = (0.095 - 0.068 * (tp ** 1.65)) * scale
            zp = max(trp * 0.90, trp * 0.92 + (1.0 - tp) ** 1.6 * 0.105 * scale)
            tan = (Vector((cx, cy, cz)) - Vector((math.cos(ap) * rp, math.sin(ap) * rp, zp))).normalized()

        world_up = Vector((0, 0, 1))
        right = tan.cross(world_up).normalized()
        up = right.cross(tan).normalized()
        ring = []
        for j in range(segs):
            a = (j / segs) * math.tau
            # Slight plump flatten along bottom contact so coils sit realistically heavy on ground
            rx_val = tube_r * 1.08
            rz_val = tube_r * 0.88
            vp = Vector((cx, cy, cz)) + right * (math.cos(a) * rx_val) + up * (math.sin(a) * rz_val)
            vp.z = max(0.0, vp.z)
            v = bm.verts.new(vp)
            v[dl][vgroup_idx] = 1.0
            ring.append(v)
        rings.append(ring)
        ring_s.append(t)

    for i in range(n_pts - 1):
        r0, r1 = rings[i], rings[i + 1]
        v0, v1 = ring_s[i] * 8.0, ring_s[i + 1] * 8.0
        for j in range(segs):
            jn = (j + 1) % segs
            f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
            f.material_index = mat_scales
            f.smooth = True
            u0 = (j / segs) * 2.0
            u1 = ((j + 1) / segs) * 2.0
            # Swap UV so diamond scale bands wrap cleanly ACROSS the coils (perpendicular to spine!)
            for lp, uv in zip(f.loops, ((v0, u0), (v0, u1), (v1, u1), (v1, u0))):
                lp[uv_layer].uv = uv

    # Rounded natural tail cap (no spike!)
    tip_ring = rings[-1]
    tip_c = sum((v.co for v in tip_ring), Vector()) / len(tip_ring)
    vt = bm.verts.new(tip_c + Vector((0, 0, 0.005)))
    vt[dl][vgroup_idx] = 1.0
    for j in range(segs):
        jn = (j + 1) % segs
        f = bm.faces.new((tip_ring[j], tip_ring[jn], vt))
        f.material_index = mat_scales
        f.smooth = True
        for lp in f.loops:
            lp[uv_layer].uv = (0.5, 0.5)


def add_sculpted_cobra_neck_and_hood(
    bm, uv_layer, dl, bone_vgs, mat_scales, mat_throat, mat_jewel, mat_gold, mat_eye, mat_pupil, mat_tongue,
    root_pos, fan_yaw_deg=0.0, height=1.22, hood_width=0.205, neck_radius=0.072, tilt_x=0.0
):
    """
    Single continuous lofted mesh for muscular rising neck + flared forward-cupped ribbed
    cobra hood + viper head + eyes + forked tongue + glowing emerald Nagamani jewel.
    NO lollipop sticks! Hood widens smoothly out of the muscular neck.
    """
    yaw_rad = math.radians(fan_yaw_deg)
    rot_z = Matrix.Rotation(yaw_rad, 3, 'Z')
    rx_rot = Matrix.Rotation(math.radians(tilt_x), 3, 'Y')  # lean laterally outward for fanned multihead
    xform = rot_z @ rx_rot

    segs = 20
    n_st = 22
    rings = []
    ring_meta = []

    def hood_flare(s):
        # Smooth organic teardrop cobra hood width (peaking ~s=0.68)
        if s < 0.24 or s > 0.90:
            return 0.0
        u = (s - 0.24) / (0.90 - 0.24)
        return math.sin(u * math.pi) ** 1.15

    # Spine stations in local cobra frame (0,0,0 -> rising +Z, slight majestic S-curve in Y, head fwd +Y)
    spine_pts = []
    for i in range(n_st):
        s = i / (n_st - 1)
        if s <= 0.80:
            sn = s / 0.80
            z = sn * height
            # Classic King Cobra S-curve: sweeps gently back (-Y) mid-neck, arches forward (+Y) at hood top!
            y = -0.10 * math.sin(sn * math.pi) + 0.14 * (sn ** 2.2)
            x = 0.0
            flare = hood_flare(s)
            rx = neck_radius * (1.0 - 0.10 * sn) + flare * (hood_width - neck_radius * 0.85)
            ry = neck_radius * (0.95 - 0.34 * flare)
            cup = 0.048 * flare  # concave forward cup around cream throat
        else:
            # Broader, flatter, shorter sculpted King Cobra head (no long pointy snout!)
            sh = (s - 0.80) / 0.20
            z = height + 0.022 * math.sin(sh * math.pi) - 0.036 * (sh ** 1.5)
            y = 0.13 + sh * 0.145
            x = 0.0
            rx = neck_radius * (1.28 - 0.48 * (sh ** 1.7))
            ry = neck_radius * (0.86 - 0.34 * (sh ** 1.7))
            cup = 0.0
        p_world = Vector(root_pos) + (xform @ Vector((x, y, z)))
        spine_pts.append((p_world, rx, ry, cup, s))

    def bone_weights(s):
        # bone_vgs = [Neck_1, Neck_2, Neck_3, Neck_4, Head]
        if s < 0.22:
            return {bone_vgs[0]: 1.0}
        elif s < 0.42:
            a = (s - 0.22) / 0.20
            return {bone_vgs[0]: 1.0 - a, bone_vgs[1]: a}
        elif s < 0.62:
            a = (s - 0.42) / 0.20
            return {bone_vgs[1]: 1.0 - a, bone_vgs[2]: a}
        elif s < 0.80:
            a = (s - 0.62) / 0.18
            return {bone_vgs[2]: 1.0 - a, bone_vgs[3]: a}
        elif s < 0.87:
            a = (s - 0.80) / 0.07
            return {bone_vgs[3]: 1.0 - a, bone_vgs[4]: a}
        return {bone_vgs[4]: 1.0}

    for i, (pw, rx, ry, cup, s) in enumerate(spine_pts):
        if i == 0:
            tan = (spine_pts[1][0] - pw).normalized()
        elif i == n_st - 1:
            tan = (pw - spine_pts[n_st - 2][0]).normalized()
        else:
            tan = (spine_pts[i + 1][0] - spine_pts[i - 1][0]).normalized()

        # Frame aligned to cobra's local forward (+Y rotated by xform)
        local_fwd = (xform @ Vector((0, 1, 0))).normalized()
        right = local_fwd.cross(tan).normalized()
        if right.length < 1e-4:
            right = (xform @ Vector((1, 0, 0))).normalized()
        fwd = tan.cross(right).normalized()
        # Ensure fwd points generally along local_fwd
        if fwd.dot(local_fwd) < 0:
            fwd = -fwd
            right = -right

        ring = []
        w_map = bone_weights(s)
        for j in range(segs):
            ang = (j / segs) * math.tau
            ca = math.cos(ang)  # +1 = right (+X), -1 = left (-X)
            sa = math.sin(ang)  # +1 = front (+Y throat!), -1 = back (-Y scales!)
            # Concave forward cup: outer hood edges curve forward around throat
            cup_offset = cup * (ca * ca) if sa >= -0.2 else cup * 0.25 * (ca * ca)
            # Slightly flatter ventral throat plate for realistic ribbed cobra silhouette
            ry_eff = ry * (0.76 if sa > 0.0 else 1.08)
            vp = pw + right * (ca * rx) + fwd * (sa * ry_eff + cup_offset)
            v = bm.verts.new(vp)
            for gi, wv in w_map.items():
                if wv > 1e-4:
                    v[dl][gi] = wv
            ring.append(v)
        rings.append(ring)
        ring_meta.append((s, fwd, right))

    for i in range(n_st - 1):
        r0, r1 = rings[i], rings[i + 1]
        s_mid = 0.5 * (ring_meta[i][0] + ring_meta[i + 1][0])
        v0 = ring_meta[i][0] * 3.0
        v1 = ring_meta[i + 1][0] * 3.0
        for j in range(segs):
            jn = (j + 1) % segs
            ang_mid = ((j + 0.5) / segs) * math.tau
            sa_mid = math.sin(ang_mid)
            ca_mid = math.cos(ang_mid)
            # Front throat/inner hood faces get ribbed cream ventral plates!
            is_throat = (s_mid >= 0.08 and s_mid <= 0.81 and sa_mid > 0.14)
            f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
            f.material_index = mat_throat if is_throat else mat_scales
            f.smooth = True
            if is_throat:
                u0 = 0.5 + 0.48 * math.cos((j / segs) * math.tau)
                u1 = 0.5 + 0.48 * math.cos((jn / segs) * math.tau)
                vt0 = max(0.02, min(0.98, (ring_meta[i][0] - 0.08) / 0.74))
                vt1 = max(0.02, min(0.98, (ring_meta[i + 1][0] - 0.08) / 0.74))
                for lp, uv in zip(f.loops, ((u0, vt0), (u1, vt0), (u1, vt1), (u0, vt1))):
                    lp[uv_layer].uv = uv
            else:
                us0 = (j / segs) * 2.0
                us1 = ((j + 1) / segs) * 2.0
                for lp, uv in zip(f.loops, ((us0, v0), (us1, v0), (us1, v1), (us0, v1))):
                    lp[uv_layer].uv = uv

    # Rounded snout cap
    snout_ring = rings[-1]
    snout_c = sum((v.co for v in snout_ring), Vector()) / len(snout_ring)
    fwd_tip = (xform @ Vector((0, 0.022, -0.006)))
    vs = bm.verts.new(snout_c + fwd_tip)
    vs[dl][bone_vgs[4]] = 1.0
    for j in range(segs):
        jn = (j + 1) % segs
        f = bm.faces.new((snout_ring[j], snout_ring[jn], vs))
        f.material_index = mat_scales
        f.smooth = True
        for lp in f.loops:
            lp[uv_layer].uv = (0.5, 0.5)

    # Head center reference in local frame
    head_vg = bone_vgs[4]
    def wpos(lx, ly, lz):
        return Vector(root_pos) + (xform @ Vector((lx, ly, lz)))

    # Glowing amber cobra eyes nestled neatly into the wide cobra brow + vertical black pupils
    for side in (-1.0, 1.0):
        ep = wpos(side * neck_radius * 0.84, 0.205, height + 0.012)
        add_uv_sphere(bm, uv_layer, ep, (0.017, 0.018, 0.016), segs=10, rings=7,
                      mat_idx=mat_eye, dl=dl, vgroup_idx=head_vg)
        pp = wpos(side * neck_radius * 0.94, 0.216, height + 0.012)
        add_uv_sphere(bm, uv_layer, pp, (0.006, 0.008, 0.012), segs=7, rings=5,
                      mat_idx=mat_pupil, dl=dl, vgroup_idx=head_vg)

    # Faceted glowing emerald Nagamani crown jewel nestled flush onto forehead!
    jp = wpos(0.0, 0.195, height + 0.052)
    add_faceted_jewel(bm, uv_layer, jp, rx=0.029, ry=0.033, rz=0.018,
                      mat_jewel=mat_jewel, mat_gold=mat_gold, dl=dl, vgroup_idx=head_vg)

    # Delicate crimson forked tongue peeking forward from snout tip
    t_base = wpos(0.0, 0.282, height - 0.024)
    for fork_side in (-1.0, 1.0):
        f_end = wpos(fork_side * 0.014, 0.355, height - 0.030)
        t_dir = (f_end - t_base).normalized()
        t_side = t_dir.cross(Vector((0, 0, 1))).normalized() * 0.0035
        v0 = bm.verts.new(t_base - t_side)
        v1 = bm.verts.new(t_base + t_side)
        v2 = bm.verts.new(f_end)
        for v in (v0, v1, v2):
            v[dl][head_vg] = 1.0
        f = bm.faces.new((v0, v1, v2))
        f.material_index = mat_tongue
        for lp in f.loops:
            lp[uv_layer].uv = (0.5, 0.5)

    # Return bone pivot coordinates in world space for the armature builder
    pivots = [
        wpos(0.0, 0.0, 0.04),
        wpos(0.0, -0.05, height * 0.28),
        wpos(0.0, -0.09, height * 0.55),
        wpos(0.0,  0.04, height * 0.78),
        wpos(0.0,  0.14, height * 0.99),
        wpos(0.0,  0.34, height * 0.96),
    ]
    return pivots


def set_bone_world_rot(pb, frame, pitch_deg=0.0, yaw_deg=0.0, roll_deg=0.0):
    r_world = Euler((math.radians(-pitch_deg), math.radians(roll_deg), math.radians(yaw_deg)), 'ZXY').to_matrix()
    m_rest = pb.bone.matrix_local.to_3x3()
    pb.rotation_euler = (m_rest.transposed() @ r_world @ m_rest).to_euler('XYZ')
    pb.keyframe_insert(data_path="rotation_euler", frame=frame)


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


def finalize_and_export(obj, arm_obj, out_path, label):
    # Ensure ground flush
    me = obj.data
    me.calc_loop_triangles()
    unweighted = sum(1 for v in me.vertices if len(v.groups) == 0)
    min_z = min(v.co.z for v in me.vertices)
    max_z = max(v.co.z for v in me.vertices)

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
    print(f"=== {label} COMPLETE ===")
    print(f"Path: {out_path} | Size: {os.path.getsize(out_path)/1024:.1f} KB | Tris: {len(me.loop_triangles)} | Z: {min_z:.3f}..{max_z:.3f} m | Unweighted: {unweighted} | Clips: {[a.name for a in bpy.data.actions]}")


def setup_mesh_and_mats(name, bone_names):
    mats = make_naga_materials()
    mat_order = ["scales", "throat", "jewel", "gold_rim", "eye", "pupil", "tongue"]
    mi = {k: i for i, k in enumerate(mat_order)}
    mesh = bpy.data.meshes.new(name + "_Mesh")
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    for k in mat_order:
        obj.data.materials.append(mats[k])
    vg_idx = {bn: obj.vertex_groups.new(name=bn).index for bn in bone_names}
    return obj, mesh, mi, vg_idx


# ---------------------------------------------------------------------------
# 2A. Standing Coiled King Cobra (`models/naga_standing.glb`)
# ---------------------------------------------------------------------------
def build_naga_standing():
    sc = reset_scene()
    bone_names = ["Root", "Coil", "Neck_1", "Neck_2", "Neck_3", "Neck_4", "Head"]
    obj, mesh, mi, vg = setup_mesh_and_mats("NagaStanding", bone_names)

    bm = bmesh.new()
    dl = bm.verts.layers.deform.verify()
    uv = bm.loops.layers.uv.verify()

    add_coiled_base(bm, uv, dl, vg["Coil"], mi["scales"], scale=1.08, turns=2.4)
    pivots = add_sculpted_cobra_neck_and_hood(
        bm, uv, dl,
        [vg["Neck_1"], vg["Neck_2"], vg["Neck_3"], vg["Neck_4"], vg["Head"]],
        mi["scales"], mi["throat"], mi["jewel"], mi["gold_rim"], mi["eye"], mi["pupil"], mi["tongue"],
        root_pos=(0.0, 0.0, 0.08),
        fan_yaw_deg=0.0,
        height=1.22,
        hood_width=0.225,
        neck_radius=0.076,
    )

    min_z = min(v.co.z for v in bm.verts)
    for v in bm.verts:
        v.co.z -= min_z
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.shade_smooth()

    arm_data = bpy.data.armatures.new("NagaStandingArmature_Data")
    arm_obj = bpy.data.objects.new("NagaStandingArmature", arm_data)
    sc.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    arm_obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_data.edit_bones

    def ab(name, h, t, p=None, c=False):
        b = eb.new(name)
        b.head = Vector(h) - Vector((0, 0, min_z))
        b.tail = Vector(t) - Vector((0, 0, min_z))
        b.use_connect = c
        if p:
            b.parent = eb[p]

    ab("Root", (0, 0, 0.0), (0, 0, 0.14))
    ab("Coil", (0, 0, 0.06), (0, 0, 0.22), "Root")
    ab("Neck_1", pivots[0], pivots[1], "Coil")
    ab("Neck_2", pivots[1], pivots[2], "Neck_1", True)
    ab("Neck_3", pivots[2], pivots[3], "Neck_2", True)
    ab("Neck_4", pivots[3], pivots[4], "Neck_3", True)
    ab("Head",   pivots[4], pivots[5], "Neck_4", True)
    bpy.ops.object.mode_set(mode='OBJECT')

    obj.parent = arm_obj
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm_obj
    mod.use_vertex_groups = True

    # STRICTLY 1-axis left-right lateral sway (`roll_deg` ONLY; zero pitch/yaw spin!)
    def build_sway_1axis(ao, fe):
        p = ao.pose.bones
        steps = 16
        for i in range(steps + 1):
            f = 1 + int(round((i / steps) * (fe - 1)))
            ph = (i / steps) * math.tau
            s0 = math.sin(ph)
            s1 = math.sin(ph - 0.35)
            s2 = math.sin(ph - 0.65)
            set_bone_world_rot(p["Neck_1"], f, roll_deg=s0 * 4.5)
            set_bone_world_rot(p["Neck_2"], f, roll_deg=s1 * 5.0)
            set_bone_world_rot(p["Neck_3"], f, roll_deg=s2 * 4.2)
            set_bone_world_rot(p["Neck_4"], f, roll_deg=-s1 * 3.5)
            set_bone_world_rot(p["Head"],   f, roll_deg=-s0 * 7.5)

    make_pose_action(arm_obj, "sway_1axis", 120, build_sway_1axis)
    # Also verify lateral sway via depsgraph
    dg = bpy.context.evaluated_depsgraph_get()
    arm_obj.animation_data.action = bpy.data.actions["sway_1axis"]
    xs = []
    for fr in (30, 90):
        sc.frame_set(fr)
        dg.update()
        eo = obj.evaluated_get(dg)
        em = eo.to_mesh()
        top_x = [v.co.x for v in em.vertices if v.co.z > 1.15]
        xs.append(sum(top_x) / max(1, len(top_x)))
        eo.to_mesh_clear()
    arm_obj.animation_data.action = None
    sc.frame_set(1)
    print(f"NagaStanding 1-axis sway top_x: f30={xs[0]:+.3f} m, f90={xs[1]:+.3f} m")
    finalize_and_export(obj, arm_obj, os.path.join(MODELS_DIR, "naga_standing.glb"), "NAGA STANDING GLB")


# ---------------------------------------------------------------------------
# 2B. Separate Slithering / Crawling Snake (`models/naga_slither.glb`)
# ---------------------------------------------------------------------------
def build_naga_slither():
    sc = reset_scene()
    n_bones = 12
    bone_names = ["Root"] + [f"Spine_{i+1:02d}" for i in range(n_bones)]
    obj, mesh, mi, vg = setup_mesh_and_mats("NagaSlither", bone_names)

    bm = bmesh.new()
    dl = bm.verts.layers.deform.verify()
    uv = bm.loops.layers.uv.verify()

    length = 2.35
    y_head = 1.15
    n_st = 48
    segs = 14
    rings = []
    ring_s = []

    for i in range(n_st):
        s = i / (n_st - 1)  # 0 = head tip (+Y) -> 1 = tail tip (-Y)
        y = y_head - s * length
        # Sleek muscular cobra profile (broad rounded cobra head -> neck -> midbody -> natural tail taper)
        if s < 0.07:
            r = 0.034 + (s / 0.07) * 0.040
            rx, rz = r * 1.18, r * 0.68
            zc = rz * 0.90 + (0.07 - s) * 0.28
        elif s < 0.20:
            u = (s - 0.07) / 0.13
            rx = 0.072 + math.sin(u * math.pi) * 0.026  # sleek folded hood contour
            rz = 0.052 + u * 0.012
            zc = rz * 0.88
        else:
            u = (s - 0.20) / 0.80
            base_r = 0.070 * (1.0 - 0.82 * (u ** 1.55))
            rx, rz = base_r * 1.10, base_r * 0.85
            zc = rz * 0.86

        # Smooth Gaussian-like weight blend along 12-bone spine chain
        bf = s * (n_bones - 1)
        b0 = min(n_bones - 1, int(math.floor(bf)))
        b1 = min(n_bones - 1, b0 + 1)
        frac = bf - b0
        g0 = vg[f"Spine_{b0+1:02d}"]
        g1 = vg[f"Spine_{b1+1:02d}"]

        ring = []
        for j in range(segs):
            a = (j / segs) * math.tau
            vx = math.cos(a) * rx
            vz = max(0.0, zc + math.sin(a) * rz)
            v = bm.verts.new((vx, y, vz))
            v[dl][g0] = 1.0 - frac
            if b1 != b0 and frac > 1e-4:
                v[dl][g1] = frac
            ring.append(v)
        rings.append(ring)
        ring_s.append(s)

    for i in range(n_st - 1):
        r0, r1 = rings[i], rings[i + 1]
        v0, v1 = ring_s[i] * 7.0, ring_s[i + 1] * 7.0
        for j in range(segs):
            jn = (j + 1) % segs
            am = ((j + 0.5) / segs) * math.tau
            is_belly = (math.sin(am) < -0.35 and ring_s[i] < 0.90)
            f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
            f.material_index = mi["throat"] if is_belly else mi["scales"]
            f.smooth = True
            u0 = (j / segs) * 2.0
            u1 = ((j + 1) / segs) * 2.0
            for lp, uvc in zip(f.loops, ((v0, u0), (v0, u1), (v1, u1), (v1, u0))):
                lp[uv].uv = uvc

    # Cap snout & tail cleanly
    for ring_end, dy, gi in ((rings[0], 0.018, vg["Spine_01"]), (rings[-1], -0.018, vg[f"Spine_{n_bones:02d}"])):
        c = sum((v.co for v in ring_end), Vector()) / len(ring_end)
        vc = bm.verts.new(c + Vector((0, dy, 0.004)))
        vc[dl][gi] = 1.0
        for j in range(segs):
            jn = (j + 1) % segs
            verts = (ring_end[jn], ring_end[j], vc) if dy > 0 else (ring_end[j], ring_end[jn], vc)
            f = bm.faces.new(verts)
            f.material_index = mi["scales"]
            f.smooth = True
            for lp in f.loops:
                lp[uv].uv = (0.5, 0.5)

    # Eyes tucked cleanly into head sides + flush emerald crown jewel
    for side in (-1.0, 1.0):
        add_uv_sphere(bm, uv, (side * 0.052, y_head - 0.095, 0.084), (0.014, 0.015, 0.013),
                      segs=8, rings=6, mat_idx=mi["eye"], dl=dl, vgroup_idx=vg["Spine_01"])
    add_faceted_jewel(bm, uv, (0.0, y_head - 0.115, 0.095), rx=0.018, ry=0.022, rz=0.011,
                      mat_jewel=mi["jewel"], mat_gold=mi["gold_rim"], dl=dl, vgroup_idx=vg["Spine_01"])

    min_z = min(v.co.z for v in bm.verts)
    for v in bm.verts:
        v.co.z -= min_z
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.shade_smooth()

    arm_data = bpy.data.armatures.new("NagaSlitherArmature_Data")
    arm_obj = bpy.data.objects.new("NagaSlitherArmature", arm_data)
    sc.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    arm_obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_data.edit_bones

    root = eb.new("Root")
    root.head = Vector((0, 0, 0.0))
    root.tail = Vector((0, 0, 0.16))

    prev = None
    for i in range(n_bones):
        s0 = i / n_bones
        s1 = (i + 1) / n_bones
        b = eb.new(f"Spine_{i+1:02d}")
        b.head = Vector((0, y_head - s0 * length, 0.06))
        b.tail = Vector((0, y_head - s1 * length, 0.06))
        if prev is None:
            b.parent = root
        else:
            b.parent = prev
            b.use_connect = True
        prev = b
    bpy.ops.object.mode_set(mode='OBJECT')

    obj.parent = arm_obj
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm_obj
    mod.use_vertex_groups = True

    # Smooth traveling S-wave slither strictly in horizontal XY plane (zero bounce!)
    def build_slither(ao, fe):
        p = ao.pose.bones
        steps = 16
        for st in range(steps + 1):
            f = 1 + int(round((st / steps) * (fe - 1)))
            ph = (st / steps) * math.tau
            for i in range(n_bones):
                # Traveling wave grows naturally from head (calm) to tail (sweeping)
                amp = 6.0 + 18.0 * (i / (n_bones - 1))
                # Alternating differential yaw produces true continuous S-curves!
                yaw = math.sin(i * 0.72 - ph) * amp
                set_bone_world_rot(p[f"Spine_{i+1:02d}"], f, yaw_deg=yaw)

    make_pose_action(arm_obj, "slither", 60, build_slither)
    finalize_and_export(obj, arm_obj, os.path.join(MODELS_DIR, "naga_slither.glb"), "NAGA SLITHER GLB")


# ---------------------------------------------------------------------------
# 2C. 5-Headed Sovereign Naga (`models/naga_multihead.glb`)
# ---------------------------------------------------------------------------
def build_naga_multihead():
    sc = reset_scene()
    bone_names = ["Root", "Coil"]
    head_specs = [
        # (suffix, root_x, root_y, fan_yaw_deg, tilt_x, height, hood_w, phase_off)
        ("H1", -0.26, -0.06, -42.0, -24.0, 1.18, 0.160,  0.00),
        ("H2", -0.14,  0.01, -21.0, -12.0, 1.36, 0.172,  0.42),
        ("H3",  0.00,  0.05,   0.0,   0.0, 1.52, 0.188,  0.84),
        ("H4",  0.14,  0.01,  21.0,  12.0, 1.36, 0.172,  1.26),
        ("H5",  0.26, -0.06,  42.0,  24.0, 1.18, 0.160,  1.68),
    ]
    for sfx, *_ in head_specs:
        bone_names += [f"{sfx}_N1", f"{sfx}_N2", f"{sfx}_N3", f"{sfx}_N4", f"{sfx}_Head"]

    obj, mesh, mi, vg = setup_mesh_and_mats("NagaMultihead", bone_names)
    bm = bmesh.new()
    dl = bm.verts.layers.deform.verify()
    uv = bm.loops.layers.uv.verify()

    # Massive shared 2.4-turn coil base + central muscular trunk collar joining all 5 necks cleanly!
    add_coiled_base(bm, uv, dl, vg["Coil"], mi["scales"], scale=1.34, turns=2.45)
    add_uv_sphere(bm, uv, (0.0, -0.01, 0.21), (0.34, 0.22, 0.19), segs=16, rings=10,
                  mat_idx=mi["scales"], dl=dl, vgroup_idx=vg["Coil"])

    all_pivots = {}
    for (sfx, rx, ry, yaw_d, tilt_x, h, hw, _po) in head_specs:
        all_pivots[sfx] = add_sculpted_cobra_neck_and_hood(
            bm, uv, dl,
            [vg[f"{sfx}_N1"], vg[f"{sfx}_N2"], vg[f"{sfx}_N3"], vg[f"{sfx}_N4"], vg[f"{sfx}_Head"]],
            mi["scales"], mi["throat"], mi["jewel"], mi["gold_rim"], mi["eye"], mi["pupil"], mi["tongue"],
            root_pos=(rx, ry, 0.15),
            fan_yaw_deg=yaw_d,
            height=h,
            hood_width=hw,
            neck_radius=0.064,
            tilt_x=tilt_x,
        )

    min_z = min(v.co.z for v in bm.verts)
    for v in bm.verts:
        v.co.z -= min_z
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.shade_smooth()

    arm_data = bpy.data.armatures.new("NagaMultiheadArmature_Data")
    arm_obj = bpy.data.objects.new("NagaMultiheadArmature", arm_data)
    sc.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    arm_obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_data.edit_bones

    def ab(name, h, t, p=None, c=False):
        b = eb.new(name)
        b.head = Vector(h) - Vector((0, 0, min_z))
        b.tail = Vector(t) - Vector((0, 0, min_z))
        b.use_connect = c
        if p:
            b.parent = eb[p]

    ab("Root", (0, 0, 0.0), (0, 0, 0.16))
    ab("Coil", (0, 0, 0.06), (0, 0, 0.24), "Root")
    for (sfx, *_rest) in head_specs:
        pv = all_pivots[sfx]
        ab(f"{sfx}_N1",   pv[0], pv[1], "Coil")
        ab(f"{sfx}_N2",   pv[1], pv[2], f"{sfx}_N1", True)
        ab(f"{sfx}_N3",   pv[2], pv[3], f"{sfx}_N2", True)
        ab(f"{sfx}_N4",   pv[3], pv[4], f"{sfx}_N3", True)
        ab(f"{sfx}_Head", pv[4], pv[5], f"{sfx}_N4", True)
    bpy.ops.object.mode_set(mode='OBJECT')

    obj.parent = arm_obj
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm_obj
    mod.use_vertex_groups = True

    # STRICTLY 1-axis left-right sway across all 5 hoods (subtle phase stagger, zero collision!)
    def build_multi_sway(ao, fe):
        p = ao.pose.bones
        steps = 16
        for st in range(steps + 1):
            f = 1 + int(round((st / steps) * (fe - 1)))
            ph = (st / steps) * math.tau
            for (sfx, *_mid, po) in head_specs:
                s0 = math.sin(ph + po)
                s1 = math.sin(ph + po - 0.30)
                set_bone_world_rot(p[f"{sfx}_N1"],   f, roll_deg=s0 * 2.8)
                set_bone_world_rot(p[f"{sfx}_N2"],   f, roll_deg=s1 * 3.0)
                set_bone_world_rot(p[f"{sfx}_N3"],   f, roll_deg=s1 * 2.4)
                set_bone_world_rot(p[f"{sfx}_N4"],   f, roll_deg=-s0 * 2.0)
                set_bone_world_rot(p[f"{sfx}_Head"], f, roll_deg=-s0 * 4.5)

    make_pose_action(arm_obj, "sway_1axis", 120, build_multi_sway)
    finalize_and_export(obj, arm_obj, os.path.join(MODELS_DIR, "naga_multihead.glb"), "NAGA 5-HEADED GLB")


if __name__ == "__main__":
    build_naga_standing()
    build_naga_slither()
    build_naga_multihead()
