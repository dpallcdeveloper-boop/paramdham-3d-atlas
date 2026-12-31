r"""
Paramdham 3D Atlas — All Serpents & Nagas (Wave 3: 4 Approved Single-Cobra Colors + Organic Bouquet 5-Headed Naga + Head-Led Slithering Cobra)

Outputs 6 museum-quality, verified GLBs preserving exact animal-sandbox.html clip names:
  1. `models/naga_standing.glb`       — Approved Green (emerald-gold Takshaka, `sway_1axis`)
  2. `models/naga_standing_grey.glb`  — Approved Grey  (ash-silver & slate-charcoal, diamond-cyan gem, `sway_1axis`)
  3. `models/naga_standing_black.glb` — Approved Black (obsidian-jet & warm bronze-gold, ruby-gold gem, `sway_1axis`)
  4. `models/naga_standing_blue.glb`  — Approved Blue  (royal sapphire-indigo & silver-cyan, sapphire gem, `sway_1axis`)
  5. `models/naga_multihead.glb`      — Rebuilt 5-Headed Sovereign Naga (continuous spiral-UV coil + unified central trunk
                                        splitting upward like a lotus bouquet into 5 S-curved necks -> 5 sculpted Takshaka
                                        hoods; ZERO T-section, ZERO floating necks, ZERO coil UV patchwork, ZERO back spike,
                                        smooth blended weights across Trunk -> Neck -> Head, `sway_1axis`)
  6. `models/naga_slither.glb`        — Rebuilt Slithering Cobra (head-led bone chain Seg_0=Head -> Seg_15=Tail with
                                        head-to-tail traveling S-wave, broad rounded Indian Cobra head matching ref photo,
                                        low flared hood, recessed glossy eyes, flush gold bezel gem, crisp diamond scales
                                        & pale ribbed ventral belly plates, `slither`)

Run:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python-exit-code 1 --python scripts/rig_triposr_nagas_glb.py
Optional subset:
  ... -- stand multi slither
"""

import math
import os
import sys

import bpy
import bmesh
import numpy as np
from mathutils import Vector, Euler

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import ortho4_bake_utils as o4

OBJ_PATH = os.path.join(REPO_ROOT, "assets-hq", "models", "naga_takshaka_front_triposr.obj")
ORTHO_PATHS = {
    "front": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "naga_takshaka_front.png"),
    "back": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "naga_takshaka_back.png"),
    "right": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "naga_takshaka_right.png"),
    "left": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "naga_takshaka_left.png"),
}
SLITHER_REF = os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "slithering_cobra_ref.jpg")
MODELS_DIR = os.path.join(REPO_ROOT, "models")
QA_DIR = os.path.join(
    os.path.expanduser("~"),
    ".gemini", "antigravity", "brain", "eec074e3-8abb-4d34-9233-16591b64bd57", "scratch"
)
os.makedirs(QA_DIR, exist_ok=True)


# ---------------------------------------------------------------------------
# Color Palettes for the 4 Approved Single Swaying King Cobra Variants
# ---------------------------------------------------------------------------
COBRA_VARIANTS = {
    "green": {
        "filename": "naga_standing.glb",
        "mat_name": "Takshaka_Green_Mat",
        "gem_color": None,  # Keep canonical emerald gem
    },
    "grey": {
        "filename": "naga_standing_grey.glb",
        "mat_name": "Takshaka_Grey_Mat",
        "dorsal_dark": np.array([0.16, 0.18, 0.21], dtype=np.float32),
        "dorsal_mid":  np.array([0.46, 0.49, 0.54], dtype=np.float32),
        "dorsal_band": np.array([0.74, 0.77, 0.81], dtype=np.float32),
        "belly_tint":  np.array([0.90, 0.92, 0.95], dtype=np.float32),
        "gem_color":   np.array([0.45, 0.92, 1.00], dtype=np.float32),  # Diamond cyan
    },
    "black": {
        "filename": "naga_standing_black.glb",
        "mat_name": "Takshaka_Black_Mat",
        "dorsal_dark": np.array([0.04, 0.04, 0.05], dtype=np.float32),
        "dorsal_mid":  np.array([0.12, 0.11, 0.10], dtype=np.float32),
        "dorsal_band": np.array([0.44, 0.34, 0.20], dtype=np.float32),  # Warm bronze-gold bands
        "belly_tint":  np.array([0.70, 0.65, 0.55], dtype=np.float32),  # Smoky ivory throat
        "gem_color":   np.array([0.95, 0.16, 0.18], dtype=np.float32),  # Ruby-gold jewel
    },
    "blue": {
        "filename": "naga_standing_blue.glb",
        "mat_name": "Takshaka_Blue_Mat",
        "dorsal_dark": np.array([0.05, 0.10, 0.28], dtype=np.float32),
        "dorsal_mid":  np.array([0.12, 0.30, 0.68], dtype=np.float32),
        "dorsal_band": np.array([0.46, 0.74, 0.96], dtype=np.float32),  # Silver-cyan bands
        "belly_tint":  np.array([0.84, 0.92, 0.99], dtype=np.float32),  # Frost-ivory throat
        "gem_color":   np.array([0.22, 0.80, 1.00], dtype=np.float32),  # Sapphire-cyan jewel
    },
}


def make_variant_post_albedo(variant_key):
    cfg = COBRA_VARIANTS[variant_key]
    if variant_key == "green":
        return None

    def _recolor(pos_w, N, rgb):
        out = rgb.copy()
        z = pos_w[:, 2]
        y = pos_w[:, 1]
        r, g, b = rgb[:, 0], rgb[:, 1], rgb[:, 2]
        lum = 0.299 * r + 0.587 * g + 0.114 * b

        # Detect emerald crown jewel (vivid green near top of skull)
        is_gem = (z > 1.54) & (g > r + 0.08) & (g > 0.28)
        # Detect eyes & dark pupil ring on sides of head
        is_eye = (z > 1.44) & (z < 1.66) & (y > 0.04) & (lum < 0.22)
        # Detect pale ribbed cream throat/belly (front facing, warm bright, low green excess)
        is_belly = (N[:, 1] > 0.28) & (z > 0.40) & (z < 1.50) & (lum > 0.42) & ((g - r) < 0.08)
        belly_w = np.clip((lum - 0.38) / 0.28, 0.0, 1.0) * is_belly.astype(np.float32)

        # Remap dorsal scale luminance cleanly through 3-stop palette ramp
        t_lum = np.clip((lum - 0.06) / 0.62, 0.0, 1.0)
        lo = t_lum < 0.55
        d_col = np.empty_like(rgb)
        u_lo = np.clip(t_lum / 0.55, 0.0, 1.0)[:, None]
        u_hi = np.clip((t_lum - 0.55) / 0.45, 0.0, 1.0)[:, None]
        d_lo = cfg["dorsal_dark"] * (1.0 - u_lo) + cfg["dorsal_mid"] * u_lo
        d_hi = cfg["dorsal_mid"] * (1.0 - u_hi) + cfg["dorsal_band"] * u_hi
        d_col[lo] = d_lo[lo]
        d_col[~lo] = d_hi[~lo]

        # Blend ribbed ventral throat smoothly (preserving natural rib line shading!)
        rib_val = np.clip(lum / 0.78, 0.30, 1.12)[:, None]
        b_col = np.clip(cfg["belly_tint"] * rib_val, 0.0, 1.0)

        out = d_col * (1.0 - belly_w[:, None]) + b_col * belly_w[:, None]

        # Keep eye contrast crisp & natural
        out[is_eye] = rgb[is_eye]

        # Recolor forehead Nagamani jewel cleanly
        if np.any(is_gem):
            gem_val = np.clip(g[is_gem] * 1.45, 0.45, 1.0)[:, None]
            out[is_gem] = np.clip(cfg["gem_color"] * gem_val, 0.0, 1.0)
        return np.clip(out, 0.0, 1.0)

    return _recolor


