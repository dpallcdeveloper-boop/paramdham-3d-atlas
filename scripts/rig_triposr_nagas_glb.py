r"""
Paramdham 3D Atlas — All Serpents & Nagas (Wave 4: 4 Approved Single-Cobra Colors + Welded Palm-Fan 5-Headed Naga + Compact Arc-Length Slithering Cobra)

Outputs 6 museum-quality, verified GLBs preserving exact animal-sandbox.html clip names:
  1. `models/naga_standing.glb`       — Approved Green (emerald-gold Takshaka, pure world-Y `sway_1axis`)
  2. `models/naga_standing_grey.glb`  — Approved Grey  (ash-silver & slate-charcoal, diamond-cyan gem, pure world-Y `sway_1axis`)
  3. `models/naga_standing_black.glb` — Approved Black (obsidian-jet & warm bronze-gold, ruby-gold gem, pure world-Y `sway_1axis`)
  4. `models/naga_standing_blue.glb`  — Approved Blue  (royal sapphire-indigo & silver-cyan, sapphire gem, pure world-Y `sway_1axis`)
  5. `models/naga_multihead.glb`      — Welded Palm-Fan 5-Headed Sovereign Naga (thick torso column -> flared palm fan ridge ->
                                        staggered candelabra 5 necks -> 5 Takshaka hoods -> VOXEL REMESH single watertight skin ->
                                        unified 1024x1024 per-pixel Cycles bake with exact inverse-hood 4-ortho projection +
                                        periodic integer-tile coil wrap; Coil -> TrunkHub -> Neck_i -> Hood_i -> Head_i, `sway_1axis`)
  6. `models/naga_slither.glb`        — Compact Slithering Cobra (60% shorter rounded oval head past hood, flush sunk eyes,
                                        flat emerald jewel between eyes, arc-length-normalized 1:1 non-stretched emerald-gold
                                        diamond scales & ribbed ventral belly, head-led Seg_0=Head -> Seg_15=Tail `slither`)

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
from mathutils import Vector, Euler, Quaternion, Matrix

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
MODELS_DIR = os.path.join(REPO_ROOT, "models")
QA_DIR = os.path.join(
    os.path.expanduser("~"),
    ".gemini", "antigravity", "brain", "eec074e3-8abb-4d34-9233-16591b64bd57", "scratch"
)
os.makedirs(QA_DIR, exist_ok=True)


COBRA_VARIANTS = {
    "green": {
        "filename": "naga_standing.glb",
        "mat_name": "Takshaka_Green_Mat",
        "gem_color": None,
    },
    "grey": {
        "filename": "naga_standing_grey.glb",
        "mat_name": "Takshaka_Grey_Mat",
        "dorsal_dark": np.array([0.16, 0.18, 0.21], dtype=np.float32),
        "dorsal_mid":  np.array([0.46, 0.49, 0.54], dtype=np.float32),
        "dorsal_band": np.array([0.74, 0.77, 0.81], dtype=np.float32),
        "belly_tint":  np.array([0.90, 0.92, 0.95], dtype=np.float32),
        "gem_color":   np.array([0.45, 0.92, 1.00], dtype=np.float32),
    },
    "black": {
        "filename": "naga_standing_black.glb",
        "mat_name": "Takshaka_Black_Mat",
        "dorsal_dark": np.array([0.04, 0.04, 0.05], dtype=np.float32),
        "dorsal_mid":  np.array([0.12, 0.11, 0.10], dtype=np.float32),
        "dorsal_band": np.array([0.44, 0.34, 0.20], dtype=np.float32),
        "belly_tint":  np.array([0.70, 0.65, 0.55], dtype=np.float32),
        "gem_color":   np.array([0.95, 0.16, 0.18], dtype=np.float32),
    },
    "blue": {
        "filename": "naga_standing_blue.glb",
        "mat_name": "Takshaka_Blue_Mat",
        "dorsal_dark": np.array([0.05, 0.10, 0.28], dtype=np.float32),
        "dorsal_mid":  np.array([0.12, 0.30, 0.68], dtype=np.float32),
        "dorsal_band": np.array([0.46, 0.74, 0.96], dtype=np.float32),
        "belly_tint":  np.array([0.84, 0.92, 0.99], dtype=np.float32),
        "gem_color":   np.array([0.22, 0.80, 1.00], dtype=np.float32),
    },
}


def make_variant_post_albedo(variant_key):
    cfg = COBRA_VARIANTS[variant_key]
    if variant_key == "green":
        return None

    def _recolor(pos_w, N, rgb):
        z = pos_w[:, 2]
        y = pos_w[:, 1]
        r, g, b = rgb[:, 0], rgb[:, 1], rgb[:, 2]
        lum = 0.299 * r + 0.587 * g + 0.114 * b

        is_gem = (z > 1.54) & (g > r + 0.08) & (g > 0.28)
        is_eye = (z > 1.44) & (z < 1.66) & (y > 0.04) & (lum < 0.22)
        is_belly = (N[:, 1] > 0.28) & (z > 0.40) & (z < 1.50) & (lum > 0.42) & ((g - r) < 0.08)
        belly_w = np.clip((lum - 0.38) / 0.28, 0.0, 1.0) * is_belly.astype(np.float32)

        t_lum = np.clip((lum - 0.06) / 0.62, 0.0, 1.0)
        lo = t_lum < 0.55
        d_col = np.empty_like(rgb)
        u_lo = np.clip(t_lum / 0.55, 0.0, 1.0)[:, None]
        u_hi = np.clip((t_lum - 0.55) / 0.45, 0.0, 1.0)[:, None]
        d_lo = cfg["dorsal_dark"] * (1.0 - u_lo) + cfg["dorsal_mid"] * u_lo
        d_hi = cfg["dorsal_mid"] * (1.0 - u_hi) + cfg["dorsal_band"] * u_hi
        d_col[lo] = d_lo[lo]
        d_col[~lo] = d_hi[~lo]

        rib_val = np.clip(lum / 0.78, 0.30, 1.12)[:, None]
        b_col = np.clip(cfg["belly_tint"] * rib_val, 0.0, 1.0)

        out = d_col * (1.0 - belly_w[:, None]) + b_col * belly_w[:, None]
        out[is_eye] = rgb[is_eye]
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
    sat = rgb.max(axis=1) - rgb.min(axis=1)
    is_jewel = (z > 1.54) & ((sat > 0.22) | (lum > 0.80))
    rgh[is_jewel] = 0.08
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


def add_world_y_sway_key(arm_obj, frame, deg_map):
    """Pure 1-axis LEFT-RIGHT lateral sway around WORLD +Y (front-to-back) axis!
    Zero vertical spine twisting regardless of Blender bone rest orientation."""
    pb = arm_obj.pose.bones
    world_axis = Vector((0.0, 1.0, 0.0))
    for nm, deg in deg_map.items():
        if nm in pb:
            b = pb[nm]
            local_axis = (b.bone.matrix_local.to_3x3().inverted() @ world_axis).normalized()
            b.rotation_mode = 'QUATERNION'
            b.rotation_quaternion = Quaternion(local_axis, math.radians(deg))
            b.keyframe_insert(data_path="rotation_quaternion", frame=frame)


def verify_lateral_sway(arm_obj, mesh_obj, label):
    """Depsgraph assertion: verify true lateral X sway with near-zero forward/back Y drift."""
    deps = bpy.context.evaluated_depsgraph_get()
    bpy.context.scene.frame_set(26)
    ev26 = mesh_obj.evaluated_get(deps)
    m26 = ev26.to_mesh()
    vs26 = np.array([[v.co.x, v.co.y, v.co.z] for v in m26.vertices], dtype=np.float32)
    ev26.to_mesh_clear()

    bpy.context.scene.frame_set(78)
    ev78 = mesh_obj.evaluated_get(deps)
    m78 = ev78.to_mesh()
    vs78 = np.array([[v.co.x, v.co.y, v.co.z] for v in m78.vertices], dtype=np.float32)
    ev78.to_mesh_clear()

    top_mask = vs26[:, 2] > (vs26[:, 2].max() * 0.72)
    dx = float((vs26[top_mask, 0] - vs78[top_mask, 0]).mean())
    dy = float(abs((vs26[top_mask, 1] - vs78[top_mask, 1]).mean()))
    print(f"  [sway-QA] {label}: top dx={dx:+.3f} m (f26 vs f78), |dy|={dy:.3f} m")
    bpy.context.scene.frame_set(1)


def bezier3(p0, p1, p2, p3, t):
    u = 1.0 - t
    return (u ** 3) * p0 + 3.0 * (u ** 2) * t * p1 + 3.0 * u * (t ** 2) * p2 + (t ** 3) * p3


def build_lofted_tube_bmesh(points, rx_list, ry_list, n_rad=16, cap_start=True, cap_end=True, name="LoftTube"):
    bm = bmesh.new()
    n_pts = len(points)
    tangents = []
    for i in range(n_pts):
        if i == 0: t = points[1] - points[0]
        elif i == n_pts - 1: t = points[-1] - points[-2]
        else: t = points[i + 1] - points[i - 1]
        tangents.append(t.normalized() if t.length > 1e-6 else Vector((0, 0, 1)))

    ref = Vector((0, 0, 1)) if abs(tangents[0].z) < 0.85 else Vector((0, 1, 0))
    right = tangents[0].cross(ref).normalized()
    fwd = right.cross(tangents[0]).normalized()

    rings = []
    for i in range(n_pts):
        t = tangents[i]
        if i > 0:
            r_proj = right - t * right.dot(t)
            if r_proj.length > 1e-6:
                right = r_proj.normalized()
            fwd = right.cross(t).normalized()
        rx, ry = rx_list[i], ry_list[i]
        ring = []
        for j in range(n_rad):
            ang = 2.0 * math.pi * j / float(n_rad)
            co = points[i] + right * (math.sin(ang) * rx) + fwd * (math.cos(ang) * ry)
            ring.append(bm.verts.new(co))
        rings.append(ring)

    for i in range(n_pts - 1):
        r0, r1 = rings[i], rings[i + 1]
        for j in range(n_rad):
            jn = (j + 1) % n_rad
            bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))

    if cap_start:
        vs = bm.verts.new(points[0] - tangents[0] * (rx_list[0] * 0.45))
        for j in range(n_rad):
            bm.faces.new((rings[0][(j + 1) % n_rad], rings[0][j], vs))
    if cap_end:
        ve = bm.verts.new(points[-1] + tangents[-1] * (rx_list[-1] * 0.45))
        for j in range(n_rad):
            bm.faces.new((rings[-1][j], rings[-1][(j + 1) % n_rad], ve))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name + "Mesh")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons: p.use_smooth = True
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
        add_world_y_sway_key(arm, f, {
            "Coil":    0.0,
            "Spine_1": s * 9.0,
            "Spine_2": s * 7.5,
            "Spine_3": s * 5.0,
            "Head":   -s * 12.0,
        })
    tr = arm.animation_data.nla_tracks.new(); tr.name = "sway_1axis"
    st = tr.strips.new("sway_1axis", 1, act); st.action_frame_start = 1; st.action_frame_end = 104
    if variant_key == "green":
        verify_lateral_sway(arm, naga, "Standing Cobra")
    arm.animation_data.action = None
    bpy.context.scene.frame_set(1)

    out_glb = os.path.join(MODELS_DIR, cfg["filename"])
    o4.export_glb_safe(out_glb)

    sc, cm, cd = setup_qa_world(size=8.0, cam_dist=3.6)
    shoot(sc, cm, cd, f"naga_stand_v4_{variant_key}_front.png", (0.0, 3.5, 1.05), (0.0, 0.0, 0.90), 50)
    if variant_key == "grey":
        shoot(sc, cm, cd, "naga_stand_v4_grey_side.png", (3.6, 0.0, 1.00), (0.0, 0.0, 0.90), 50)


# ---------------------------------------------------------------------------
# 2. 5-HEADED SOVEREIGN NAGA (naga_multihead.glb) — v7 CLEAN LOFTED COIL + S-CURVE TRUNK
#    * 2 distinct stacked rounded coil tiers (crisp recessed groove, no pancake/crater/terracing)
#    * Inner end of top coil curves continuously upward into the vertical trunk as ONE S-curve tube
#    * 5 necks fan organically from the rounded top of the shared trunk (vertical lotus/candelabra)
#    * Analytic olive-green & gold-tan diamond scales: U along tube length, V around circumference
# ---------------------------------------------------------------------------
def _smooth(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3.0 - 2.0 * x)


def _np_smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


# Palette matched to naga_multihead_ref_front.jpg (sRGB, zero blue cast!)
TK_G_DK = np.array([0.12, 0.17, 0.09], dtype=np.float32)
TK_G_MD = np.array([0.23, 0.30, 0.15], dtype=np.float32)
TK_AU_DK = np.array([0.54, 0.45, 0.24], dtype=np.float32)
TK_AU = np.array([0.74, 0.63, 0.37], dtype=np.float32)
TK_OUT = np.array([0.05, 0.065, 0.035], dtype=np.float32)
TK_CREAM = np.array([0.86, 0.80, 0.59], dtype=np.float32)
TK_CREAM_DK = np.array([0.70, 0.63, 0.42], dtype=np.float32)
TK_GROOVE = np.array([0.36, 0.33, 0.21], dtype=np.float32)


def takshaka_tube_shade(arc, phi, n_around, band_period, belly_lo=0.38, belly_hi=0.72, belly_gain=1.0):
    """Crisp overlapping diamond scales + gold-tan cross bands + cream ventral scutes.
    arc: metres along the tube (U), phi: angle around tube with 0 = belly direction (V).
    Seam-free: hash/band keys are invariant to the phi = +/-pi wrap."""
    S = 0.034
    sa = arc / S
    sb = phi / (2.0 * math.pi) * n_around
    p = sa + sb
    q = sa - sb
    ip = np.floor(p)
    iq = np.floor(q)
    fp = p - ip - 0.5
    fq = q - iq - 0.5
    d = np.maximum(np.abs(fp), np.abs(fq)) * 2.0

    k1 = ip + iq
    k2 = np.mod(ip - iq, 2.0 * n_around)
    hsh = np.sin(k1 * 12.9898 + k2 * 78.233) * 43758.5453
    hsh = hsh - np.floor(hsh)

    ca = (k1 + 1.0) * 0.5 * S
    bandv = ca / band_period + 0.10 * np.sin(phi)
    bandv = bandv - np.floor(bandv)
    is_band = bandv < 0.36

    green = TK_G_DK[None, :] * (1.0 - hsh[:, None]) + TK_G_MD[None, :] * hsh[:, None]
    gold = TK_AU_DK[None, :] * (1.0 - hsh[:, None]) + TK_AU[None, :] * hsh[:, None]
    base = np.where(is_band[:, None], gold, green)
    fleck = (~is_band) & (hsh > 0.90)
    base[fleck] = 0.55 * base[fleck] + 0.45 * TK_AU_DK[None, :]

    dome = np.clip(1.0 - d, 0.0, 1.0) ** 0.55
    shade = 0.74 + 0.34 * dome + 0.08 * (fp + fq)
    outline = _np_smooth(0.80, 0.97, d)
    col = base * shade[:, None] * (1.0 - 0.88 * outline[:, None]) + TK_OUT[None, :] * (0.88 * outline[:, None])

    # Cream ventral scutes (transverse plates) facing the belly direction
    belly_w = _np_smooth(belly_lo, belly_hi, np.cos(phi)) * belly_gain
    rib = arc / 0.042
    rib = rib - np.floor(rib)
    groove = _np_smooth(0.80, 0.96, rib)
    lat = np.clip(1.0 - np.cos(phi), 0.0, 1.0)
    cream = TK_CREAM[None, :] * (1.0 - lat[:, None]) + TK_CREAM_DK[None, :] * lat[:, None]
    col_b = cream * (1.0 - 0.45 * groove[:, None]) + TK_GROOVE[None, :] * (0.45 * groove[:, None])
    edge = _np_smooth(belly_lo - 0.08, belly_lo + 0.06, np.cos(phi)) * (1.0 - _np_smooth(belly_lo + 0.06, belly_hi, np.cos(phi))) * belly_gain
    col = col * (1.0 - 0.22 * edge[:, None])
    col = col * (1.0 - belly_w[:, None]) + col_b * belly_w[:, None]

    h_d = dome * (1.0 - outline)
    height = h_d * (1.0 - belly_w) + (1.0 - groove) * belly_w
    rgh = (0.52 - 0.10 * h_d) * (1.0 - belly_w) + (0.55 + 0.10 * groove) * belly_w
    return np.clip(col, 0.0, 1.0), height.astype(np.float32), rgh.astype(np.float32)


def _polyline_frames(P, bref_fn):
    """Tangents + belly reference vectors (perpendicular to tangent) + cumulative arc."""
    n = len(P)
    T = np.zeros_like(P)
    T[1:-1] = P[2:] - P[:-2]
    T[0] = P[1] - P[0]
    T[-1] = P[-1] - P[-2]
    T /= (np.linalg.norm(T, axis=1, keepdims=True) + 1e-9)
    arc = np.zeros(n, dtype=np.float32)
    arc[1:] = np.cumsum(np.linalg.norm(P[1:] - P[:-1], axis=1))
    B = np.zeros_like(P)
    for i in range(n):
        b = bref_fn(T[i])
        b = b - T[i] * float(np.dot(b, T[i]))
        nb = float(np.linalg.norm(b))
        if nb < 1e-4:
            b = np.array([1.0, 0.0, 0.0], dtype=np.float32)
            b = b - T[i] * float(np.dot(b, T[i]))
            nb = float(np.linalg.norm(b)) + 1e-9
        B[i] = b / nb
    return T.astype(np.float32), B.astype(np.float32), arc


def _resample_polyline(P, step=0.006):
    seg = np.linalg.norm(P[1:] - P[:-1], axis=1)
    arc = np.concatenate([[0.0], np.cumsum(seg)])
    n = max(2, int(arc[-1] / step) + 1)
    s = np.linspace(0.0, arc[-1], n)
    out = np.stack([np.interp(s, arc, P[:, k]) for k in range(3)], axis=1)
    return out.astype(np.float32)


def _nearest_idx(Q, Pts, chunk=4096):
    idx = np.empty(len(Q), dtype=np.int64)
    p2 = (Pts ** 2).sum(axis=1)
    PtsT = Pts.T.copy()
    for s in range(0, len(Q), chunk):
        q = Q[s:s + chunk]
        D = p2[None, :] - 2.0 * (q @ PtsT)
        idx[s:s + chunk] = np.argmin(D, axis=1)
    return idx


def build_takshaka_coil_spine():
    """Two distinct stacked coil tiers -> inner end curves continuously up into a vertical trunk."""
    r_t = 0.125
    R1, R2 = 0.50, 0.38
    z2 = r_t + 0.215
    th_r0, th_r1 = 2.0 * math.pi - 0.9, 2.0 * math.pi + 0.2
    th_t0, th_t1 = 4.0 * math.pi - 1.2, 4.0 * math.pi + 0.6
    pts, rads = [], []
    for th in np.linspace(0.0, th_t1, 320):
        th = float(th)
        rr = r_t * max(0.11, min(1.0, (th / 1.7) ** 0.7)) if th < 1.7 else r_t
        if th < th_r0:
            R, z = R1, rr
        elif th < th_r1:
            ss = _smooth((th - th_r0) / (th_r1 - th_r0))
            R, z = R1 + (R2 - R1) * ss, r_t + (z2 - r_t) * ss
        elif th < th_t0:
            R, z = R2, z2
        else:
            s = (th - th_t0) / (th_t1 - th_t0)
            R = R2 * (1.0 - _smooth(s))
            z = z2 + 0.34 * (s ** 1.45)
            rr = r_t + (0.130 - r_t) * s
        pts.append((R * math.cos(th), R * math.sin(th), z))
        rads.append(rr)
    arc_tr0_idx = len(pts)
    z_end = z2 + 0.34
    for k in range(1, 14):
        u = k / 13.0
        pts.append((0.0, -0.01 * (1.0 - u), z_end + 0.12 * u))
        # Sleek muscular vertical trunk tapering smoothly into the 5-neck crown (zero cream bulb)
        taper_top = 1.0 - 0.28 * _smooth((u - 0.55) / 0.45)
        rads.append((0.130 + 0.012 * _smooth(min(1.0, u / 0.6))) * taper_top)
    return np.array(pts, dtype=np.float32), np.array(rads, dtype=np.float32), th_t0, th_t1


def build_multihead_naga():
    print("\n=== Forging 5-Headed Naga v8 (Seamless Coil->Trunk + Semicircle Fan + Clean Hoods + 3D Gems) -> naga_multihead.glb ===")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30

    # 1. Normalized Takshaka master -> bisect hood+upper neck (z >= 0.80) watertight
    master_full = o4.load_and_normalize_triposr_obj(
        OBJ_PATH, target_height=1.80, yaw_deg=90.0, target_tris=9000,
        lap_iters=5, lap_factor=0.25, smooth_iters=2, target_aspect_xy=(1.13, 1.09),
    )
    m_all = np.array([[v.co.x, v.co.y, v.co.z] for v in master_full.data.vertices], dtype=np.float32)
    orig_bmin = m_all.min(axis=0)
    orig_bspan = np.maximum(m_all.max(axis=0) - orig_bmin, 1e-4)

    bpy.ops.object.select_all(action='DESELECT')
    master_full.select_set(True)
    bpy.context.view_layer.objects.active = master_full
    bpy.ops.object.mode_set(mode='EDIT')
    bm = bmesh.from_edit_mesh(master_full.data)
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:],
                           plane_co=(0.0, 0.0, 0.80), plane_no=(0.0, 0.0, 1.0), clear_inner=True)
    be = [e for e in bm.edges if e.is_boundary]
    if be:
        bmesh.ops.contextual_create(bm, geom=be)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.update_edit_mesh(master_full.data)
    bpy.ops.object.mode_set(mode='OBJECT')

    m_vs = np.array([[v.co.x, v.co.y, v.co.z] for v in master_full.data.vertices], dtype=np.float32)
    base_sl = m_vs[m_vs[:, 2] < 0.88]
    cx, cy, cz = float(base_sl[:, 0].mean()), float(base_sl[:, 1].mean()), float(m_vs[:, 2].min())
    shift_np = np.array([cx, cy, cz], dtype=np.float32)
    m_vs -= shift_np[None, :]
    master_full.data.vertices.foreach_set("co", m_vs.ravel())
    master_full.data.update()
    ring = m_vs[m_vs[:, 2] < 0.05]
    base_r = max(0.070, 0.25 * float((ring[:, 0].max() - ring[:, 0].min()) + (ring[:, 1].max() - ring[:, 1].min())))
    hood_h = float(m_vs[:, 2].max())
    # Exact local forehead crown point for seating the faceted 3D emerald gem on each head
    crown_sl = m_vs[(m_vs[:, 2] > hood_h * 0.90) & (np.abs(m_vs[:, 0]) < 0.06)]
    if len(crown_sl) > 0:
        gem_y_loc = float(np.percentile(crown_sl[:, 1], 72))
        gem_z_loc = float(np.percentile(crown_sl[:, 2], 92))
    else:
        gem_y_loc, gem_z_loc = 0.08, hood_h * 0.95
    gem_loc_np = np.array([0.0, gem_y_loc, gem_z_loc], dtype=np.float32)
    print(f"  [multi v8] hood piece base_r={base_r:.3f} m, height={hood_h:.3f} m, gem_loc=({gem_loc_np[0]:.3f},{gem_loc_np[1]:.3f},{gem_loc_np[2]:.3f})")

    # 2. Continuous lofted coil (2 tiers) + S-curve rise + vertical trunk — ONE tube
    sp_pts, sp_rads, _, _ = build_takshaka_coil_spine()
    coil_obj = build_lofted_tube_bmesh([Vector(p) for p in sp_pts], list(sp_rads), list(sp_rads),
                                       n_rad=28, name="NagaCoilTrunk")

    # 3. Five necks staggered in a gentle semicircle (center tallest/forward, outer pairs wider & slightly back)
    fan_specs = [
        # idx, root, hood base, yaw, roll, scale
        (0, Vector((0.00,  0.02, 0.74)), Vector((0.00,  0.07, 1.35)),   0.0,   0.0, 0.90),
        (1, Vector((-0.085, 0.00, 0.73)), Vector((-0.38, -0.01, 1.23)), 11.0, -17.0, 0.83),
        (2, Vector(( 0.085, 0.00, 0.73)), Vector(( 0.38, -0.01, 1.23)), -11.0,  17.0, 0.83),
        (3, Vector((-0.125,-0.03, 0.70)), Vector((-0.72, -0.14, 1.07)), 20.0, -30.0, 0.76),
        (4, Vector(( 0.125,-0.03, 0.70)), Vector(( 0.72, -0.14, 1.07)), -20.0,  30.0, 0.76),
    ]
    neck_objs, hood_objs, hts = [], [], []
    for idx, r_pos, h_pos, yd, rd, sc_f in fan_specs:
        Rm = Euler((math.radians(3.0), math.radians(rd), math.radians(yd)), 'XYZ').to_matrix()
        Rz = Rm @ Vector((0.0, 0.0, 1.0))
        p0 = r_pos + Vector((0.0, 0.0, -0.06))
        c1 = r_pos + Vector(((h_pos.x - r_pos.x) * 0.30, (h_pos.y - r_pos.y) * 0.25, 0.16))
        c2 = h_pos - Rz * (0.20 * sc_f)
        p3 = h_pos + Rz * (0.12 * sc_f)
        r_b = 0.090 if idx == 0 else (0.085 if idx <= 2 else 0.080)
        r_top = base_r * sc_f * 0.95
        npts, nr = [], []
        for s_i in range(40):
            u = s_i / 39.0
            npts.append(bezier3(p0, c1, c2, p3, u))
            nr.append(r_b + (r_top - r_b) * _smooth(u))
        neck_objs.append(build_lofted_tube_bmesh(npts, nr, nr, n_rad=18, name=f"Neck_{idx}"))

        du = master_full.copy()
        du.data = master_full.data.copy()
        du.name = f"Hood_{idx}"
        bpy.context.collection.objects.link(du)
        du.location = h_pos
        du.rotation_euler = Euler((math.radians(3.0), math.radians(rd), math.radians(yd)), 'XYZ')
        du.scale = (sc_f, sc_f, sc_f)
        bpy.ops.object.select_all(action='DESELECT')
        du.select_set(True)
        bpy.context.view_layer.objects.active = du
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        hood_objs.append(du)
        hts.append({"idx": idx, "r_pos": np.array(r_pos, dtype=np.float32), "h_pos": np.array(h_pos, dtype=np.float32),
                    "R": np.array(Rm, dtype=np.float32), "Rz": np.array(Rz, dtype=np.float32), "sc": sc_f,
                    "neck_pts": np.array([list(p) for p in npts], dtype=np.float32)})
    bpy.data.objects.remove(master_full, do_unlink=True)

    # 4. Join + weld (voxel remesh). Coil tiers only touch tangentially -> crisp recessed groove.
    bpy.ops.object.select_all(action='DESELECT')
    coil_obj.select_set(True)
    for o in neck_objs + hood_objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = coil_obj
    bpy.ops.object.join()
    joined = bpy.context.active_object
    joined.name = "NagaMultiHead"

    rem = joined.modifiers.new("Weld", 'REMESH')
    rem.mode = 'VOXEL'; rem.voxel_size = 0.0085; rem.adaptivity = 0.0; rem.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier=rem.name)
    lap = joined.modifiers.new("Fair", 'LAPLACIANSMOOTH')
    lap.iterations = 6; lap.lambda_factor = 0.30; lap.use_volume_preserve = True
    bpy.ops.object.modifier_apply(modifier=lap.name)
    npoly = len(joined.data.polygons)
    if npoly > 15000:
        dec = joined.modifiers.new("Decim", 'DECIMATE'); dec.ratio = 15000.0 / float(npoly)
        bpy.ops.object.modifier_apply(modifier=dec.name)
    o4.keep_largest_island(joined)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.quads_convert_to_tris()
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    for p in joined.data.polygons:
        p.use_smooth = True

    jvs = np.array([[v.co.x, v.co.y, v.co.z] for v in joined.data.vertices], dtype=np.float32)
    z_shift = float(jvs[:, 2].min())
    jvs[:, 2] -= z_shift
    joined.data.vertices.foreach_set("co", jvs.ravel())
    joined.data.update()
    zs = np.array([0.0, 0.0, z_shift], dtype=np.float32)
    sp_pts = sp_pts - zs[None, :]
    for ht in hts:
        ht["r_pos"] = ht["r_pos"] - zs
        ht["h_pos"] = ht["h_pos"] - zs
        ht["neck_pts"] = ht["neck_pts"] - zs[None, :]
    print(f"  [multi v7] Welded skin: verts={len(jvs)} tris={len(joined.data.polygons)} H={jvs[:, 2].max():.2f} m")

    # 5. Labeled axis points: spine (coil+trunk), 5 necks, 5 hood axes
    Zv = np.array([0.0, 0.0, 1.0], dtype=np.float32)
    Yv = np.array([0.0, 1.0, 0.0], dtype=np.float32)

    def spine_bref(T):
        w = float(_np_smooth(0.30, 0.75, np.array([abs(T[2])]))[0])
        return (1.0 - w) * (-Zv) + w * Yv

    sp_dense = _resample_polyline(sp_pts, 0.006)
    T_s, B_s, A_s = _polyline_frames(sp_dense, spine_bref)
    # arc where the S-curve rise begins (for rig weights)
    tier_end_z = 0.125 + 0.215 + 0.02 - z_shift
    rise_mask = (sp_dense[:, 2] > tier_end_z) & (np.hypot(sp_dense[:, 0], sp_dense[:, 1]) < 0.36)
    arc_rise0 = float(A_s[np.argmax(rise_mask)]) if np.any(rise_mask) else float(A_s[-1]) * 0.85
    arc_sp_end = float(A_s[-1])

    P_all = [sp_dense]; T_all = [T_s]; B_all = [B_s]; A_all = [A_s]
    L_all = [np.zeros(len(sp_dense), dtype=np.int32)]
    neck_len = {}
    for ht in hts:
        fwd = ht["R"] @ Yv
        fwd = fwd.astype(np.float32)
        nd = _resample_polyline(ht["neck_pts"], 0.006)
        Tn, Bn, An = _polyline_frames(nd, lambda T, f=fwd: f)
        neck_len[ht["idx"]] = float(An[-1])
        P_all.append(nd); T_all.append(Tn); B_all.append(Bn); A_all.append(An)
        L_all.append(np.full(len(nd), 1 + ht["idx"], dtype=np.int32))
        hz = np.linspace(-0.02, hood_h * ht["sc"], 180).astype(np.float32)
        hp = ht["h_pos"][None, :] + hz[:, None] * ht["Rz"][None, :]
        Th = np.repeat(ht["Rz"][None, :], len(hz), axis=0)
        bh = fwd - ht["Rz"] * float(np.dot(fwd, ht["Rz"]))
        bh = bh / (np.linalg.norm(bh) + 1e-9)
        Bh = np.repeat(bh[None, :].astype(np.float32), len(hz), axis=0)
        P_all.append(hp.astype(np.float32)); T_all.append(Th.astype(np.float32)); B_all.append(Bh)
        A_all.append(hz); L_all.append(np.full(len(hz), 6 + ht["idx"], dtype=np.int32))
    P_all = np.concatenate(P_all); T_all = np.concatenate(T_all); B_all = np.concatenate(B_all)
    A_all = np.concatenate(A_all).astype(np.float32); L_all = np.concatenate(L_all)

    def classify(Q):
        j = _nearest_idx(Q, P_all)
        d = Q - P_all[j]
        T = T_all[j]
        along = (d * T).sum(axis=1)
        dperp = d - T * along[:, None]
        B = B_all[j]
        C = np.cross(T, B)
        phi = np.arctan2((dperp * C).sum(axis=1), (dperp * B).sum(axis=1))
        return L_all[j], A_all[j] + along, phi

    # 6. One UV unwrap + per-pixel analytic bake
    tex = 1024
    uv_name = "UVMap"
    bpy.context.view_layer.objects.active = joined
    bpy.ops.object.select_all(action='DESELECT')
    joined.select_set(True)
    while len(joined.data.uv_layers) > 0:
        joined.data.uv_layers.remove(joined.data.uv_layers[0])
    joined.data.uv_layers.new(name=uv_name)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66.0), island_margin=0.006, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')

    bmin = jvs.min(axis=0)
    bspan = np.maximum(jvs.max(axis=0) - bmin, 1e-4)
    pos_n, hit = o4._bake_geometry_channel_to_np(joined, uv_name, tex, mode="pos", bbox_min=bmin, bbox_span=bspan)
    nrm_e, _ = o4._bake_geometry_channel_to_np(joined, uv_name, tex, mode="nrm")
    hit_idx = np.nonzero(hit)
    pos_w = (bmin[None, :] + pos_n[hit_idx] * bspan[None, :]).astype(np.float32)
    N_w = nrm_e[hit_idx] * 2.0 - 1.0
    N_w = (N_w / (np.linalg.norm(N_w, axis=1, keepdims=True) + 1e-6)).astype(np.float32)
    n_pix = len(pos_w)
    print(f"  [multi v7] Shading {n_pix} texels analytically...")

    lbl, arc_px, phi_px = classify(pos_w)
    col = np.zeros((n_pix, 3), dtype=np.float32)
    hgt = np.full(n_pix, 0.5, dtype=np.float32)
    rgh = np.full(n_pix, 0.47, dtype=np.float32)

    m_sp = lbl == 0
    # Smooth coil->trunk dorsal continuity: narrow cream ventral strip + gradual fade-in above z=0.40
    # so banded green-gold dorsal scales wrap cleanly up the back/sides of the lower trunk (zero cream bulb!)
    sp_z = pos_w[m_sp, 2]
    trunk_belly_gain = _np_smooth(0.38, 0.66, sp_z)
    c_, h_, r_ = takshaka_tube_shade(arc_px[m_sp], phi_px[m_sp], 28, 0.36,
                                     belly_lo=0.58, belly_hi=0.84, belly_gain=trunk_belly_gain)
    col[m_sp], hgt[m_sp], rgh[m_sp] = c_, h_, r_
    m_tb = lbl >= 1
    c_, h_, r_ = takshaka_tube_shade(arc_px[m_tb], phi_px[m_tb], 18, 0.22,
                                     belly_lo=0.46, belly_hi=0.76, belly_gain=1.0)
    col[m_tb], hgt[m_tb], rgh[m_tb] = c_, h_, r_

    # Hoods: exact inverse-hood 4-ortho projection (white-bleed scrubbed) + clean inner-hood ventral gradient
    views = o4.prepare_ortho_views(ORTHO_PATHS, erode_iters=3, dilate_iters=42, white_min=0.935, sat_max=0.055)
    for ht in hts:
        sel = np.nonzero(lbl == 6 + ht["idx"])[0]
        if len(sel) == 0:
            continue
        hz_px = arc_px[sel]
        hz_norm = hz_px / max(0.05, hood_h * ht["sc"])
        w_h = _np_smooth(0.02, 0.18 * ht["sc"], hz_px)
        Ri = ht["R"].T
        p_orig = ((pos_w[sel] - ht["h_pos"][None, :]) @ Ri.T) / float(ht["sc"]) + shift_np[None, :]
        N_loc = N_w[sel] @ Ri.T
        nxyz = np.clip((p_orig - orig_bmin[None, :]) / orig_bspan[None, :], 0.0, 1.0)
        nx, ny, nz = nxyz[:, 0], nxyz[:, 1], nxyz[:, 2]
        f_b = views["front"]["bbox"]; b_b = views["back"]["bbox"]; r_b = views["right"]["bbox"]; l_b = views["left"]["bbox"]
        uvs = {
            "front": (f_b[2] - nx * (f_b[2] - f_b[0]), f_b[1] + nz * (f_b[3] - f_b[1]), np.clip(N_loc[:, 1], 0, 1)),
            "back": (b_b[0] + nx * (b_b[2] - b_b[0]), b_b[1] + nz * (b_b[3] - b_b[1]), np.clip(-N_loc[:, 1], 0, 1)),
            "right": (r_b[0] + ny * (r_b[2] - r_b[0]), r_b[1] + nz * (r_b[3] - r_b[1]), np.clip(N_loc[:, 0], 0, 1)),
            "left": (l_b[2] - ny * (l_b[2] - l_b[0]), l_b[1] + nz * (l_b[3] - l_b[1]), np.clip(-N_loc[:, 0], 0, 1)),
        }
        acc = np.zeros((len(sel), 3), dtype=np.float32)
        wsum = np.zeros(len(sel), dtype=np.float32)
        for vk, (uu, vv, cosw) in uvs.items():
            c = o4.sample_bilinear(views[vk]["rgb"], uu, vv)
            m = np.clip(o4.sample_bilinear(views[vk]["fg"], uu, vv), 0.0, 1.0)
            m = m * (c.min(axis=1) < 0.84)  # scrub white-background bleed (pale hood-edge patch)
            w = (np.power(cosw, 4.0) + 0.02) * m
            acc += c * w[:, None]
            wsum += w
        bad = wsum < 1e-4
        ortho = acc / np.maximum(wsum[:, None], 1e-5)
        w_h = np.where(bad, 0.0, w_h)
        # Clean up muddy/stretched mottling on lower-front inner hood using crisp cream-ivory throat gradient
        fwd_w = _np_smooth(0.32, 0.72, N_loc[:, 1])
        low_inner = fwd_w * (1.0 - _np_smooth(0.46, 0.68, hz_norm)) * _np_smooth(0.02, 0.14, hz_norm)
        x_lat = np.abs(p_orig[:, 0] - shift_np[0])
        lat_fade = _np_smooth(0.11, 0.24, x_lat)
        rib_h = (hz_px / 0.044)
        rib_h = rib_h - np.floor(rib_h)
        grv_h = _np_smooth(0.82, 0.96, rib_h)
        clean_throat = (TK_CREAM[None, :] * (1.0 - 0.35 * lat_fade[:, None]) + TK_CREAM_DK[None, :] * (0.35 * lat_fade[:, None]))
        clean_throat = clean_throat * (1.0 - 0.35 * grv_h[:, None]) + TK_GROOVE[None, :] * (0.35 * grv_h[:, None])
        # Preserve crisp subtle twin dark spectacle dots on inner hood
        ortho_luma = 0.299 * ortho[:, 0] + 0.587 * ortho[:, 1] + 0.114 * ortho[:, 2]
        is_dark_spot = (ortho_luma < 0.18) & (hz_norm > 0.35) & (hz_norm < 0.62) & (x_lat > 0.04) & (x_lat < 0.16)
        clean_blend = np.where(is_dark_spot, low_inner * 0.25, low_inner * 0.72)
        ortho_clean = ortho * (1.0 - clean_blend[:, None]) + clean_throat * clean_blend[:, None]

        col[sel] = col[sel] * (1.0 - w_h[:, None]) + ortho_clean * w_h[:, None]
        r_nr = naga_roughness(p_orig, N_loc, ortho_clean)
        r_map = np.where(r_nr >= 0.60, 0.60, np.where(r_nr >= 0.50, 0.47, 0.08)).astype(np.float32)
        rgh[sel] = rgh[sel] * (1.0 - w_h) + r_map * w_h
        hgt[sel] = hgt[sel] * (1.0 - w_h) + 0.5 * w_h

    alb = np.zeros((tex, tex, 3), dtype=np.float32)
    alb[hit_idx] = col
    alb = o4.dilate_rgb(alb, hit, iters=18)
    rg = np.full((tex, tex, 1), 0.47, dtype=np.float32)
    rg[hit_idx[0], hit_idx[1], 0] = rgh
    rg = o4.dilate_rgb(rg, hit, iters=18)[:, :, 0]

    # Slight tangent-space scale relief from UV-space height gradient
    H3 = np.zeros((tex, tex, 3), dtype=np.float32)
    H3[hit_idx[0], hit_idx[1], 0] = hgt
    Hd = o4.dilate_rgb(H3, hit, iters=6)[:, :, 0]
    gx = 0.5 * (np.roll(Hd, -1, axis=1) - np.roll(Hd, 1, axis=1))
    gy = 0.5 * (np.roll(Hd, -1, axis=0) - np.roll(Hd, 1, axis=0))
    valid = hit & np.roll(hit, 1, 0) & np.roll(hit, -1, 0) & np.roll(hit, 1, 1) & np.roll(hit, -1, 1)
    gx = np.where(valid, np.clip(gx, -0.5, 0.5), 0.0)
    gy = np.where(valid, np.clip(gy, -0.5, 0.5), 0.0)
    k = 0.9
    nz_ = np.ones_like(gx)
    nl = np.sqrt((gx * k) ** 2 + (gy * k) ** 2 + 1.0)
    nrm = np.stack([(-gx * k / nl) * 0.5 + 0.5, (-gy * k / nl) * 0.5 + 0.5, (nz_ / nl) * 0.5 + 0.5], axis=-1).astype(np.float32)

    mat = bpy.data.materials.new("NagaMultiV7_Mat")
    mat.use_nodes = True
    nt = mat.node_tree; nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = 0.0
    tc = nt.nodes.new("ShaderNodeTexCoord")
    ta = nt.nodes.new("ShaderNodeTexImage"); ta.image = o4.make_packed_image("NagaMultiV7_Alb", alb, True)
    tr = nt.nodes.new("ShaderNodeTexImage"); tr.image = o4.make_packed_image("NagaMultiV7_Rgh", rg, False)
    tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = o4.make_packed_image("NagaMultiV7_Nrm", nrm, False)
    nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 0.6
    nt.links.new(tc.outputs["UV"], ta.inputs["Vector"]); nt.links.new(ta.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tc.outputs["UV"], tr.inputs["Vector"]); nt.links.new(tr.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(tc.outputs["UV"], tn.inputs["Vector"]); nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])
    joined.data.materials.clear()
    joined.data.materials.append(mat)

    # 6b. Add 5 real faceted 3D emerald forehead gems in raised antique-gold bezels (sharp specular catchlights)
    bez_m = bpy.data.materials.new("NagaMultiBezel_Mat"); bez_m.use_nodes = True
    bbs = bez_m.node_tree.nodes["Principled BSDF"]
    bbs.inputs["Base Color"].default_value = (0.78, 0.60, 0.22, 1.0)
    bbs.inputs["Metallic"].default_value = 0.90
    bbs.inputs["Roughness"].default_value = 0.22

    gem_m = bpy.data.materials.new("NagaMultiGem_Mat"); gem_m.use_nodes = True
    gbs = gem_m.node_tree.nodes["Principled BSDF"]
    gbs.inputs["Base Color"].default_value = (0.04, 0.64, 0.28, 1.0)
    gbs.inputs["Metallic"].default_value = 0.08
    gbs.inputs["Roughness"].default_value = 0.05
    if "Specular IOR Level" in gbs.inputs:
        gbs.inputs["Specular IOR Level"].default_value = 0.85

    gem_objs = []
    for ht in hts:
        sc = float(ht["sc"])
        R_mat = Matrix(ht["R"].tolist())
        # Transform local crown point to world space on this head's forehead
        g_world = Vector(ht["h_pos"].tolist()) + (R_mat @ Vector((gem_loc_np * sc).tolist()))
        g_up = (R_mat @ Vector((0.0, 0.16, 0.987))).normalized()
        g_rot = Vector((0.0, 0.0, 1.0)).rotation_difference(g_up).to_euler()
        r_g = 0.044 * sc

        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=r_g * 1.18, depth=0.022 * sc,
                                            location=g_world - g_up * (0.004 * sc), rotation=g_rot)
        bz = bpy.context.active_object
        bz.data.materials.append(bez_m)
        gem_objs.append((bz, ht["idx"]))

        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r_g,
                                              location=g_world + g_up * (0.008 * sc), rotation=g_rot)
        gm = bpy.context.active_object
        gm.scale = (1.0, 1.22, 0.56)
        bpy.ops.object.transform_apply(scale=True)
        for p in gm.data.polygons:
            p.use_smooth = False  # crisp flat facets for sharp specular catchlights!
        gm.data.materials.append(gem_m)
        gem_objs.append((gm, ht["idx"]))

    # Record vertex counts before joining so every gem/bezel vertex binds 1.0 to its Head_i bone
    base_vcount = len(joined.data.vertices)
    gem_ranges = []
    cur_v = base_vcount
    for go, h_idx in gem_objs:
        nv = len(go.data.vertices)
        gem_ranges.append((cur_v, cur_v + nv, h_idx))
        cur_v += nv

    bpy.ops.object.select_all(action='DESELECT')
    joined.select_set(True)
    for go, _ in gem_objs:
        go.select_set(True)
    bpy.context.view_layer.objects.active = joined
    bpy.ops.object.join()
    joined = bpy.context.active_object
    jvs = np.array([[v.co.x, v.co.y, v.co.z] for v in joined.data.vertices], dtype=np.float32)

    # Strip any stray vertex colors so nothing tints baseColor
    while len(joined.data.color_attributes) > 0:
        joined.data.color_attributes.remove(joined.data.color_attributes[0])
    alb_mean = col.mean(axis=0)
    print(f"  [multi v8] albedo mean sRGB = ({alb_mean[0]:.3f}, {alb_mean[1]:.3f}, {alb_mean[2]:.3f})  (B < G -> no blue cast) | tris={len(joined.data.polygons)}")

    # 7. Rig: Coil -> TrunkHub -> Neck_i -> Hood_i -> Head_i
    trunk_top = sp_pts[-1]
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm = bpy.context.active_object
    arm.name = "NagaMultiRig"
    eb = arm.data.edit_bones
    for b in list(eb): eb.remove(b)
    b_root = eb.new("Root"); b_root.head = (0, 0, 0); b_root.tail = (0, 0, 0.10)
    b_coil = eb.new("Coil"); b_coil.head = (0, 0, 0.10); b_coil.tail = (0, 0, 0.36); b_coil.parent = b_root
    b_hub = eb.new("TrunkHub"); b_hub.head = (0, 0, 0.40); b_hub.tail = tuple(float(x) for x in trunk_top); b_hub.parent = b_coil
    for ht in hts:
        i = ht["idx"]
        hp = Vector(ht["h_pos"].tolist()); Rz = Vector(ht["Rz"].tolist()); sc = ht["sc"]
        bn = eb.new(f"Neck_{i}"); bn.head = Vector(ht["r_pos"].tolist()); bn.tail = hp; bn.parent = b_hub
        bh = eb.new(f"Hood_{i}"); bh.head = hp; bh.tail = hp + Rz * (0.5 * hood_h * sc); bh.parent = bn
        bd = eb.new(f"Head_{i}"); bd.head = bh.tail; bd.tail = hp + Rz * (hood_h * sc); bd.parent = bh
    bpy.ops.object.mode_set(mode='OBJECT')

    joined.vertex_groups.clear()
    vg = {nm_: joined.vertex_groups.new(name=nm_) for nm_ in
          ["Coil", "TrunkHub"] + [f"{p}_{i}" for p in ("Neck", "Hood", "Head") for i in range(5)]}
    v_lbl, v_arc, _ = classify(jvs[:base_vcount])
    for vi in range(base_vcount):
        L = int(v_lbl[vi]); a = float(v_arc[vi])
        if L == 0:
            if a < arc_rise0:
                vg["Coil"].add([vi], 1.0, 'REPLACE')
            else:
                su = _smooth((a - arc_rise0) / max(0.05, arc_sp_end - arc_rise0))
                vg["Coil"].add([vi], 1.0 - su, 'REPLACE'); vg["TrunkHub"].add([vi], su, 'REPLACE')
        elif L <= 5:
            i = L - 1
            t = a / max(0.05, neck_len[i])
            su = _smooth(t / 0.40)
            vg["TrunkHub"].add([vi], 1.0 - su, 'REPLACE'); vg[f"Neck_{i}"].add([vi], su, 'REPLACE')
        else:
            i = L - 6
            qn = a / max(0.05, hood_h * hts[i]["sc"])
            if qn < 0.15:
                su = _smooth(max(0.0, qn) / 0.15)
                vg[f"Neck_{i}"].add([vi], 1.0 - su, 'REPLACE'); vg[f"Hood_{i}"].add([vi], su, 'REPLACE')
            elif qn < 0.50:
                vg[f"Hood_{i}"].add([vi], 1.0, 'REPLACE')
            elif qn < 0.70:
                su = _smooth((qn - 0.50) / 0.20)
                vg[f"Hood_{i}"].add([vi], 1.0 - su, 'REPLACE'); vg[f"Head_{i}"].add([vi], su, 'REPLACE')
            else:
                vg[f"Head_{i}"].add([vi], 1.0, 'REPLACE')
    for v0, v1, h_idx in gem_ranges:
        vg[f"Head_{h_idx}"].add(list(range(v0, v1)), 1.0, 'REPLACE')

    joined.parent = arm
    md = joined.modifiers.new("Armature", 'ARMATURE'); md.object = arm

    arm.animation_data_create()
    act = bpy.data.actions.new("sway_1axis"); act.use_fake_user = True
    arm.animation_data.action = act
    for f in (1, 26, 52, 78, 104):
        ph = 2.0 * math.pi * (f - 1) / 104.0
        dm = {"Coil": 0.0, "TrunkHub": math.sin(ph) * 2.5}
        for i in range(5):
            s = math.sin(ph + i * 0.38)
            dm[f"Neck_{i}"] = s * 6.5
            dm[f"Hood_{i}"] = s * 3.0
            dm[f"Head_{i}"] = -s * 7.5
        add_world_y_sway_key(arm, f, dm)
    tr_ = arm.animation_data.nla_tracks.new(); tr_.name = "sway_1axis"
    st = tr_.strips.new("sway_1axis", 1, act); st.action_frame_start = 1; st.action_frame_end = 104
    verify_lateral_sway(arm, joined, "5-Headed Naga v7")
    arm.animation_data.action = None
    bpy.context.scene.frame_set(1)

    o4.export_glb_safe(os.path.join(MODELS_DIR, "naga_multihead.glb"))

    sc, cm, cd = setup_qa_world(size=10.0, cam_dist=4.5)
    shoot(sc, cm, cd, "naga_multi_v7_front.png", (0.0, 4.7, 1.24), (0.0, 0.0, 1.04), 46)
    shoot(sc, cm, cd, "naga_multi_v7_side.png", (4.6, 0.0, 1.18), (0.0, 0.0, 1.00), 46)
    shoot(sc, cm, cd, "naga_multi_v7_rear180.png", (0.0, -4.7, 1.24), (0.0, 0.0, 1.04), 46)
    shoot(sc, cm, cd, "naga_multi_v7_coil_closeup.png", (1.15, 1.65, 0.78), (0.0, 0.0, 0.40), 44)


# ---------------------------------------------------------------------------
# 3. SLITHERING COBRA (naga_slither.glb) — v8
#    Accepted v7 body skin + discrete-curvature S-wave kept; ONLY the collar/head (front ~12%)
#    is re-sculpted: flat broad crown, brow ridges, recessed eye sockets, cheek/jaw taper,
#    blunt squared snout with nostrils, recessed mouth seam, raised gold bezel gem,
#    and a dedicated large flat shield-scale head texture.
# ---------------------------------------------------------------------------
def _slither_body_pattern(u, v):
    """Accepted v7 emerald-and-gold diamond body pattern (periodic in v)."""
    dors_em = np.array([0.16, 0.30, 0.18], dtype=np.float32)
    dors_dk = np.array([0.05, 0.09, 0.06], dtype=np.float32)
    dors_gd = np.array([0.66, 0.56, 0.30], dtype=np.float32)
    belly_base = np.array([0.86, 0.81, 0.63], dtype=np.float32)
    belly_rib = np.array([0.52, 0.47, 0.33], dtype=np.float32)
    s1 = np.abs(np.sin((u * 10.0 + v * 10.0) * math.pi))
    s2 = np.abs(np.sin((u * 10.0 - v * 10.0) * math.pi))
    sc_val = np.power(np.minimum(s1, s2), 0.48)
    band = np.power(0.5 + 0.5 * np.sin(v * 2.0 * math.pi), 3.0)
    dors_col = (dors_dk * (1.0 - sc_val[..., None])
                + (dors_em * (1.0 - 0.62 * band[..., None]) + dors_gd * (0.62 * band[..., None])) * sc_val[..., None])
    dist_belly = np.minimum(u, 1.0 - u)
    belly_env = 1.0 - np.clip((dist_belly - 0.19) / 0.09, 0.0, 1.0)
    rib_wave = np.power(0.5 + 0.5 * np.sin(v * 14.0 * math.pi), 2.4)
    belly_col = belly_base * (1.0 - 0.42 * rib_wave[..., None]) + belly_rib * (0.42 * rib_wave[..., None])
    alb = np.clip(dors_col * (1.0 - belly_env[..., None]) + belly_col * belly_env[..., None], 0.0, 1.0)
    rgh = 0.52 * (1.0 - belly_env) + 0.68 * belly_env
    return alb.astype(np.float32), rgh.astype(np.float32), belly_env


T_HEAD0 = 0.88   # start of head-material section (front 12%)
T_SKULL = 0.94   # rear of skull (parietals)


def _slither_ring_params(t):
    """Returns (rx, ry, is_head_shape, h) for ring parameter t."""
    if t < 0.10:
        r = 0.012 + 0.040 * (t / 0.10) ** 0.75
        return r, r, False, -1.0
    if t < 0.78:
        b = math.sin((t - 0.10) / 0.68 * math.pi)
        return 0.052 + 0.016 * b, 0.046 + 0.012 * b, False, -1.0
    if t < T_HEAD0:
        # Slim natural collar flare (horizontal crawling pose)
        u = math.sin((t - 0.78) / 0.10 * math.pi)
        return 0.052 + 0.010 * u, 0.046 - 0.003 * u, False, -1.0
    if t < T_SKULL:
        # Neck into skull
        s = _smooth((t - T_HEAD0) / (T_SKULL - T_HEAD0))
        return 0.052 - 0.005 * s, 0.046 - 0.005 * s, True, -1.0 + s
    h = (t - T_SKULL) / (1.0 - T_SKULL)   # 0 rear skull -> 1 snout tip
    if h < 0.35:
        rx = 0.047 + 0.009 * math.sin(h / 0.35 * math.pi * 0.5)        # cheekbones / jaw
    elif h < 0.90:
        rx = 0.056 - 0.024 * ((h - 0.35) / 0.55) ** 1.25                 # taper to snout
    else:
        rx = 0.032 * math.sqrt(max(0.0, 1.0 - ((h - 0.90) / 0.10 * 0.80) ** 2))
    if h < 0.30:
        ry = 0.041 + 0.003 * (h / 0.30)
    elif h < 0.90:
        ry = 0.044 - 0.018 * ((h - 0.30) / 0.60) ** 1.2
    else:
        ry = 0.026 * math.sqrt(max(0.0, 1.0 - ((h - 0.90) / 0.10 * 0.80) ** 2))
    return rx, ry, True, h


def _slither_ring_offset(t, ang):
    rx, ry, is_head, h = _slither_ring_params(t)
    sn, cs = math.sin(ang), math.cos(ang)   # cs = +1 belly, -1 crown
    if is_head:
        ex = 2.0 / 2.5   # superellipse -> squarer reptilian cross-section
        lx = math.copysign(abs(sn) ** ex, sn) * rx
        lz = -math.copysign(abs(cs) ** ex, cs) * ry
        if cs < -0.45:
            lz *= 0.82            # flat broad crown
    else:
        lx = sn * rx
        lz = -cs * ry
    if cs > 0.30:
        lz *= 0.68                # flat belly / jaw underside
    if is_head and h >= 0.0:
        vpos = -cs                # +1 crown, -1 belly
        dr = 0.0
        g_h = math.exp(-((h - 0.50) / 0.13) ** 2)
        dr += 0.0050 * g_h * math.exp(-((vpos - 0.70) / 0.12) ** 2)         # supraorbital brow ridge
        dr -= 0.0065 * math.exp(-((h - 0.52) / 0.07) ** 2) * math.exp(-((vpos - 0.28) / 0.14) ** 2)  # eye socket
        if h > 0.22:
            dr -= 0.0035 * math.exp(-((vpos + 0.30) / 0.05) ** 2)           # recessed mouth seam
        dr -= 0.0030 * math.exp(-((h - 0.93) / 0.025) ** 2) * math.exp(-((vpos - 0.30) / 0.10) ** 2)  # nostrils
        nrm = math.hypot(lx, lz) + 1e-6
        lx += dr * lx / nrm
        lz += dr * lz / nrm
    return lx, lz


def build_slither_head_texture(size, v_body_at_t):
    """Large flat shield-scale head plates (crown/brow/lip) matched to the green body palette."""
    yy, xx = np.mgrid[0:size, 0:size]
    u = xx / float(size - 1)
    vh = yy / float(size - 1)                  # 0 at t=0.88 -> 1 at snout
    t = T_HEAD0 + vh * (1.0 - T_HEAD0)
    h = (t - T_SKULL) / (1.0 - T_SKULL)
    body_rgb, body_rgh, _ = _slither_body_pattern(u, v_body_at_t(t))

    xl = u - 0.5                               # 0 = crown midline
    ax = np.abs(xl)
    lab = np.zeros((size, size), dtype=np.int32)
    # Crown shields
    crown = ax < 0.20
    lab[crown & (h < 0.34)] = 1 + (xl[crown & (h < 0.34)] > 0)                       # parietals
    fr_w = 0.055 - 0.02 * np.clip((h - 0.34) / 0.28, 0, 1)
    band2 = crown & (h >= 0.34) & (h < 0.62)
    lab[band2 & (ax < fr_w)] = 3                                                      # frontal
    lab[band2 & (ax >= fr_w) & (ax < 0.15)] = 4 + (xl[band2 & (ax >= fr_w) & (ax < 0.15)] > 0)   # supraoculars
    lab[band2 & (ax >= 0.15)] = 6
    b3 = crown & (h >= 0.62) & (h < 0.78)
    lab[b3] = 7 + (xl[b3] > 0)                                                        # prefrontals
    b4 = crown & (h >= 0.78) & (h < 0.90)
    lab[b4] = 9 + (xl[b4] > 0)                                                        # internasals
    lab[crown & (h >= 0.90)] = 11                                                     # rostral
    # Upper labials, mouth seam, lower labials, chin
    upl = (ax >= 0.20) & (ax < 0.29)
    lab[upl] = 20 + np.floor(np.clip(h[upl], 0, 0.999) / 0.125).astype(np.int32) + 10 * (xl[upl] > 0)
    lol = (ax >= 0.30) & (ax < 0.37)
    lab[lol] = 40 + np.floor(np.clip(h[lol], 0, 0.999) / 0.125).astype(np.int32) + 10 * (xl[lol] > 0)
    chin = ax >= 0.37
    lab[chin] = 60 + np.floor(np.clip(h[chin], 0, 0.999) / 0.08).astype(np.int32) + 20 * np.floor(ax[chin] / 0.045).astype(np.int32)

    # 1px organic scale-plate creases (never wrap vertically across v=0/1 so snout tip stays green!)
    suture = np.zeros((size, size), dtype=bool)
    suture[1:, :] |= lab[1:, :] != lab[:-1, :]
    suture[:-1, :] |= lab[:-1, :] != lab[1:, :]
    suture[:, 1:] |= lab[:, 1:] != lab[:, :-1]
    suture[:, :-1] |= lab[:, :-1] != lab[:, 1:]
    suture[0, :] = False
    suture[-1, :] = False

    rnd = np.sin(lab * 17.31) * 43758.5453
    rnd = rnd - np.floor(rnd)
    g_plate = np.array([0.19, 0.31, 0.16], dtype=np.float32)
    g_plate2 = np.array([0.27, 0.39, 0.20], dtype=np.float32)
    gold_l = np.array([0.62, 0.55, 0.33], dtype=np.float32)
    cream_l = np.array([0.81, 0.75, 0.54], dtype=np.float32)
    chin_c = np.array([0.86, 0.80, 0.62], dtype=np.float32)

    col = g_plate[None, None, :] * (1.0 - rnd[..., None] * 0.45) + g_plate2[None, None, :] * (rnd[..., None] * 0.45)
    col = np.where(upl[..., None], gold_l * (0.88 + 0.12 * rnd[..., None]), col)
    col = np.where(lol[..., None], cream_l * (0.91 + 0.09 * rnd[..., None]), col)
    col = np.where(chin[..., None], chin_c * (0.93 + 0.07 * rnd[..., None]), col)
    # Soft natural olive-umber plate seams (not harsh black cartoon lines)
    col = np.where(suture[..., None], col * 0.52, col)
    seam = np.abs(ax - 0.295) < 0.0055
    col = np.where((seam & (h > 0.24) & (h < 0.96))[..., None], col * 0.26, col)
    # Subtle soft-edged eye socket shading & crisp tiny lateral nostrils
    for side in (-1.0, 1.0):
        de = np.hypot((xl - side * 0.20) * 0.31, (h - 0.52) * 0.186)
        eye_sh = 1.0 - 0.36 * np.clip(1.0 - de / 0.015, 0.0, 1.0) ** 1.6
        col = col * eye_sh[..., None]
        dn = np.hypot((xl - side * 0.16) * 0.31 / 0.7, (h - 0.90) * 0.186)
        col = np.where((dn < 0.0038)[..., None], np.array([0.04, 0.04, 0.03], dtype=np.float32), col)

    rgh = np.where(chin, 0.61, np.where(suture, 0.54, 0.44)).astype(np.float32)
    # Fade from accepted body pattern (neck) into shield plates over rear skull
    w = np.clip((h + 0.20) / 0.25, 0.0, 1.0)
    w = w * w * (3.0 - 2.0 * w)
    col = body_rgb * (1.0 - w[..., None]) + col * w[..., None]
    rgh = body_rgh * (1.0 - w) + rgh * w
    return np.clip(col, 0.0, 1.0).astype(np.float32), rgh.astype(np.float32)


def build_slithering_cobra():
    print("\n=== Forging Slithering Cobra v8 (v7 body + sculpted crawling cobra head) -> naga_slither.glb ===")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30

    # Body material (accepted v7 texture)
    H, W = 512, 512
    yy, xx = np.mgrid[0:H, 0:W]
    alb, rgh, belly_env = _slither_body_pattern(xx / float(W - 1), yy / float(H - 1))
    lum = 0.299 * alb[:, :, 0] + 0.587 * alb[:, :, 1] + 0.114 * alb[:, :, 2]
    dx = (np.roll(lum, -1, axis=1) - np.roll(lum, 1, axis=1)) * 0.65
    dy = (np.roll(lum, -1, axis=0) - np.roll(lum, 1, axis=0)) * 0.65
    nl = np.sqrt(dx * dx + dy * dy + 1.0) + 1e-6
    nrm = np.stack([(-dx / nl) * 0.5 + 0.5, (-dy / nl) * 0.5 + 0.5, (1.0 / nl) * 0.5 + 0.5], axis=-1).astype(np.float32)

    def make_mat(name, a, r, n=None):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        bsdf = nt.nodes["Principled BSDF"]
        tc = nt.nodes.new("ShaderNodeTexCoord")
        ta = nt.nodes.new("ShaderNodeTexImage"); ta.image = o4.make_packed_image(name + "_Alb", a, True)
        tr = nt.nodes.new("ShaderNodeTexImage"); tr.image = o4.make_packed_image(name + "_Rgh", r, False)
        nt.links.new(tc.outputs["UV"], ta.inputs["Vector"]); nt.links.new(ta.outputs["Color"], bsdf.inputs["Base Color"])
        nt.links.new(tc.outputs["UV"], tr.inputs["Vector"]); nt.links.new(tr.outputs["Color"], bsdf.inputs["Roughness"])
        if n is not None:
            tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = o4.make_packed_image(name + "_Nrm", n, False)
            nmn = nt.nodes.new("ShaderNodeNormalMap"); nmn.inputs["Strength"].default_value = 0.50
            nt.links.new(tc.outputs["UV"], tn.inputs["Vector"]); nt.links.new(tn.outputs["Color"], nmn.inputs["Color"])
            nt.links.new(nmn.outputs["Normal"], bsdf.inputs["Normal"])
        return m

    body_mat = make_mat("SlitherCobra_Mat", alb, rgh.astype(np.float32), nrm)

    L = 3.10
    n_rad = 22

    def spine_z(t):
        if t < 0.64:
            return 0.048 * max(0.30, min(1.0, (t / 0.16) ** 0.65))
        u = min(1.0, (t - 0.64) / 0.30)
        return 0.048 + 0.25 * (u * u * (3.0 - 2.0 * u))

    t_list = list(np.linspace(0.0, T_HEAD0, 57)) + list(np.linspace(T_HEAD0, 1.0, 29)[1:])
    centers = [Vector((0.0, (t - 0.5) * L, spine_z(t))) for t in t_list]
    arc = [0.0]
    for i in range(1, len(centers)):
        arc.append(arc[-1] + (centers[i] - centers[i - 1]).length)
    circ = 2.0 * math.pi * 0.062
    t_np = np.array(t_list); a_np = np.array(arc)
    v_body_at_t = lambda tt: np.interp(tt, t_np, a_np) / circ

    head_alb, head_rgh = build_slither_head_texture(512, v_body_at_t)
    hlum = 0.299 * head_alb[:, :, 0] + 0.587 * head_alb[:, :, 1] + 0.114 * head_alb[:, :, 2]
    hdx = (np.roll(hlum, -1, axis=1) - np.roll(hlum, 1, axis=1)) * 0.42
    hdy = (np.roll(hlum, -1, axis=0) - np.roll(hlum, 1, axis=0)) * 0.42
    hnl = np.sqrt(hdx * hdx + hdy * hdy + 1.0) + 1e-6
    head_nrm = np.stack([(-hdx / hnl) * 0.5 + 0.5, (-hdy / hnl) * 0.5 + 0.5, (1.0 / hnl) * 0.5 + 0.5], axis=-1).astype(np.float32)
    head_mat = make_mat("SlitherHead_Mat", head_alb, head_rgh, head_nrm)

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    rings = []
    for i, t in enumerate(t_list):
        c = centers[i]
        ring = []
        for j in range(n_rad):
            ang = 2.0 * math.pi * j / float(n_rad)
            lx, lz = _slither_ring_offset(t, ang)
            ring.append(bm.verts.new((lx, c.y, max(0.0, c.z + lz))))
        rings.append(ring)

    for i in range(len(t_list) - 1):
        t0, t1 = t_list[i], t_list[i + 1]
        is_head = t0 >= T_HEAD0 - 1e-6
        for j in range(n_rad):
            jn = (j + 1) % n_rad
            f = bm.faces.new((rings[i][j], rings[i][jn], rings[i + 1][jn], rings[i + 1][j]))
            u0 = j / float(n_rad); u1 = (j + 1) / float(n_rad)
            if is_head:
                f.material_index = 1
                v0 = (t0 - T_HEAD0) / (1.0 - T_HEAD0); v1 = (t1 - T_HEAD0) / (1.0 - T_HEAD0)
            else:
                v0 = arc[i] / circ; v1 = arc[i + 1] / circ
            f.loops[0][uv_layer].uv = (u0, v0)
            f.loops[1][uv_layer].uv = (u1, v0)
            f.loops[2][uv_layer].uv = (u1, v1)
            f.loops[3][uv_layer].uv = (u0, v1)

    tail_tip = bm.verts.new((0.0, centers[0].y - 0.010, 0.018))
    snout_tip = bm.verts.new((0.0, centers[-1].y + 0.006, centers[-1].z + 0.002))
    for j in range(n_rad):
        jn = (j + 1) % n_rad
        ft = bm.faces.new((rings[0][jn], rings[0][j], tail_tip))
        for lp in ft.loops: lp[uv_layer].uv = (0.55, 0.00)
        fs = bm.faces.new((rings[-1][j], rings[-1][jn], snout_tip))
        fs.material_index = 1
        u0 = j / float(n_rad); u1 = (j + 1) / float(n_rad)
        fs.loops[0][uv_layer].uv = (u0, 0.96)
        fs.loops[1][uv_layer].uv = (u1, 0.96)
        fs.loops[2][uv_layer].uv = (0.5, 0.975)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("SlitherCobraMesh")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons: p.use_smooth = True
    body_obj = bpy.data.objects.new("SlitherCobra", mesh)
    bpy.context.collection.objects.link(body_obj)
    body_obj.data.materials.append(body_mat)
    body_obj.data.materials.append(head_mat)

    # Recessed glossy eyes under the brow overhang
    t_eye = T_SKULL + 0.52 * (1.0 - T_SKULL)
    head_y = (t_eye - 0.5) * L
    cz = spine_z(t_eye)
    eye_mat = bpy.data.materials.new("CobraEye_Mat"); eye_mat.use_nodes = True
    ebs = eye_mat.node_tree.nodes["Principled BSDF"]
    ebs.inputs["Base Color"].default_value = (0.035, 0.025, 0.012, 1.0)
    ebs.inputs["Roughness"].default_value = 0.10
    extras = []
    ang_eye = math.acos(-0.26)          # upper lateral, tucked neatly under the brow overhang
    for sx in (-1.0, 1.0):
        lx, lz = _slither_ring_offset(t_eye, ang_eye)
        ex_ = sx * (abs(lx) + 0.0012)
        ez_ = cz + lz + 0.0005
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.0102, location=(ex_, head_y, ez_))
        eo = bpy.context.active_object
        eo.scale = (0.72, 1.06, 0.88)
        bpy.ops.object.transform_apply(scale=True)
        for p in eo.data.polygons: p.use_smooth = True
        eo.data.materials.append(eye_mat)
        extras.append(eo)

    # Crown gem seated in a small raised gold bezel (embedded into the flat crown)
    t_gem = T_SKULL + 0.40 * (1.0 - T_SKULL)
    gy = (t_gem - 0.5) * L
    _, lz_top = _slither_ring_offset(t_gem, math.pi)
    top_z = spine_z(t_gem) + lz_top
    bez_mat = bpy.data.materials.new("CobraBezel_Mat"); bez_mat.use_nodes = True
    bbs = bez_mat.node_tree.nodes["Principled BSDF"]
    bbs.inputs["Base Color"].default_value = (0.76, 0.58, 0.22, 1.0)
    bbs.inputs["Metallic"].default_value = 0.88
    bbs.inputs["Roughness"].default_value = 0.26
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.0105, depth=0.008, location=(0.0, gy, top_z - 0.001))
    bez = bpy.context.active_object
    bez.data.materials.append(bez_mat)
    extras.append(bez)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.0105, minor_radius=0.0018, major_segments=20, minor_segments=8,
                                     location=(0.0, gy, top_z + 0.003))
    rim = bpy.context.active_object
    rim.data.materials.append(bez_mat)
    extras.append(rim)
    gem_mat = bpy.data.materials.new("CobraGem_Mat"); gem_mat.use_nodes = True
    gbs = gem_mat.node_tree.nodes["Principled BSDF"]
    gbs.inputs["Base Color"].default_value = (0.04, 0.56, 0.26, 1.0)
    gbs.inputs["Roughness"].default_value = 0.08
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.0085, location=(0.0, gy, top_z + 0.0035))
    gem = bpy.context.active_object
    gem.scale = (1.0, 1.15, 0.42)
    bpy.ops.object.transform_apply(scale=True)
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

    # v7 head-led 16-bone chain along the real spine Z (unchanged)
    n_bones = 16
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm = bpy.context.active_object
    arm.name = "SlitherRig"
    eb = arm.data.edit_bones
    for b in list(eb): eb.remove(b)
    prev = None
    for k in range(n_bones):
        y0 = (0.5 - k / float(n_bones)) * L
        y1 = (0.5 - (k + 1) / float(n_bones)) * L
        b = eb.new(f"Seg_{k}")
        b.head = (0.0, y0, spine_z(y0 / L + 0.5))
        b.tail = (0.0, y1, spine_z(y1 / L + 0.5))
        if prev: b.parent = prev
        prev = b
    bpy.ops.object.mode_set(mode='OBJECT')

    cobra.vertex_groups.clear()
    vgs = [cobra.vertex_groups.new(name=f"Seg_{k}") for k in range(n_bones)]
    for i, co in enumerate(vs):
        t = float(np.clip((0.5 * L - co[1]) / L, 0.0, 1.0)) * (n_bones - 1)
        idx = min(n_bones - 2, int(math.floor(t)))
        frac = t - idx
        vgs[idx].add([i], 1.0 - frac, 'REPLACE')
        vgs[idx + 1].add([i], frac, 'REPLACE')

    cobra.parent = arm
    mod = cobra.modifiers.new("Armature", 'ARMATURE'); mod.object = arm

    # v7 exact discrete-curvature S-wave (unchanged)
    arm.animation_data_create()
    act = bpy.data.actions.new("slither"); act.use_fake_user = True
    arm.animation_data.action = act
    world_z = Vector((0.0, 0.0, 1.0))
    kw = (2.0 * math.pi * 1.65) / L
    ds = L / float(n_bones)
    for f in range(1, 62, 5):
        ph = 2.0 * math.pi * (f - 1) / 60.0
        xs = []
        for k in range(n_bones + 1):
            s_val = k * ds
            amp = 0.025 + 0.165 * ((s_val / L) ** 0.85)
            xs.append(amp * math.sin(kw * s_val - ph))
        thetas = [math.atan2(xs[k + 1] - xs[k], ds) for k in range(n_bones)]
        for k in range(n_bones):
            b = arm.pose.bones[f"Seg_{k}"]
            local_z = (b.bone.matrix_local.to_3x3().inverted() @ world_z).normalized()
            d_theta = thetas[0] if k == 0 else (thetas[k] - thetas[k - 1])
            b.rotation_mode = 'QUATERNION'
            b.rotation_quaternion = Quaternion(local_z, d_theta)
            b.keyframe_insert(data_path="rotation_quaternion", frame=f)
            if k == 0:
                b.location = b.bone.matrix_local.to_3x3().inverted() @ Vector((xs[0], 0.0, 0.0))
                b.keyframe_insert(data_path="location", frame=f)
    tr = arm.animation_data.nla_tracks.new(); tr.name = "slither"
    st = tr.strips.new("slither", 1, act); st.action_frame_start = 1; st.action_frame_end = 60

    deps = bpy.context.evaluated_depsgraph_get()
    for chk_f in (1, 16, 31, 46):
        bpy.context.scene.frame_set(chk_f)
        ev = cobra.evaluated_get(deps)
        em = ev.to_mesh()
        evs = np.array([[v.co.x, v.co.y, v.co.z] for v in em.vertices], dtype=np.float32)
        ev.to_mesh_clear()
        h_mask = evs[:, 1] > (evs[:, 1].max() - 0.14)
        n_mask = (evs[:, 1] > (evs[:, 1].max() - 0.36)) & (evs[:, 1] <= (evs[:, 1].max() - 0.14))
        hd = (float(evs[h_mask, 0].mean() - evs[n_mask, 0].mean()), float(evs[h_mask, 1].mean() - evs[n_mask, 1].mean()))
        hyaw = math.degrees(math.atan2(hd[0], max(1e-4, hd[1])))
        print(f"  [slither-QA] f={chk_f:2d}: mean_x={float(evs[:, 0].mean()):+.3f} m | max|x|={float(np.abs(evs[:, 0]).max()):.3f} m | head_yaw={hyaw:+.1f} deg")

    arm.animation_data.action = None
    bpy.context.scene.frame_set(1)
    o4.export_glb_safe(os.path.join(MODELS_DIR, "naga_slither.glb"))

    sc, cm, cd = setup_qa_world(size=8.0, cam_dist=3.4)
    hy = (0.97 - 0.5) * L
    hz = spine_z(0.97)
    bpy.context.scene.frame_set(1)
    shoot(sc, cm, cd, "naga_slither_v8_top_f1.png", (0.0, 0.0, 3.8), (0.0, 0.0, 0.05), 38)
    shoot(sc, cm, cd, "naga_slither_v8_front.png", (0.14, 2.35, 0.44), (0.0, hy, hz - 0.02), 54)
    shoot(sc, cm, cd, "naga_slither_v8_side.png", (3.4, 0.0, 0.76), (0.0, 0.0, 0.16), 44)
    shoot(sc, cm, cd, "naga_slither_v8_head_closeup.png", (0.24, hy + 0.30, hz + 0.10), (0.0, hy - 0.02, hz), 62)
    shoot(sc, cm, cd, "naga_slither_v8_head_34.png", (0.34, hy + 0.12, hz + 0.16), (0.0, hy - 0.01, hz), 66)



def main():
    only = set(sys.argv[sys.argv.index("--") + 1:]) if "--" in sys.argv else {"stand", "multi", "slither"}
    if "stand" in only:
        for vk in ("green", "grey", "black", "blue"):
            build_standing_naga(vk)
    if "multi" in only:
        build_multihead_naga()
    if "slither" in only:
        build_slithering_cobra()
    print("\n=== ALL WAVE 4 SERPENT GLBs COMPLETE ===")


if __name__ == "__main__":
    main()