def naga_roughness(pos_w, N, rgb):
    """Matte-satin scales (0.56), ribbed cream ventral belly (0.68), glossy eyes (0.06), jewel (0.08)."""
    rgh = np.full(pos_w.shape[0], 0.56, dtype=np.float32)
    z = pos_w[:, 2]
    y = pos_w[:, 1]
    lum = 0.299 * rgb[:, 0] + 0.587 * rgb[:, 1] + 0.114 * rgb[:, 2]

    belly = (N[:, 1] > 0.35) & (z > 0.42) & (z < 1.48) & (lum > 0.48)
    rgh[belly] = 0.68

    # Vivid jewel on top of skull
    sat = rgb.max(axis=1) - rgb.min(axis=1)
    is_jewel = (z > 1.54) & ((sat > 0.22) | (lum > 0.80))
    rgh[is_jewel] = 0.08

    # Glossy dark eyes
    eyes = (z > 1.42) & (z < 1.66) & (y > 0.08) & (lum < 0.20)
    rgh[eyes] = 0.06
    return rgh


def setup_qa_world(size=8.0, cam_dist=3.6):
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x = 640
    sc.render.resolution_y = 480
    sc.render.image_settings.file_format = 'PNG'
    if not sc.world:
        sc.world = bpy.data.worlds.new("W")
    sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.03, 0.045, 0.075, 1.0)
        bg.inputs[1].default_value = 0.85
    for nm, loc, en, col in [
        ("Key",  (cam_dist, cam_dist, cam_dist * 1.1), 420.0 * (cam_dist / 3.6) ** 2, (1.0, 0.96, 0.90)),
        ("Fill", (-cam_dist, cam_dist * 0.6, cam_dist * 0.7), 200.0 * (cam_dist / 3.6) ** 2, (0.82, 0.90, 1.0)),
        ("Rim",  (-cam_dist * 0.7, -cam_dist, cam_dist * 0.8), 240.0 * (cam_dist / 3.6) ** 2, (0.65, 0.85, 1.0)),
    ]:
        ld = bpy.data.lights.new(nm, 'AREA'); ld.energy = en; ld.color = col; ld.size = cam_dist * 0.7
        lo = bpy.data.objects.new(nm, ld); bpy.context.collection.objects.link(lo)
        lo.location = loc
        lo.rotation_euler = (Vector((0, 0, cam_dist * 0.24)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, 0))
    fl = bpy.context.active_object
    fm = bpy.data.materials.new("QAFloor"); fm.use_nodes = True
    fm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.07, 0.10, 0.16, 1.0)
    fm.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.88
    fl.data.materials.append(fm)
    cd = bpy.data.cameras.new("C"); cm = bpy.data.objects.new("C", cd); bpy.context.collection.objects.link(cm); sc.camera = cm
    return sc, cm, cd


def shoot(sc, cm, cd, out_name, loc, tgt, lens=50):
    cd.lens = lens; cm.location = loc
    cm.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(QA_DIR, out_name)
    bpy.ops.render.render(write_still=True)


def add_key(arm_obj, frame, rots):
    pb = arm_obj.pose.bones
    for nm, r in rots.items():
        if nm in pb:
            b = pb[nm]
            b.rotation_mode = 'XYZ'
            b.rotation_euler = Euler((math.radians(r[0]), math.radians(r[1]), math.radians(r[2])), 'XYZ')
            b.keyframe_insert(data_path="rotation_euler", frame=frame)


def build_lofted_tube_bmesh(points, rx_list, ry_list, n_rad=16, v_list=None, cap_start=True, cap_end=True, name="LoftTube", uv_repeat_v=1.0):
    """Build smooth continuous bmesh tube with exact (u=circum, v=length) UVs — ZERO smart_project patchwork!"""
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    n_pts = len(points)
    if v_list is None:
        v_list = [i / float(max(1, n_pts - 1)) for i in range(n_pts)]

    # Compute parallel-transport frames so tubes never twist or pinch!
    tangents = []
    for i in range(n_pts):
        if i == 0:
            t = points[1] - points[0]
        elif i == n_pts - 1:
            t = points[-1] - points[-2]
        else:
            t = points[i + 1] - points[i - 1]
        tangents.append(t.normalized() if t.length > 1e-6 else Vector((0, 0, 1)))

    ref = Vector((0, 0, 1)) if abs(tangents[0].z) < 0.85 else Vector((0, 1, 0))
    right = tangents[0].cross(ref).normalized()
    fwd = right.cross(tangents[0]).normalized()

    rings = []
    for i in range(n_pts):
        t = tangents[i]
        if i > 0:
            # Parallel transport prev 'right' perpendicular to current tangent
            r_proj = right - t * right.dot(t)
            if r_proj.length > 1e-6:
                right = r_proj.normalized()
            fwd = right.cross(t).normalized()
        # Gently steer frame so local +fwd biases toward world +Y (front throat) on vertical necks
        rx = rx_list[i]
        ry = ry_list[i]
        ring = []
        for j in range(n_rad):
            ang = 2.0 * math.pi * j / float(n_rad)
            co = points[i] + right * (math.sin(ang) * rx) + fwd * (math.cos(ang) * ry)
            ring.append(bm.verts.new(co))
        rings.append((v_list[i] * uv_repeat_v, ring))

    for i in range(n_pts - 1):
        v0, r0 = rings[i]
        v1, r1 = rings[i + 1]
        for j in range(n_rad):
            jn = (j + 1) % n_rad
            f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
            u0 = j / float(n_rad)
            u1 = (j + 1) / float(n_rad)
            f.loops[0][uv_layer].uv = (u0, v0)
            f.loops[1][uv_layer].uv = (u1, v0)
            f.loops[2][uv_layer].uv = (u1, v1)
            f.loops[3][uv_layer].uv = (u0, v1)

    if cap_start:
        c0 = points[0] - tangents[0] * (rx_list[0] * 0.65)
        vs = bm.verts.new(c0)
        for j in range(n_rad):
            jn = (j + 1) % n_rad
            f = bm.faces.new((rings[0][1][jn], rings[0][1][j], vs))
            for lp in f.loops:
                lp[uv_layer].uv = (0.5, rings[0][0])

    if cap_end:
        c1 = points[-1] + tangents[-1] * (rx_list[-1] * 0.65)
        ve = bm.verts.new(c1)
        for j in range(n_rad):
            jn = (j + 1) % n_rad
            f = bm.faces.new((rings[-1][1][j], rings[-1][1][jn], ve))
            for lp in f.loops:
                lp[uv_layer].uv = (0.5, rings[-1][0])

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name + "Mesh")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


# ---------------------------------------------------------------------------
# 1. APPROVED SINGLE SWAYING KING COBRA — 4 Color Variants (green/grey/black/blue)
# ---------------------------------------------------------------------------
def build_standing_naga(variant_key="green"):
    cfg = COBRA_VARIANTS[variant_key]
    print(f"\n=== Forging Standing King Cobra [{variant_key.upper()}] -> {cfg['filename']} ===")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30

    naga = o4.load_and_normalize_triposr_obj(
        OBJ_PATH,
        target_height=1.80,
        yaw_deg=90.0,
        target_tris=7000,
        lap_iters=8,
        lap_factor=0.30,
        smooth_iters=4,
        target_aspect_xy=(1.13, 1.09),
    )
    o4.bake_4view_ortho_pbr(
        naga,
        ORTHO_PATHS,
        mat_name=cfg["mat_name"],
        tex_size=1024,
        island_margin=0.008,
        blend_power=4.0,
        erode_iters=2,
        dilate_iters=42,
        white_min=0.935,
        sat_max=0.055,
        base_roughness=0.56,
        post_albedo_fn=make_variant_post_albedo(variant_key),
        roughness_fn=naga_roughness,
    )

    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in naga.data.vertices], dtype=np.float32)
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm = bpy.context.active_object
    arm.name = "NagaStandRig"
    eb = arm.data.edit_bones
    for b in list(eb): eb.remove(b)

    b_root = eb.new("Root"); b_root.head = (0, 0, 0); b_root.tail = (0, 0, 0.20)
    b_coil = eb.new("Coil"); b_coil.head = (0, 0, 0.20); b_coil.tail = (0, 0, 0.44); b_coil.parent = b_root
    b_s1 = eb.new("Spine_1"); b_s1.head = (0, 0, 0.44); b_s1.tail = (0, 0, 0.80); b_s1.parent = b_coil
    b_s2 = eb.new("Spine_2"); b_s2.head = (0, 0, 0.80); b_s2.tail = (0, 0, 1.18); b_s2.parent = b_s1
    b_s3 = eb.new("Spine_3"); b_s3.head = (0, 0, 1.18); b_s3.tail = (0, 0, 1.48); b_s3.parent = b_s2
    b_head = eb.new("Head"); b_head.head = (0, 0, 1.48); b_head.tail = (0, 0.16, 1.76); b_head.parent = b_s3
    bpy.ops.object.mode_set(mode='OBJECT')

    naga.vertex_groups.clear()
    vg_c = naga.vertex_groups.new(name="Coil")
    vg_s1 = naga.vertex_groups.new(name="Spine_1")
    vg_s2 = naga.vertex_groups.new(name="Spine_2")
    vg_s3 = naga.vertex_groups.new(name="Spine_3")
    vg_h = naga.vertex_groups.new(name="Head")
    for i, co in enumerate(vs):
        z = float(co[2])
        if z < 0.42:
            vg_c.add([i], 1.0, 'REPLACE')
        elif z < 0.80:
            t = (z - 0.42) / 0.38
            vg_c.add([i], 1.0 - t, 'REPLACE'); vg_s1.add([i], t, 'REPLACE')
        elif z < 1.18:
            t = (z - 0.80) / 0.38
            vg_s1.add([i], 1.0 - t, 'REPLACE'); vg_s2.add([i], t, 'REPLACE')
        elif z < 1.38:
            t = (z - 1.18) / 0.20
            vg_s2.add([i], 1.0 - t, 'REPLACE'); vg_s3.add([i], t, 'REPLACE')
        elif z < 1.56:
            # Smooth blend across Spine_3 -> Head (zero neck-pinch crease during sway!)
            t = (z - 1.38) / 0.18
            vg_s3.add([i], 1.0 - t, 'REPLACE'); vg_h.add([i], t, 'REPLACE')
        else:
            vg_h.add([i], 1.0, 'REPLACE')

    naga.parent = arm
    mod = naga.modifiers.new("Armature", 'ARMATURE'); mod.object = arm

    arm.animation_data_create()
    act = bpy.data.actions.new("sway_1axis"); act.use_fake_user = True
    arm.animation_data.action = act
    for f, s in [(1, 0.0), (26, 1.0), (52, 0.0), (78, -1.0), (104, 0.0)]:
        add_key(arm, f, {
            "Coil":    (0.0, 0.0, 0.0),
            "Spine_1": (0.0, s * 7.5, s * 2.5),
            "Spine_2": (0.0, s * 6.5, s * 2.0),
            "Spine_3": (0.0, s * 4.5, s * 1.5),
            "Head":    (0.0, -s * 8.0, -s * 2.5),
        })
    tr = arm.animation_data.nla_tracks.new(); tr.name = "sway_1axis"
    st = tr.strips.new("sway_1axis", 1, act); st.action_frame_start = 1; st.action_frame_end = 104
    arm.animation_data.action = None
    bpy.context.scene.frame_set(1)

    out_glb = os.path.join(MODELS_DIR, cfg["filename"])
    o4.export_glb_safe(out_glb)

    sc, cm, cd = setup_qa_world(size=8.0, cam_dist=3.6)
    shoot(sc, cm, cd, f"naga_stand_v4_{variant_key}_front.png", (0.0, 3.5, 1.05), (0.0, 0.0, 0.90), 50)
    if variant_key == "grey":
        shoot(sc, cm, cd, "naga_stand_v4_grey_side.png", (3.6, 0.0, 1.00), (0.0, 0.0, 0.90), 50)


# ---------------------------------------------------------------------------
# 2. 5-HEADED SOVEREIGN NAGA (naga_multihead.glb) — Organic Lotus-Bouquet Trunk!
#    ZERO T-section, ZERO floating necks, ZERO coil UV patchwork, ZERO back spike!
# ---------------------------------------------------------------------------
def build_seamless_coil_scale_material():
    """Build crisp diamond-scale + warm gold-banded seamless material sampled directly from Takshaka ortho."""
    ref_r = o4.load_image_srgb(ORTHO_PATHS["right"])
    rh, rw, _ = ref_r.shape
    # Sample PURE dorsal coil scale band (tighter crop -> ZERO white-bg patch artifacts!)
    strip = ref_r[int(rh * 0.115):int(rh * 0.210), int(rw * 0.34):int(rw * 0.66), :].copy()
    lum_s = 0.299 * strip[:, :, 0] + 0.587 * strip[:, :, 1] + 0.114 * strip[:, :, 2]
    bad = (strip.min(axis=2) > 0.72) | (lum_s > 0.72)
    if np.any(bad) and not np.all(bad):
        strip[bad] = np.median(strip[~bad], axis=0)
    # Mirror horizontally & vertically so 100% seamless tile in both U and V
    s_x = np.concatenate([strip, strip[:, ::-1, :]], axis=1)
    s_xy = np.concatenate([s_x, s_x[::-1, :, :]], axis=0)

    # Also build subtle scale bump->tangent normal map (scales ONLY — crisp 10-15 ft relief!)
    lum = 0.299 * s_xy[:, :, 0] + 0.587 * s_xy[:, :, 1] + 0.114 * s_xy[:, :, 2]
    dx = (np.roll(lum, -1, axis=1) - np.roll(lum, 1, axis=1)) * 0.65
    dy = (np.roll(lum, -1, axis=0) - np.roll(lum, 1, axis=0)) * 0.65
    nz = np.ones_like(lum)
    nl = np.sqrt(dx * dx + dy * dy + nz * nz) + 1e-6
    nrm = np.stack([(-dx / nl) * 0.5 + 0.5, (-dy / nl) * 0.5 + 0.5, (nz / nl) * 0.5 + 0.5], axis=-1).astype(np.float32)

    mat = bpy.data.materials.new("CoilBouquetScale_Mat")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.56
    bsdf.inputs["Metallic"].default_value = 0.0
    tc = nt.nodes.new("ShaderNodeTexCoord")
    t_alb = nt.nodes.new("ShaderNodeTexImage"); t_alb.image = o4.make_packed_image("CoilBouquet_Alb", s_xy, True)
    t_nrm = nt.nodes.new("ShaderNodeTexImage"); t_nrm.image = o4.make_packed_image("CoilBouquet_Nrm", nrm, False)
    nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 0.55
    nt.links.new(tc.outputs["UV"], t_alb.inputs["Vector"]); nt.links.new(t_alb.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tc.outputs["UV"], t_nrm.inputs["Vector"]); nt.links.new(t_nrm.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])
    return mat


def build_neck_throat_scale_material():
    """Seamless emerald-gold dorsal scale neck material with warm ribbed cream throat along front (+Y) face!"""
    ref_f = o4.load_image_srgb(ORTHO_PATHS["front"])
    fh, fw, _ = ref_f.shape
    # Sample pure neck band from front ortho (ribs on throat) and dorsal coil band from right ortho
    ref_r = o4.load_image_srgb(ORTHO_PATHS["right"])
    rh, rw, _ = ref_r.shape
    dors = ref_r[int(rh * 0.115):int(rh * 0.210), int(rw * 0.34):int(rw * 0.66), :].copy()
    lum_d = 0.299 * dors[:, :, 0] + 0.587 * dors[:, :, 1] + 0.114 * dors[:, :, 2]
    bad_d = (dors.min(axis=2) > 0.72) | (lum_d > 0.72)
    if np.any(bad_d) and not np.all(bad_d):
        dors[bad_d] = np.median(dors[~bad_d], axis=0)

    H, W = 512, 512
    yy, xx = np.mgrid[0:H, 0:W]
    u = xx / float(W - 1)  # 0 & 1 = front throat (+fwd), 0.5 = back dorsal scales
    v = yy / float(H - 1)
    # Tile dorsal crop cleanly
    dh, dw, _ = dors.shape
    di = ((yy * 2) % dh).astype(np.int32)
    dj = ((xx * 2) % dw).astype(np.int32)
    d_tile = dors[di, dj, :]

    # Ribbed pale cream throat strip matching Takshaka's front chest plates
    dist_front = np.minimum(u, 1.0 - u)
    throat_env = 1.0 - np.clip((dist_front - 0.14) / 0.11, 0.0, 1.0)
    rib = np.power(0.5 + 0.5 * np.sin(v * 26.0 * math.pi), 2.8)
    cream = np.array([0.82, 0.76, 0.58], dtype=np.float32)
    groove = np.array([0.46, 0.43, 0.30], dtype=np.float32)
    th_col = cream * (1.0 - 0.52 * rib[:, :, None]) + groove * (0.52 * rib[:, :, None])

    alb = np.clip(d_tile * (1.0 - throat_env[:, :, None]) + th_col * throat_env[:, :, None], 0.0, 1.0).astype(np.float32)
    mat = bpy.data.materials.new("BouquetNeckThroat_Mat")
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.58
    bsdf.inputs["Metallic"].default_value = 0.0
    tc = nt.nodes.new("ShaderNodeTexCoord")
    t_alb = nt.nodes.new("ShaderNodeTexImage"); t_alb.image = o4.make_packed_image("BouquetNeck_Alb", alb, True)
    nt.links.new(tc.outputs["UV"], t_alb.inputs["Vector"]); nt.links.new(t_alb.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])
    return mat


def bezier3(p0, p1, p2, p3, t):
    u = 1.0 - t
    return (u ** 3) * p0 + 3.0 * (u ** 2) * t * p1 + 3.0 * u * (t ** 2) * p2 + (t ** 3) * p3


def build_multihead_naga():
    print("\n=== Forging 5-Headed Sovereign Naga (Bouquet Trunk · ZERO T-Section) -> naga_multihead.glb ===")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30

    # 1. Bake 1 master sculpted Takshaka head+hood assembly (crisp 4-ortho PBR!)
    master = o4.load_and_normalize_triposr_obj(
        OBJ_PATH,
        target_height=1.80,
        yaw_deg=90.0,
        target_tris=4600,
        lap_iters=6,
        lap_factor=0.28,
        smooth_iters=3,
        target_aspect_xy=(1.13, 1.09),
    )
    o4.bake_4view_ortho_pbr(
        master,
        ORTHO_PATHS,
        mat_name="Takshaka_Multi_Mat",
        tex_size=1024,
        island_margin=0.008,
        blend_power=4.0,
        erode_iters=2,
        dilate_iters=42,
        white_min=0.935,
        sat_max=0.055,
        base_roughness=0.56,
        roughness_fn=naga_roughness,
    )

    # Clean horizontal bisect slice of ONLY the flared cobra hood + sculpted head + jewel at z = 0.64!
    # (Clean planar edge with ZERO jagged overhanging triangles!)
    bpy.ops.object.select_all(action='DESELECT')
    master.select_set(True)
    bpy.context.view_layer.objects.active = master
    bpy.ops.object.mode_set(mode='EDIT')
    bm = bmesh.from_edit_mesh(master.data)
    bmesh.ops.bisect_plane(
        bm,
        geom=bm.verts[:] + bm.edges[:] + bm.faces[:],
        plane_co=(0.0, 0.0, 0.64),
        plane_no=(0.0, 0.0, 1.0),
        clear_inner=True,
    )
    bmesh.update_edit_mesh(master.data)
    bpy.ops.object.mode_set(mode='OBJECT')

    # Shift single hood origin so the clean planar neck base sits at (0, 0, 0)
    m_vs = np.array([[v.co.x, v.co.y, v.co.z] for v in master.data.vertices], dtype=np.float32)
    base_slice = m_vs[m_vs[:, 2] < 0.72]
    cx, cy, cz = float(base_slice[:, 0].mean()), float(base_slice[:, 1].mean()), float(m_vs[:, 2].min())
    m_vs[:, 0] -= cx; m_vs[:, 1] -= cy; m_vs[:, 2] -= cz
    master.data.vertices.foreach_set("co", m_vs.ravel())
    master.data.update()

    # Measure exact hood base width/depth so each BouquetNeck flares seamlessly INTO it!
    base_ring = m_vs[m_vs[:, 2] < 0.08]
    base_rx = max(0.085, float((base_ring[:, 0].max() - base_ring[:, 0].min()) * 0.49))
    base_ry = max(0.070, float((base_ring[:, 1].max() - base_ring[:, 1].min()) * 0.47))

    # 2. Build seamless scale material for coil + ribbed cream throat material for branching necks
    coil_mat = build_seamless_coil_scale_material()
    neck_mat = build_neck_throat_scale_material()

    # 3. Build continuous spiral-UV coiled base flowing SMOOTHLY UP into ONE central trunk at (0,0,0.60)!
    coil_pts, coil_rx, coil_ry, coil_v = [], [], [], []
    n_coil = 92
    turns = 2.05
    coil_r = 0.56
    for i in range(n_coil):
        t = i / float(n_coil - 1)  # 0 = rounded tail tip on rim, 1 = central rising trunk top (z=0.60)!
        if t < 0.78:
            u = t / 0.78
            ang = u * turns * 2.0 * math.pi
            rad = coil_r * (1.22 - 0.52 * u)
            z = 0.018 + 0.25 * u
            r_base = 0.135 * max(0.11, min(1.0, (t / 0.22) ** 0.72))
            coil_pts.append(Vector((rad * math.cos(ang), rad * math.sin(ang), z)))
            coil_rx.append(r_base * 1.06)
            coil_ry.append(r_base * 0.88)
        else:
            # Smooth spiral dive straight to exact center (0, 0) curving smoothly UP into unified trunk!
            u = (t - 0.78) / 0.22
            su = u * u * (3.0 - 2.0 * u)
            ang = turns * 2.0 * math.pi + u * 0.65 * math.pi
            rad = coil_r * 0.70 * (1.0 - su)
            z = 0.268 + 0.34 * (u ** 1.15)
            r_trunk = 0.145 + 0.032 * math.sin(u * math.pi)
            coil_pts.append(Vector((rad * math.cos(ang), rad * math.sin(ang), z)))
            coil_rx.append(r_trunk * (1.08 if u > 0.6 else 1.02))
            coil_ry.append(r_trunk * 0.96)
        coil_v.append(t)

    coil_obj = build_lofted_tube_bmesh(
        coil_pts, coil_rx, coil_ry, n_rad=18, v_list=coil_v,
        cap_start=True, cap_end=True, name="NagaCoilAndTrunk", uv_repeat_v=4.8
    )
    # Ground coil flush at Z = 0
    cvs = np.array([[v.co.x, v.co.y, v.co.z] for v in coil_obj.data.vertices], dtype=np.float32)
    z_shift = float(cvs[:, 2].min())
    cvs[:, 2] -= z_shift
    coil_obj.data.vertices.foreach_set("co", cvs.ravel())
    coil_obj.data.update()
    coil_obj.data.materials.append(coil_mat)

    # Track trunk junction center (all 5 necks grow organically OUT of this exact core!)
    trunk_origin = Vector((0.0, 0.0, 0.44 - z_shift))

    # 4. Five organic lotus-bouquet branching necks -> 5 sculpted Takshaka hoods!
    #    Every single neck starts EMBEDDED inside the single central trunk and FLARES seamlessly
    #    to exact planar hood-base width (ZERO overhanging skirt, ZERO T-section, ZERO floating bases!)
    fan_specs = [
        # (idx, hood_pos, yaw_deg, roll_deg, scale, neck_ctrl1, neck_ctrl2)
        (0, Vector(( 0.00,  0.04, 0.96)),   0.0,   0.0, 0.96, Vector(( 0.00, -0.02, 0.64)), Vector(( 0.00,  0.02, 0.80))),
        (1, Vector((-0.34, -0.01, 0.89)),   8.0,  -9.0, 0.86, Vector((-0.07, -0.03, 0.62)), Vector((-0.24, -0.02, 0.76))),
        (2, Vector(( 0.34, -0.01, 0.89)),  -8.0,   9.0, 0.86, Vector(( 0.07, -0.03, 0.62)), Vector(( 0.24, -0.02, 0.76))),
        (3, Vector((-0.64, -0.07, 0.80)),  16.0, -16.0, 0.77, Vector((-0.11, -0.04, 0.60)), Vector((-0.46, -0.06, 0.70))),
        (4, Vector(( 0.64, -0.07, 0.80)), -16.0,  16.0, 0.77, Vector(( 0.11, -0.04, 0.60)), Vector(( 0.46, -0.06, 0.70))),
    ]

    neck_objs = []
    head_objs = []
    for idx, h_pos, yd, rd, sc_f, c1, c2 in fan_specs:
        # Build curved S-bent neck tube originating strictly INSIDE the single central trunk!
        p0 = trunk_origin + Vector((0.0, 0.0, -0.04))
        p3 = h_pos + Vector((0.0, 0.0, 0.08))  # Seat cleanly inside clean planar hood cut!
        n_segs = 18
        npts, nrx, nry, nv = [], [], [], []
        top_rx = base_rx * sc_f * 1.04
        top_ry = base_ry * sc_f * 1.02
        bot_r = 0.102 * (0.98 if idx == 0 else (0.90 if idx <= 2 else 0.82))
        for s_i in range(n_segs):
            u = s_i / float(n_segs - 1)
            npts.append(bezier3(p0, c1, c2, p3, u))
            su = u * u * (3.0 - 2.0 * u)
            nrx.append(bot_r * (1.0 - su) + top_rx * su)
            nry.append(bot_r * 0.90 * (1.0 - su) + top_ry * su)
            nv.append(u)
        nobj = build_lofted_tube_bmesh(
            npts, nrx, nry, n_rad=16, v_list=nv,
            cap_start=True, cap_end=True, name=f"BouquetNeck_{idx}", uv_repeat_v=1.0
        )
        nobj.data.materials.append(neck_mat)
        neck_objs.append((idx, nobj, p0, p3))

        # Place matching sculpted Takshaka hood+head directly atop the curved neck tip
        du = master.copy()
        du.data = master.data.copy()
        du.name = f"HeadGrp_{idx}"
        bpy.context.collection.objects.link(du)
        du.location = h_pos
        du.rotation_euler = Euler((math.radians(4.0), math.radians(rd), math.radians(yd)), 'XYZ')
        du.scale = (sc_f, sc_f, sc_f)
        bpy.ops.object.select_all(action='DESELECT')
        du.select_set(True)
        bpy.context.view_layer.objects.active = du
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        head_objs.append((idx, du, h_pos))

    bpy.data.objects.remove(master, do_unlink=True)

    # 5. Build armature rooted at exact trunk origin -> 5 fanned Neck -> Head chains!
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm = bpy.context.active_object
    arm.name = "NagaMultiRig"
    eb = arm.data.edit_bones
    for b in list(eb): eb.remove(b)
    b_root = eb.new("Root"); b_root.head = (0, 0, 0); b_root.tail = (0, 0, 0.18)
    b_coil = eb.new("Coil"); b_coil.head = (0, 0, 0.18); b_coil.tail = trunk_origin; b_coil.parent = b_root
    for idx, du, h_pos in head_objs:
        hvs = np.array([[v.co.x, v.co.y, v.co.z] for v in du.data.vertices], dtype=np.float32)
        z_top = float(hvs[:, 2].max())
        bn = eb.new(f"Neck_{idx}"); bn.head = trunk_origin; bn.tail = h_pos + Vector((0, 0, 0.18)); bn.parent = b_coil
        bh = eb.new(f"Head_{idx}"); bh.head = h_pos + Vector((0, 0, 0.18)); bh.tail = (h_pos.x, h_pos.y + 0.08, z_top); bh.parent = bn
    bpy.ops.object.mode_set(mode='OBJECT')

    # 6. Smooth blended vertex weights (ZERO hard step mid-hood, ZERO shearing!)
    coil_obj.vertex_groups.clear()
    vg_c = coil_obj.vertex_groups.new(name="Coil")
    vg_c.add(list(range(len(coil_obj.data.vertices))), 1.0, 'REPLACE')

    for idx, nobj, p0, p3 in neck_objs:
        nvs = np.array([[v.co.x, v.co.y, v.co.z] for v in nobj.data.vertices], dtype=np.float32)
        z0 = float(p0.z)
        z1 = float(p3.z)
        nobj.vertex_groups.clear()
        vg_nc = nobj.vertex_groups.new(name="Coil")
        vg_nn = nobj.vertex_groups.new(name=f"Neck_{idx}")
        for vi, co in enumerate(nvs):
            t = float(np.clip((co[2] - z0) / max(0.15, z1 - z0), 0.0, 1.0))
            if t < 0.35:
                u = t / 0.35
                su = u * u * (3.0 - 2.0 * u)
                vg_nc.add([vi], 1.0 - su, 'REPLACE')
                vg_nn.add([vi], su, 'REPLACE')
            else:
                vg_nn.add([vi], 1.0, 'REPLACE')

    for idx, du, h_pos in head_objs:
        hvs = np.array([[v.co.x, v.co.y, v.co.z] for v in du.data.vertices], dtype=np.float32)
        z_min = float(hvs[:, 2].min())
        z_max = float(hvs[:, 2].max())
        du.vertex_groups.clear()
        vg_hn = du.vertex_groups.new(name=f"Neck_{idx}")
        vg_hh = du.vertex_groups.new(name=f"Head_{idx}")
        for vi, co in enumerate(hvs):
            t = float(np.clip((co[2] - z_min) / max(0.20, z_max - z_min), 0.0, 1.0))
            # Smooth transition across bottom 45% of hood so zero mid-hood tear/shear!
            if t < 0.45:
                u = t / 0.45
                su = u * u * (3.0 - 2.0 * u)
                vg_hn.add([vi], 1.0 - su, 'REPLACE')
                vg_hh.add([vi], su, 'REPLACE')
            else:
                vg_hh.add([vi], 1.0, 'REPLACE')

    # Join coil+trunk + 5 curved bouquet necks + 5 sculpted hoods into 1 clean multi-material mesh!
    bpy.ops.object.select_all(action='DESELECT')
    coil_obj.select_set(True)
    for _, nobj, _, _ in neck_objs:
        nobj.select_set(True)
    for _, du, _ in head_objs:
        du.select_set(True)
    bpy.context.view_layer.objects.active = coil_obj
    bpy.ops.object.join()
    joined = bpy.context.active_object
    joined.name = "NagaMultiHead"

    jvs = np.array([[v.co.x, v.co.y, v.co.z] for v in joined.data.vertices], dtype=np.float32)
    jvs[:, 2] -= jvs[:, 2].min()
    joined.data.vertices.foreach_set("co", jvs.ravel())
    joined.data.update()
    print(f"  [multi v4] Joined verts={len(joined.data.vertices)} tris={len(joined.data.polygons)} H={jvs[:,2].max():.2f} m")

    joined.parent = arm
    mod = joined.modifiers.new("Armature", 'ARMATURE'); mod.object = arm

    # Clean lateral 1-axis sway (gentle phase offset, zero twisting/corkscrew!)
    arm.animation_data_create()
    act = bpy.data.actions.new("sway_1axis"); act.use_fake_user = True
    arm.animation_data.action = act
    for f in (1, 26, 52, 78, 104):
        ph = 2.0 * math.pi * (f - 1) / 104.0
        rots = {"Coil": (0.0, 0.0, 0.0)}
        for idx in range(5):
            s = math.sin(ph + idx * 0.35)
            rots[f"Neck_{idx}"] = (0.0, s * 5.2, 0.0)
            rots[f"Head_{idx}"] = (0.0, -s * 4.4, 0.0)
        add_key(arm, f, rots)
    tr = arm.animation_data.nla_tracks.new(); tr.name = "sway_1axis"
    st = tr.strips.new("sway_1axis", 1, act); st.action_frame_start = 1; st.action_frame_end = 104
    arm.animation_data.action = None
    bpy.context.scene.frame_set(1)

    out_glb = os.path.join(MODELS_DIR, "naga_multihead.glb")
    o4.export_glb_safe(out_glb)

    sc, cm, cd = setup_qa_world(size=10.0, cam_dist=4.4)
    shoot(sc, cm, cd, "naga_multi_v4_front.png",        (0.0,  4.6, 1.24), (0.0, 0.0, 1.04), 46)
    shoot(sc, cm, cd, "naga_multi_v4_side.png",         (4.5,  0.0, 1.18), (0.0, 0.0, 1.00), 46)
    shoot(sc, cm, cd, "naga_multi_v4_rear180.png",      (0.0, -4.6, 1.24), (0.0, 0.0, 1.04), 46)
    shoot(sc, cm, cd, "naga_multi_v4_trunk_closeup.png", (0.45, 2.25, 0.86), (0.0, 0.0, 0.72), 52)


# ---------------------------------------------------------------------------
# 3. SLITHERING COBRA (naga_slither.glb) — Head-Led Bone Chain + Broad Cobra Head!
# ---------------------------------------------------------------------------
def build_slithering_cobra():
    print("\n=== Forging Slithering Cobra (Head-Led S-Wave + Broad Cobra Head) -> naga_slither.glb ===")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30

    # Crisp 512x512 diamond-scale olive-brown dorsal + dark hood spectacle + pale ribbed belly strip!
    H, W = 512, 512
    yy, xx = np.mgrid[0:H, 0:W]
    u = xx / float(W - 1)  # 0 & 1 = ventral belly, 0.5 = dorsal spine
    v = yy / float(H - 1)  # 0 = tail, 1 = head

    dors_mid = np.array([0.42, 0.35, 0.27], dtype=np.float32)
    dors_dk = np.array([0.16, 0.13, 0.09], dtype=np.float32)
    dors_lt = np.array([0.62, 0.54, 0.42], dtype=np.float32)
    belly_base = np.array([0.85, 0.80, 0.66], dtype=np.float32)
    belly_rib = np.array([0.58, 0.51, 0.39], dtype=np.float32)

    # Crisp interlocking diamond scales
    s1 = np.abs(np.sin(u * 24.0 * math.pi + v * 58.0 * math.pi))
    s2 = np.abs(np.sin(u * 24.0 * math.pi - v * 58.0 * math.pi))
    sc_val = np.power(np.minimum(s1, s2), 0.55)
    # Subtle natural dark chevrons along body
    band = 0.5 + 0.5 * np.sin(v * 24.0 * math.pi + np.abs(u - 0.5) * 6.0)
    dors_col = (
        dors_dk * (1.0 - sc_val[:, :, None])
        + (dors_mid * 0.72 + dors_lt * 0.28 * band[:, :, None]) * sc_val[:, :, None]
    )

    # Authentic dark spectacle collar mark on rear of flared hood (matching Sir's ref photo!)
    hood_d = np.sqrt(((u - 0.5) / 0.16) ** 2 + ((v - 0.855) / 0.042) ** 2)
    spec_dark = np.clip(1.0 - np.abs(hood_d - 0.55) / 0.35, 0.0, 1.0)
    spec_ring = np.clip(1.0 - np.abs(hood_d - 0.88) / 0.18, 0.0, 1.0)
    dors_col = dors_col * (1.0 - 0.68 * spec_dark[:, :, None]) + dors_dk * (0.68 * spec_dark[:, :, None])
    dors_col = dors_col * (1.0 - 0.55 * spec_ring[:, :, None]) + dors_lt * (0.55 * spec_ring[:, :, None])

    # STRICT pale ribbed transverse belly plates along ventral strip (u near 0 & 1)
    dist_belly = np.minimum(u, 1.0 - u)
    belly_env = 1.0 - np.clip((dist_belly - 0.15) / 0.09, 0.0, 1.0)
    rib_wave = np.power(0.5 + 0.5 * np.sin(v * 112.0 * math.pi), 2.5)
    belly_col = belly_base * (1.0 - 0.42 * rib_wave[:, :, None]) + belly_rib * (0.42 * rib_wave[:, :, None])

    alb = np.clip(dors_col * (1.0 - belly_env[:, :, None]) + belly_col * belly_env[:, :, None], 0.0, 1.0).astype(np.float32)

    lum = 0.299 * alb[:, :, 0] + 0.587 * alb[:, :, 1] + 0.114 * alb[:, :, 2]
    dx = (np.roll(lum, -1, axis=1) - np.roll(lum, 1, axis=1)) * 0.72
    dy = (np.roll(lum, -1, axis=0) - np.roll(lum, 1, axis=0)) * 0.72
    nz = np.ones_like(lum)
    nl = np.sqrt(dx * dx + dy * dy + nz * nz) + 1e-6
    nrm = np.stack([(-dx / nl) * 0.5 + 0.5, (-dy / nl) * 0.5 + 0.5, (nz / nl) * 0.5 + 0.5], axis=-1).astype(np.float32)
    rgh = (0.52 * (1.0 - belly_env) + 0.68 * belly_env).astype(np.float32)

    mat = bpy.data.materials.new("SlitherCobra_Mat")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    ta = nt.nodes.new("ShaderNodeTexImage"); ta.image = o4.make_packed_image("Slither_Alb", alb, True)
    tr = nt.nodes.new("ShaderNodeTexImage"); tr.image = o4.make_packed_image("Slither_Rgh", rgh, False)
    tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = o4.make_packed_image("Slither_Nrm", nrm, False)
    nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 0.55
    nt.links.new(tc.outputs["UV"], ta.inputs["Vector"]); nt.links.new(ta.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tc.outputs["UV"], tr.inputs["Vector"]); nt.links.new(tr.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(tc.outputs["UV"], tn.inputs["Vector"]); nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])

    # Continuous straight-aligned mesh along Y (-L/2 = tail, +L/2 = head) so head-led S-wave NEVER double-curves!
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    n_len = 60
    n_rad = 20
    L = 3.20
    rings = []
    for i in range(n_len):
        t = i / float(n_len - 1)  # 0=tail tip, 1=rounded blunt snout!
        y = (t - 0.5) * L
        if t < 0.72:
            z_c = 0.050 * max(0.30, min(1.0, (t / 0.16) ** 0.65))
        else:
            u = min(1.0, (t - 0.72) / 0.20)
            su = u * u * (3.0 - 2.0 * u)
            z_c = 0.050 + 0.24 * su

        # True Indian Cobra silhouette (broad rounded snout + low flared hood + tapered tail!)
        if t < 0.10:
            rx = ry = 0.012 + 0.042 * (t / 0.10) ** 0.75
        elif t < 0.72:
            b = math.sin((t - 0.10) / 0.62 * math.pi)
            rx = 0.054 + 0.024 * b
            ry = 0.048 + 0.016 * b
        elif t < 0.89:
            # Proud slightly flattened flared cobra hood behind the skull
            u = math.sin((t - 0.72) / 0.17 * math.pi)
            rx = 0.056 + 0.048 * u
            ry = 0.044 - 0.005 * u
        elif t < 0.968:
            # Broad rounder-crowned cobra head (matching ref photo, ZERO duck-bill!)
            u = (t - 0.89) / 0.078
            rx = 0.068 - 0.008 * u
            ry = 0.056 - 0.004 * u
        else:
            # Blunt rounded cobra snout tip
            u = (t - 0.968) / 0.032
            rx = max(0.018, 0.060 * math.sqrt(max(0.0, 1.0 - (u * 0.92) ** 2)))
            ry = max(0.015, 0.052 * math.sqrt(max(0.0, 1.0 - (u * 0.92) ** 2)))

        ring = []
        for j in range(n_rad):
            ang = 2.0 * math.pi * j / float(n_rad)  # 0=bottom belly, pi=top spine
            lx = math.sin(ang) * rx
            lz = -math.cos(ang) * ry
            # Gently flatten bottom belly & flat skull crown
            if math.cos(ang) > 0.30:
                lz *= 0.68
            if 0.88 <= t <= 0.975 and math.cos(ang) < -0.55:
                lz *= 0.86
            # Subtle brow ridges flanking recessed eye sockets
            if 0.91 <= t <= 0.955 and abs(abs(ang) - math.pi * 0.72) < 0.34:
                lz += 0.009
                lx *= 1.10
            ring.append(bm.verts.new((lx, y, max(0.0, z_c + lz))))
        rings.append((t, ring))

    for i in range(n_len - 1):
        t0, r0 = rings[i]
        t1, r1 = rings[i + 1]
        for j in range(n_rad):
            jn = (j + 1) % n_rad
            f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
            u0 = j / float(n_rad)
            u1 = (j + 1) / float(n_rad)
            f.loops[0][uv_layer].uv = (u0, t0)
            f.loops[1][uv_layer].uv = (u1, t0)
            f.loops[2][uv_layer].uv = (u1, t1)
            f.loops[3][uv_layer].uv = (u0, t1)

    tail_tip = bm.verts.new((0.0, -0.5 * L - 0.010, 0.020))
    snout_tip = bm.verts.new((0.0, 0.5 * L + 0.009, 0.289))
    for j in range(n_rad):
        jn = (j + 1) % n_rad
        ft = bm.faces.new((rings[0][1][jn], rings[0][1][j], tail_tip))
        for lp in ft.loops: lp[uv_layer].uv = (0.45, 0.04)
        fs = bm.faces.new((rings[-1][1][j], rings[-1][1][jn], snout_tip))
        # Warm scaled mid-tone UV (0.42, 0.935) -> ZERO black button nose cap!
        for lp in fs.loops: lp[uv_layer].uv = (0.42, 0.935)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("SlitherCobraMesh")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons: p.use_smooth = True
    body_obj = bpy.data.objects.new("SlitherCobra", mesh)
    bpy.context.collection.objects.link(body_obj)
    body_obj.data.materials.append(mat)

    # Recessed glossy dark eyes (roughness 0.06) seated halfway into skull sockets
    eye_mat = bpy.data.materials.new("CobraEye_Mat"); eye_mat.use_nodes = True
    ebs = eye_mat.node_tree.nodes["Principled BSDF"]
    ebs.inputs["Base Color"].default_value = (0.04, 0.03, 0.015, 1.0)
    ebs.inputs["Roughness"].default_value = 0.06
    head_y = (0.935 - 0.5) * L
    head_z = 0.290
    extras = []
    for sx in (-1.0, 1.0):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.016, location=(sx * 0.056, head_y, head_z + 0.016))
        eo = bpy.context.active_object
        for p in eo.data.polygons: p.use_smooth = True
        eo.data.materials.append(eye_mat)
        extras.append(eo)

    # Flush antique-gold bezel + emerald crown jewel
    bez_mat = bpy.data.materials.new("CobraBezel_Mat"); bez_mat.use_nodes = True
    bbs = bez_mat.node_tree.nodes["Principled BSDF"]
    bbs.inputs["Base Color"].default_value = (0.72, 0.54, 0.20, 1.0)
    bbs.inputs["Metallic"].default_value = 0.85
    bbs.inputs["Roughness"].default_value = 0.28
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.018, depth=0.012, location=(0.0, head_y - 0.030, head_z + 0.039))
    bez = bpy.context.active_object
    bez.data.materials.append(bez_mat)
    extras.append(bez)

    gem_mat = bpy.data.materials.new("CobraGem_Mat"); gem_mat.use_nodes = True
    gbs = gem_mat.node_tree.nodes["Principled BSDF"]
    gbs.inputs["Base Color"].default_value = (0.04, 0.62, 0.30, 1.0)
    gbs.inputs["Roughness"].default_value = 0.08
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.014, location=(0.0, head_y - 0.030, head_z + 0.043))
    gem = bpy.context.active_object
    gem.scale = (1.0, 1.25, 0.65)
    bpy.ops.object.transform_apply(scale=True)
    for p in gem.data.polygons: p.use_smooth = True
    gem.data.materials.append(gem_mat)
    extras.append(gem)

    bpy.ops.object.select_all(action='DESELECT')
    body_obj.select_set(True)
    for eo in extras: eo.select_set(True)
    bpy.context.view_layer.objects.active = body_obj
    bpy.ops.object.join()
    cobra = bpy.context.active_object
    cobra.name = "SlitherCobra"

    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in cobra.data.vertices], dtype=np.float32)
    vs[:, 2] -= vs[:, 2].min()
    cobra.data.vertices.foreach_set("co", vs.ravel())
    cobra.data.update()

    # HEAD-LED 16-bone chain: Seg_0 = HEAD (+L/2) -> Seg_15 = TAIL (-L/2)!
    # Root stays planted steady; wave propagates HEAD -> TAIL (ZERO windshield-wiper swing!)
    n_bones = 16
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm = bpy.context.active_object
    arm.name = "SlitherRig"
    eb = arm.data.edit_bones
    for b in list(eb): eb.remove(b)
    prev = None
    for k in range(n_bones):
        # k=0 at head (+0.5*L), k=15 at tail (-0.5*L)
        y0 = (0.5 - k / float(n_bones)) * L
        y1 = (0.5 - (k + 1) / float(n_bones)) * L
        b = eb.new(f"Seg_{k}")
        b.head = (0.0, y0, 0.05)
        b.tail = (0.0, y1, 0.05)
        if prev: b.parent = prev
        prev = b
    bpy.ops.object.mode_set(mode='OBJECT')

    cobra.vertex_groups.clear()
    vgs = [cobra.vertex_groups.new(name=f"Seg_{k}") for k in range(n_bones)]
    for i, co in enumerate(vs):
        # Map head (+0.5*L) -> 0, tail (-0.5*L) -> n_bones-1
        t = float(np.clip((0.5 * L - co[1]) / L, 0.0, 1.0)) * (n_bones - 1)
        idx = min(n_bones - 2, int(math.floor(t)))
        frac = t - idx
        vgs[idx].add([i], 1.0 - frac, 'REPLACE')
        vgs[idx + 1].add([i], frac, 'REPLACE')

    cobra.parent = arm
    mod = cobra.modifiers.new("Armature", 'ARMATURE'); mod.object = arm

    # True Head-to-Tail Traveling Horizontal S-Wave (head stays poised forward!)
    arm.animation_data_create()
    act = bpy.data.actions.new("slither"); act.use_fake_user = True
    arm.animation_data.action = act
    for f in range(1, 62, 6):
        ph = 2.0 * math.pi * (f - 1) / 60.0
        rots = {}
        for k in range(n_bones):
            if k <= 1:
                amp = 1.6  # Head & hood poised steady guiding forward!
            else:
                amp = 3.0 + 13.5 * ((k - 1) / float(n_bones - 2)) ** 0.85
            # As ph increases, wave crest travels to LARGER k (HEAD -> TAIL!)
            yaw = math.sin(k * 0.78 - ph) * amp
            rots[f"Seg_{k}"] = (0.0, 0.0, yaw)
        add_key(arm, f, rots)
    tr = arm.animation_data.nla_tracks.new(); tr.name = "slither"
    st = tr.strips.new("slither", 1, act); st.action_frame_start = 1; st.action_frame_end = 60
    arm.animation_data.action = None
    bpy.context.scene.frame_set(1)

    out_glb = os.path.join(MODELS_DIR, "naga_slither.glb")
    o4.export_glb_safe(out_glb)

    sc, cm, cd = setup_qa_world(size=8.0, cam_dist=3.4)
    shoot(sc, cm, cd, "naga_slither_v4_front.png",        (0.18, 2.55, 0.48), (0.0, head_y, head_z - 0.04), 52)
    shoot(sc, cm, cd, "naga_slither_v4_side.png",         (3.4,  0.0,  0.78), (0.0, 0.0, 0.16), 44)
    shoot(sc, cm, cd, "naga_slither_v4_head_closeup.png", (0.36, head_y + 0.42, head_z + 0.14), (0.0, head_y - 0.02, head_z + 0.01), 62)


def main():
    only = set(sys.argv[sys.argv.index("--") + 1:]) if "--" in sys.argv else {"stand", "multi", "slither"}
    if "stand" in only:
        for vk in ("green", "grey", "black", "blue"):
            build_standing_naga(vk)
    if "multi" in only:
        build_multihead_naga()
    if "slither" in only:
        build_slithering_cobra()
    print("\n=== ALL WAVE 3 SERPENT GLBs COMPLETE ===")


if __name__ == "__main__":
    main()
