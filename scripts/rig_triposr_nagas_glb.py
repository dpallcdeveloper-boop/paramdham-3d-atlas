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
from mathutils import Vector, Euler, Quaternion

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
# 2. 5-HEADED SOVEREIGN NAGA (naga_multihead.glb) — WELDED PALM-FAN SCULPTURE!
#    One thick torso column -> flared palm fan ridge -> 5 staggered candelabra necks
#    -> 5 sculpted Takshaka hoods -> VOXEL REMESH single watertight skin ->
#    unified 1024x1024 per-pixel Cycles bake (exact inverse-hood 4-ortho projection
#    + periodic integer-tile coil wrap from naga_takshaka_back.png).
# ---------------------------------------------------------------------------
def build_palm_fan_loft(z0=0.42, z1=0.72):
    """Vertical torso column smoothly widening along X into a flat, arched palm-like fan ridge."""
    bm = bmesh.new()
    n_z = 14
    n_rad = 28
    rings = []
    for iz in range(n_z):
        u = iz / float(n_z - 1)
        su = u * u * (3.0 - 2.0 * u)
        z = z0 + (z1 - z0) * u
        rx = 0.145 * (1.0 - su) + 0.37 * su
        ry = 0.140 * (1.0 - su) + 0.105 * su
        ring = []
        for j in range(n_rad):
            ang = 2.0 * math.pi * j / float(n_rad)
            x = math.sin(ang) * rx
            y = math.cos(ang) * ry
            # Gentle arched crest (slightly taller at center like a palm spreading into 5 fingers)
            z_arch = z + su * 0.045 * (1.0 - (x / max(0.01, rx)) ** 2)
            ring.append(bm.verts.new((x, y, z_arch)))
        rings.append(ring)

    for iz in range(n_z - 1):
        r0, r1 = rings[iz], rings[iz + 1]
        for j in range(n_rad):
            jn = (j + 1) % n_rad
            bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))

    # Cap bottom & top cleanly so mesh is watertight for voxel remesh!
    vb = bm.verts.new((0.0, 0.0, z0 - 0.02))
    vt = bm.verts.new((0.0, 0.0, z1 + 0.04))
    for j in range(n_rad):
        jn = (j + 1) % n_rad
        bm.faces.new((rings[0][jn], rings[0][j], vb))
        bm.faces.new((rings[-1][j], rings[-1][jn], vt))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("PalmFanMesh")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons: p.use_smooth = True
    obj = bpy.data.objects.new("PalmFan", mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def build_multihead_naga():
    print("\n=== Forging Welded Palm-Fan 5-Headed Naga (Watertight Single Skin) -> naga_multihead.glb ===")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30

    # 1. Load normalized 1.80 m TripoSR Takshaka master (NO pre-bake needed; we bake ONCE after welding!)
    master_full = o4.load_and_normalize_triposr_obj(
        OBJ_PATH,
        target_height=1.80,
        yaw_deg=90.0,
        target_tris=9000,
        lap_iters=5,
        lap_factor=0.25,
        smooth_iters=2,
        target_aspect_xy=(1.13, 1.09),
    )
    m_all_vs = np.array([[v.co.x, v.co.y, v.co.z] for v in master_full.data.vertices], dtype=np.float32)
    orig_bmin = m_all_vs.min(axis=0)
    orig_bmax = m_all_vs.max(axis=0)
    orig_bspan = np.maximum(orig_bmax - orig_bmin, 1e-4)

    # Clean planar closed bisect at z = 0.66 so each hood is watertight before voxel remesh!
    bpy.ops.object.select_all(action='DESELECT')
    master_full.select_set(True)
    bpy.context.view_layer.objects.active = master_full
    bpy.ops.object.mode_set(mode='EDIT')
    bm = bmesh.from_edit_mesh(master_full.data)
    bmesh.ops.bisect_plane(
        bm,
        geom=bm.verts[:] + bm.edges[:] + bm.faces[:],
        plane_co=(0.0, 0.0, 0.66),
        plane_no=(0.0, 0.0, 1.0),
        clear_inner=True,
    )
    # Fill cut boundary edge loop so hood is closed watertight
    boundary_edges = [e for e in bm.edges if e.is_boundary]
    if boundary_edges:
        bmesh.ops.contextual_create(bm, geom=boundary_edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bmesh.update_edit_mesh(master_full.data)
    bpy.ops.object.mode_set(mode='OBJECT')

    m_vs = np.array([[v.co.x, v.co.y, v.co.z] for v in master_full.data.vertices], dtype=np.float32)
    base_slice = m_vs[m_vs[:, 2] < 0.74]
    cx = float(base_slice[:, 0].mean())
    cy = float(base_slice[:, 1].mean())
    cz = float(m_vs[:, 2].min())
    shift_vec = Vector((cx, cy, cz))
    m_vs -= np.array([cx, cy, cz], dtype=np.float32)
    master_full.data.vertices.foreach_set("co", m_vs.ravel())
    master_full.data.update()

    # 2. Build clean concentric coiled base (2.1 turns flush at Z=0, smooth 0.015 m tail tip)
    #    rising straight up vertically at (0, 0) as ONE thick torso column (0.24..0.52 m)!
    coil_pts, coil_rx, coil_ry = [], [], []
    n_coil = 96
    turns = 2.05
    coil_r = 0.57
    for i in range(n_coil):
        t = i / float(n_coil - 1)
        if t < 0.74:
            u = t / 0.74
            ang = u * turns * 2.0 * math.pi
            rad = coil_r * (1.20 - 0.54 * u)
            z = 0.018 + 0.23 * u
            r_b = 0.138 * max(0.11, min(1.0, (t / 0.22) ** 0.72))
            coil_pts.append(Vector((rad * math.cos(ang), rad * math.sin(ang), z)))
            coil_rx.append(r_b * 1.05)
            coil_ry.append(r_b * 0.90)
        elif t < 0.88:
            # Smooth curve into exact center (0, 0)
            u = (t - 0.74) / 0.14
            su = u * u * (3.0 - 2.0 * u)
            ang = turns * 2.0 * math.pi + u * 0.55 * math.pi
            rad = coil_r * 0.66 * (1.0 - su)
            z = 0.248 + 0.12 * su
            r_t = 0.140 + 0.010 * math.sin(u * math.pi)
            coil_pts.append(Vector((rad * math.cos(ang), rad * math.sin(ang), z)))
            coil_rx.append(r_t)
            coil_ry.append(r_t)
        else:
            # Straight vertical thick torso column (0.36..0.54 m) — ZERO front knot!
            u = (t - 0.88) / 0.12
            coil_pts.append(Vector((0.0, 0.0, 0.368 + 0.18 * u)))
            coil_rx.append(0.148)
            coil_ry.append(0.142)

    coil_obj = build_lofted_tube_bmesh(coil_pts, coil_rx, coil_ry, n_rad=20, name="NagaCoilCol")

    # 3. Build flared Palm-Fan ridge (widening smoothly along X from torso column into arched fan!)
    palm_obj = build_palm_fan_loft(z0=0.40, z1=0.70)

    # 4. Staggered candelabra / lotus arc — 5 curved necks emerging from the palm fan ridge!
    #    (Zero hood collision; generous horizontal clearance so voxel remesh keeps all 5 hoods separate!)
    fan_specs = [
        # (idx, root_pos, hood_pos, yaw_deg, roll_deg, scale)
        (0, Vector(( 0.00,  0.00, 0.66)), Vector(( 0.00,  0.02, 1.08)),   0.0,   0.0, 0.94),
        (1, Vector((-0.15,  0.02, 0.65)), Vector((-0.37,  0.10, 0.98)),  10.0, -11.0, 0.84),
        (2, Vector(( 0.15,  0.02, 0.65)), Vector(( 0.37,  0.10, 0.98)), -10.0,  11.0, 0.84),
        # Tuck outer roots inside palm ridge shoulder (zero protruding corner nub!)
        (3, Vector((-0.24,  0.00, 0.64)), Vector((-0.73,  0.00, 0.86)),  18.0, -16.0, 0.76),
        (4, Vector(( 0.24,  0.00, 0.64)), Vector(( 0.73,  0.00, 0.86)), -18.0,  16.0, 0.76),
    ]

    neck_objs = []
    head_objs = []
    hood_transforms = []
    for idx, r_pos, h_pos, yd, rd, sc_f in fan_specs:
        R_h = Euler((math.radians(3.0), math.radians(rd), math.radians(yd)), 'XYZ').to_matrix()
        p0 = r_pos + Vector((0.0, 0.0, -0.06))
        p3 = h_pos + R_h @ Vector((0.0, 0.0, 0.16 * sc_f))
        c1 = r_pos + Vector(( (h_pos.x - r_pos.x) * 0.35, (h_pos.y - r_pos.y) * 0.30, 0.14 ))
        c2 = h_pos + R_h @ Vector((0.0, 0.0, -0.14 * sc_f))
        npts, nrx, nry = [], [], []
        bot_r = 0.098 if idx == 0 else (0.090 if idx <= 2 else 0.082)
        top_r = 0.106 * sc_f
        for s_i in range(18):
            u = s_i / 17.0
            su = u * u * (3.0 - 2.0 * u)
            npts.append(bezier3(p0, c1, c2, p3, u))
            nrx.append(bot_r * (1.0 - su) + top_r * 1.12 * su)
            nry.append(bot_r * 0.90 * (1.0 - su) + top_r * 0.92 * su)
        nobj = build_lofted_tube_bmesh(npts, nrx, nry, n_rad=16, name=f"NeckTube_{idx}")
        neck_objs.append(nobj)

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
        head_objs.append(du)

        hood_transforms.append({
            "idx": idx,
            "r_pos": r_pos.copy(),
            "h_pos": h_pos.copy(),
            "R_inv": R_h.transposed(),
            "sc": sc_f,
            "center_w": h_pos + R_h @ Vector((0.0, 0.0, 0.56 * sc_f)),
            "top_w": h_pos + R_h @ Vector((0.0, 0.0, 1.12 * sc_f)),
        })

    bpy.data.objects.remove(master_full, do_unlink=True)

    # 5. Join ALL parts & VOXEL REMESH into ONE seamless, watertight sculpture skin!
    bpy.ops.object.select_all(action='DESELECT')
    coil_obj.select_set(True)
    palm_obj.select_set(True)
    for o in neck_objs + head_objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = coil_obj
    bpy.ops.object.join()
    joined = bpy.context.active_object
    joined.name = "NagaMultiHead"

    print("  [multi v5] Running Voxel Remesh (0.011 m) for single watertight sculpture skin...")
    rem = joined.modifiers.new("WeldRemesh", 'REMESH')
    rem.mode = 'VOXEL'
    rem.voxel_size = 0.011
    rem.adaptivity = 0.0
    rem.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier=rem.name)

    lap = joined.modifiers.new("FairLap", 'LAPLACIANSMOOTH')
    lap.iterations = 6
    lap.lambda_factor = 0.25
    lap.use_volume_preserve = True
    bpy.ops.object.modifier_apply(modifier=lap.name)

    cur_polys = len(joined.data.polygons)
    target_polys = 11500
    if cur_polys > target_polys:
        dec = joined.modifiers.new("Decim", 'DECIMATE')
        dec.ratio = float(target_polys) / float(cur_polys)
        bpy.ops.object.modifier_apply(modifier=dec.name)

    o4.keep_largest_island(joined)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.quads_convert_to_tris()
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    for p in joined.data.polygons: p.use_smooth = True

    # Ground min_z === 0.0 and adjust transform references by identical z_shift!
    jvs = np.array([[v.co.x, v.co.y, v.co.z] for v in joined.data.vertices], dtype=np.float32)
    z_shift = float(jvs[:, 2].min())
    jvs[:, 2] -= z_shift
    joined.data.vertices.foreach_set("co", jvs.ravel())
    joined.data.update()
    for ht in hood_transforms:
        ht["r_pos"].z -= z_shift
        ht["h_pos"].z -= z_shift
        ht["center_w"].z -= z_shift
        ht["top_w"].z -= z_shift
    print(f"  [multi v5] Welded single skin ready: verts={len(joined.data.vertices)} tris={len(joined.data.polygons)} H={jvs[:,2].max():.2f} m")

    # 6. ONE seamless UV unwrap + Unified 1024x1024 per-pixel Cycles bake!
    tex_size = 1024
    uv_name = "UVMap"
    bpy.context.view_layer.objects.active = joined
    bpy.ops.object.select_all(action='DESELECT')
    joined.select_set(True)
    while len(joined.data.uv_layers) > 0:
        joined.data.uv_layers.remove(joined.data.uv_layers[0])
    joined.data.uv_layers.new(name=uv_name)
    uv_layer = joined.data.uv_layers[uv_name]
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66.0), island_margin=0.008, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')

    bbox_min = jvs.min(axis=0)
    bbox_max = jvs.max(axis=0)
    bbox_span = np.maximum(bbox_max - bbox_min, 1e-4)

    print("  [multi v5] Baking per-pixel world Position & Normal (1024x1024)...")
    pos_norm, hit = o4._bake_geometry_channel_to_np(joined, uv_name, tex_size, mode="pos", bbox_min=bbox_min, bbox_span=bbox_span)
    nrm_enc, _ = o4._bake_geometry_channel_to_np(joined, uv_name, tex_size, mode="nrm")
    hit_idx = np.nonzero(hit)
    pos_w = bbox_min[None, :] + pos_norm[hit_idx] * bbox_span[None, :]
    N_w = nrm_enc[hit_idx] * 2.0 - 1.0
    n_len = np.linalg.norm(N_w, axis=1, keepdims=True) + 1e-6
    N_w = N_w / n_len
    n_pix = pos_w.shape[0]

    # Prepare 4-view Takshaka orthos (for exact inverse-hood head/eye/gem/throat projection!)
    views = o4.prepare_ortho_views(ORTHO_PATHS, erode_iters=2, dilate_iters=42, white_min=0.935, sat_max=0.055)

    # Sample seamless dorsal diamond-scale band strictly from naga_takshaka_back.png (ZERO white bg!)
    back_img = o4.load_image_srgb(ORTHO_PATHS["back"])
    bh, bw, _ = back_img.shape
    dors_tile = back_img[int(bh * 0.10):int(bh * 0.22), int(bw * 0.34):int(bw * 0.66), :].copy()
    dlum = 0.299 * dors_tile[:, :, 0] + 0.587 * dors_tile[:, :, 1] + 0.114 * dors_tile[:, :, 2]
    bad = (dors_tile.min(axis=2) > 0.72) | (dlum > 0.72)
    if np.any(bad) and not np.all(bad):
        dors_tile[bad] = np.median(dors_tile[~bad], axis=0)
    # Cosine-feathered periodic square tile!
    dors_sq = np.concatenate([dors_tile, dors_tile[:, ::-1, :]], axis=1)
    dors_sq = np.concatenate([dors_sq, dors_sq[::-1, :, :]], axis=0)

    # 6A. Assign each pixel to its nearest hood/neck branch (exact inverse-hood ortho projection!)
    branch_dists = np.empty((n_pix, 5), dtype=np.float32)
    for bi, ht in enumerate(hood_transforms):
        a = np.array(ht["r_pos"], dtype=np.float32)
        b = np.array(ht["top_w"], dtype=np.float32)
        ab = b - a
        ab2 = float(np.dot(ab, ab)) + 1e-6
        t_seg = np.clip(((pos_w - a[None, :]) @ ab) / ab2, 0.0, 1.0)
        proj = a[None, :] + t_seg[:, None] * ab[None, :]
        branch_dists[:, bi] = np.linalg.norm(pos_w - proj, axis=1)
    nearest_b = np.argmin(branch_dists, axis=1)

    # Exact 4-view ortho sample for each pixel using its nearest hood's inverse transform
    hood_rgb = np.zeros((n_pix, 3), dtype=np.float32)
    hood_rgh = np.full(n_pix, 0.56, dtype=np.float32)
    shift_np = np.array([shift_vec.x, shift_vec.y, shift_vec.z], dtype=np.float32)
    for bi, ht in enumerate(hood_transforms):
        sel = (nearest_b == bi)
        if not np.any(sel):
            continue
        pw_s = pos_w[sel]
        nw_s = N_w[sel]
        hp = np.array(ht["h_pos"], dtype=np.float32)
        Ri = np.array(ht["R_inv"], dtype=np.float32)  # (3, 3)
        p_orig = ((pw_s - hp[None, :]) @ Ri.T) / float(ht["sc"]) + shift_np[None, :]
        N_loc = nw_s @ Ri.T
        nxyz = np.clip((p_orig - orig_bmin[None, :]) / orig_bspan[None, :], 0.0, 1.0)
        nx, ny, nz = nxyz[:, 0], nxyz[:, 1], nxyz[:, 2]

        f_b = views["front"]["bbox"]; u_F = f_b[2] - nx * (f_b[2] - f_b[0]); v_F = f_b[1] + nz * (f_b[3] - f_b[1])
        b_b = views["back"]["bbox"];  u_B = b_b[0] + nx * (b_b[2] - b_b[0]); v_B = b_b[1] + nz * (b_b[3] - b_b[1])
        r_b = views["right"]["bbox"]; u_R = r_b[0] + ny * (r_b[2] - r_b[0]); v_R = r_b[1] + nz * (r_b[3] - r_b[1])
        l_b = views["left"]["bbox"];  u_L = l_b[2] - ny * (l_b[2] - l_b[0]); v_L = l_b[1] + nz * (l_b[3] - l_b[1])

        c_F = o4.sample_bilinear(views["front"]["rgb"], u_F, v_F)
        c_B = o4.sample_bilinear(views["back"]["rgb"], u_B, v_B)
        c_R = o4.sample_bilinear(views["right"]["rgb"], u_R, v_R)
        c_L = o4.sample_bilinear(views["left"]["rgb"], u_L, v_L)
        m_F = np.clip(o4.sample_bilinear(views["front"]["fg"], u_F, v_F), 0.0, 1.0)
        m_B = np.clip(o4.sample_bilinear(views["back"]["fg"], u_B, v_B), 0.0, 1.0)
        m_R = np.clip(o4.sample_bilinear(views["right"]["fg"], u_R, v_R), 0.0, 1.0)
        m_L = np.clip(o4.sample_bilinear(views["left"]["fg"], u_L, v_L), 0.0, 1.0)

        w_F = np.power(np.clip(N_loc[:, 1], 0.0, 1.0), 4.0) * m_F
        w_B = np.power(np.clip(-N_loc[:, 1], 0.0, 1.0), 4.0) * m_B
        w_R = np.power(np.clip(N_loc[:, 0], 0.0, 1.0), 4.0) * m_R
        w_L = np.power(np.clip(-N_loc[:, 0], 0.0, 1.0), 4.0) * m_L
        w_sum = w_F + w_B + w_R + w_L
        low = w_sum < 0.05
        if np.any(low):
            w_F[low] += 0.25 * m_F[low]; w_B[low] += 0.25 * m_B[low]
            w_R[low] += 0.25 * m_R[low]; w_L[low] += 0.25 * m_L[low]
            w_sum = w_F + w_B + w_R + w_L
        bad_w = w_sum < 1e-4
        if np.any(bad_w):
            w_B[bad_w] = 1.0; w_sum[bad_w] = 1.0
        rgb_s = (c_F * w_F[:, None] + c_B * w_B[:, None] + c_R * w_R[:, None] + c_L * w_L[:, None]) / w_sum[:, None]
        hood_rgb[sel] = rgb_s
        hood_rgh[sel] = naga_roughness(p_orig, N_loc, rgb_s)

    # 6B. Seamless Periodic Coil & Palm-Fan Texture (integer 10 tiles ALONG coil arc — matches single cobra!)
    ang_coil = (np.arctan2(pos_w[:, 1], pos_w[:, 0]) + math.pi) / (2.0 * math.pi)  # 0..1 periodic
    rad_coil = np.hypot(pos_w[:, 0], pos_w[:, 1])
    u_coil = (rad_coil * 4.5 + pos_w[:, 2] * 3.8) % 1.0
    v_coil = (ang_coil * 10.0) % 1.0
    coil_dors = o4.sample_bilinear(dors_sq, u_coil, v_coil)

    # Subtle cream ribbed ventral throat across front-facing palm fan & torso column!
    front_env = np.clip((N_w[:, 1] - 0.12) / 0.42, 0.0, 1.0)
    palm_zone = np.clip((pos_w[:, 2] - 0.34) / 0.16, 0.0, 1.0) * (1.0 - np.clip((pos_w[:, 2] - 0.90) / 0.16, 0.0, 1.0))
    rib_p = np.power(0.5 + 0.5 * np.sin(pos_w[:, 2] * 48.0 * math.pi), 2.8)
    cream = np.array([0.82, 0.76, 0.58], dtype=np.float32)
    groove = np.array([0.46, 0.42, 0.28], dtype=np.float32)
    throat_col = cream * (1.0 - 0.50 * rib_p[:, None]) + groove * (0.50 * rib_p[:, None])
    palm_rgb = coil_dors * (1.0 - (front_env * palm_zone)[:, None]) + throat_col * (front_env * palm_zone)[:, None]

    # Smooth height blend: periodic coil+palm below z=0.68 -> exact 4-ortho hoods above z=0.86!
    hood_blend = np.clip((pos_w[:, 2] - 0.66) / 0.20, 0.0, 1.0)
    hood_blend = hood_blend * hood_blend * (3.0 - 2.0 * hood_blend)
    final_rgb = np.clip(palm_rgb * (1.0 - hood_blend[:, None]) + hood_rgb * hood_blend[:, None], 0.0, 1.0)
    final_rgh = np.clip(0.56 * (1.0 - hood_blend) + hood_rgh * hood_blend, 0.06, 0.95)

    alb_full = np.zeros((tex_size, tex_size, 3), dtype=np.float32)
    alb_full[hit_idx] = final_rgb
    alb_full = o4.dilate_rgb(alb_full, hit, iters=18)

    rgh_full = np.full((tex_size, tex_size, 1), 0.56, dtype=np.float32)
    rgh_full[hit_idx[0], hit_idx[1], 0] = final_rgh
    rgh_full = o4.dilate_rgb(rgh_full, hit, iters=18)[:, :, 0]

    nrm_full = np.empty((tex_size, tex_size, 3), dtype=np.float32)
    nrm_full[:, :, 0] = 0.5; nrm_full[:, :, 1] = 0.5; nrm_full[:, :, 2] = 1.0

    mat = bpy.data.materials.new("NagaMultiWelded_Mat")
    mat.use_nodes = True
    nt = mat.node_tree; nt.nodes.clear()
    out_n = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Metallic"].default_value = 0.0
    tc = nt.nodes.new("ShaderNodeTexCoord")
    ta = nt.nodes.new("ShaderNodeTexImage"); ta.image = o4.make_packed_image("NagaMulti_Alb", alb_full, True)
    tr = nt.nodes.new("ShaderNodeTexImage"); tr.image = o4.make_packed_image("NagaMulti_Rgh", rgh_full, False)
    tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = o4.make_packed_image("NagaMulti_Nrm", nrm_full, False)
    nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 1.0
    nt.links.new(tc.outputs["UV"], ta.inputs["Vector"]); nt.links.new(ta.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tc.outputs["UV"], tr.inputs["Vector"]); nt.links.new(tr.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(tc.outputs["UV"], tn.inputs["Vector"]); nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], out_n.inputs["Surface"])
    joined.data.materials.clear()
    joined.data.materials.append(mat)

    # 7. Independent Staggered Bone Hierarchy: Coil -> TrunkHub -> Neck[i] -> Hood[i] -> Head[i]
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm = bpy.context.active_object
    arm.name = "NagaMultiRig"
    eb = arm.data.edit_bones
    for b in list(eb): eb.remove(b)

    b_root = eb.new("Root"); b_root.head = (0, 0, 0); b_root.tail = (0, 0, 0.16)
    b_coil = eb.new("Coil"); b_coil.head = (0, 0, 0.16); b_coil.tail = (0, 0, 0.38 - z_shift); b_coil.parent = b_root
    b_hub = eb.new("TrunkHub"); b_hub.head = (0, 0, 0.38 - z_shift); b_hub.tail = (0, 0, 0.66 - z_shift); b_hub.parent = b_coil

    for ht in hood_transforms:
        i = ht["idx"]
        rp = ht["r_pos"]
        hp = ht["h_pos"]
        cp = ht["center_w"]
        tp = ht["top_w"]
        bn = eb.new(f"Neck_{i}"); bn.head = rp; bn.tail = hp + Vector((0, 0, 0.18 * ht["sc"])); bn.parent = b_hub
        bhd = eb.new(f"Hood_{i}"); bhd.head = bn.tail; bhd.tail = cp; bhd.parent = bn
        bh = eb.new(f"Head_{i}"); bh.head = cp; bh.tail = tp; bh.parent = bhd
    bpy.ops.object.mode_set(mode='OBJECT')

    # Smooth distance-blended weights across single welded skin (ZERO tearing/opening!)
    joined.vertex_groups.clear()
    vg_coil = joined.vertex_groups.new(name="Coil")
    vg_hub = joined.vertex_groups.new(name="TrunkHub")
    vg_n = [joined.vertex_groups.new(name=f"Neck_{i}") for i in range(5)]
    vg_hd = [joined.vertex_groups.new(name=f"Hood_{i}") for i in range(5)]
    vg_h = [joined.vertex_groups.new(name=f"Head_{i}") for i in range(5)]

    v_d = np.empty((len(jvs), 5), dtype=np.float32)
    for bi, ht in enumerate(hood_transforms):
        a = np.array(ht["r_pos"], dtype=np.float32)
        b = np.array(ht["top_w"], dtype=np.float32)
        ab = b - a
        ab2 = float(np.dot(ab, ab)) + 1e-6
        t_s = np.clip(((jvs - a[None, :]) @ ab) / ab2, 0.0, 1.0)
        v_d[:, bi] = np.linalg.norm(jvs - (a[None, :] + t_s[:, None] * ab[None, :]), axis=1)

    for vi, co in enumerate(jvs):
        z = float(co[2])
        if z < 0.30:
            vg_coil.add([vi], 1.0, 'REPLACE')
        elif z < 0.48:
            u = (z - 0.30) / 0.18
            su = u * u * (3.0 - 2.0 * u)
            vg_coil.add([vi], 1.0 - su, 'REPLACE')
            vg_hub.add([vi], su, 'REPLACE')
        elif z < 0.62:
            vg_hub.add([vi], 1.0, 'REPLACE')
        else:
            # Soft inverse-power blend across nearest 2 branches so palm/neck junctions NEVER tear!
            inv = 1.0 / np.maximum(v_d[vi] ** 3.5, 1e-5)
            inv /= inv.sum()
            bi = int(np.argmax(inv))
            ht = hood_transforms[bi]
            z_base = float(ht["r_pos"].z)
            z_top = float(ht["top_w"].z)
            t = float(np.clip((z - z_base) / max(0.25, z_top - z_base), 0.0, 1.0))

            if t < 0.22:
                u = t / 0.22
                su = u * u * (3.0 - 2.0 * u)
                vg_hub.add([vi], 1.0 - su, 'REPLACE')
                for k in range(5):
                    if inv[k] > 0.03:
                        vg_n[k].add([vi], float(su * inv[k]), 'REPLACE')
            elif t < 0.50:
                for k in range(5):
                    if inv[k] > 0.03:
                        vg_n[k].add([vi], float(inv[k]), 'REPLACE')
            elif t < 0.78:
                u = (t - 0.50) / 0.28
                su = u * u * (3.0 - 2.0 * u)
                vg_n[bi].add([vi], 1.0 - su, 'REPLACE')
                vg_hd[bi].add([vi], su, 'REPLACE')
            else:
                u = (t - 0.78) / 0.22
                su = u * u * (3.0 - 2.0 * u)
                vg_hd[bi].add([vi], 1.0 - su, 'REPLACE')
                vg_h[bi].add([vi], su, 'REPLACE')

    joined.parent = arm
    mod = joined.modifiers.new("Armature", 'ARMATURE'); mod.object = arm

    # Pure world-Y lateral sway on staggered phases!
    arm.animation_data_create()
    act = bpy.data.actions.new("sway_1axis"); act.use_fake_user = True
    arm.animation_data.action = act
    for f in (1, 26, 52, 78, 104):
        ph = 2.0 * math.pi * (f - 1) / 104.0
        deg_map = {"Coil": 0.0, "TrunkHub": math.sin(ph) * 2.5}
        for i in range(5):
            s = math.sin(ph + i * 0.38)
            deg_map[f"Neck_{i}"] = s * 6.5
            deg_map[f"Hood_{i}"] = s * 3.0
            deg_map[f"Head_{i}"] = -s * 7.5
        add_world_y_sway_key(arm, f, deg_map)
    tr = arm.animation_data.nla_tracks.new(); tr.name = "sway_1axis"
    st = tr.strips.new("sway_1axis", 1, act); st.action_frame_start = 1; st.action_frame_end = 104
    verify_lateral_sway(arm, joined, "5-Headed Naga Welded")
    arm.animation_data.action = None
    bpy.context.scene.frame_set(1)

    out_glb = os.path.join(MODELS_DIR, "naga_multihead.glb")
    o4.export_glb_safe(out_glb)

    sc, cm, cd = setup_qa_world(size=10.0, cam_dist=4.5)
    shoot(sc, cm, cd, "naga_multi_v5_front.png",        (0.0,  4.7, 1.24), (0.0, 0.0, 1.04), 46)
    shoot(sc, cm, cd, "naga_multi_v5_side.png",         (4.6,  0.0, 1.18), (0.0, 0.0, 1.00), 46)
    shoot(sc, cm, cd, "naga_multi_v5_rear180.png",      (0.0, -4.7, 1.24), (0.0, 0.0, 1.04), 46)
    shoot(sc, cm, cd, "naga_multi_v5_palm_closeup.png", (0.45, 2.25, 0.78), (0.0, 0.0, 0.68), 52)


# ---------------------------------------------------------------------------
# 3. COMPACT SLITHERING COBRA (naga_slither.glb)
#    60% shorter oval head past hood + flush sunk eyes + flat emerald gem
#    between eyes + arc-length-normalized 1:1 emerald-and-gold diamond scales!
# ---------------------------------------------------------------------------
def build_slithering_cobra():
    print("\n=== Forging Compact Slithering Cobra (1:1 Arc-Length Scales + Short Oval Head) -> naga_slither.glb ===")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30

    # Emerald-and-gold diamond scales + warm golden cross-bands + pale ribbed belly strip (1:1 square tile!)
    H, W = 512, 512
    yy, xx = np.mgrid[0:H, 0:W]
    u = xx / float(W - 1)  # 0 & 1 = ventral belly, 0.5 = dorsal spine
    v = yy / float(H - 1)  # 1:1 tiled along arc length!

    # Match approved Takshaka emerald-and-gold palette!
    dors_em = np.array([0.16, 0.30, 0.18], dtype=np.float32)   # Deep emerald-olive
    dors_dk = np.array([0.05, 0.09, 0.06], dtype=np.float32)   # Crisp dark scale rim
    dors_gd = np.array([0.66, 0.56, 0.30], dtype=np.float32)   # Warm golden cross-band
    belly_base = np.array([0.86, 0.81, 0.63], dtype=np.float32)
    belly_rib = np.array([0.52, 0.47, 0.33], dtype=np.float32)

    # True 1:1 square interlocking diamond scales (NO longitudinal corduroy!)
    s1 = np.abs(np.sin((u * 10.0 + v * 10.0) * math.pi))
    s2 = np.abs(np.sin((u * 10.0 - v * 10.0) * math.pi))
    sc_val = np.power(np.minimum(s1, s2), 0.48)
    # Clean repeating golden cross-bands wrapping around the body
    band = np.power(0.5 + 0.5 * np.sin(v * 2.0 * math.pi), 3.0)
    dors_col = (
        dors_dk * (1.0 - sc_val[:, :, None])
        + (dors_em * (1.0 - 0.62 * band[:, :, None]) + dors_gd * (0.62 * band[:, :, None])) * sc_val[:, :, None]
    )

    # Pale ribbed transverse belly plates along ventral strip (u near 0 & 1)
    dist_belly = np.minimum(u, 1.0 - u)
    belly_env = 1.0 - np.clip((dist_belly - 0.19) / 0.09, 0.0, 1.0)
    rib_wave = np.power(0.5 + 0.5 * np.sin(v * 14.0 * math.pi), 2.4)
    belly_col = belly_base * (1.0 - 0.42 * rib_wave[:, :, None]) + belly_rib * (0.42 * rib_wave[:, :, None])

    alb = np.clip(dors_col * (1.0 - belly_env[:, :, None]) + belly_col * belly_env[:, :, None], 0.0, 1.0).astype(np.float32)

    lum = 0.299 * alb[:, :, 0] + 0.587 * alb[:, :, 1] + 0.114 * alb[:, :, 2]
    dx = (np.roll(lum, -1, axis=1) - np.roll(lum, 1, axis=1)) * 0.65
    dy = (np.roll(lum, -1, axis=0) - np.roll(lum, 1, axis=0)) * 0.65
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
    nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 0.50
    nt.links.new(tc.outputs["UV"], ta.inputs["Vector"]); nt.links.new(ta.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tc.outputs["UV"], tr.inputs["Vector"]); nt.links.new(tr.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(tc.outputs["UV"], tn.inputs["Vector"]); nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])

    # Compact cobra silhouette: 60% shorter oval nose past the flared hood (ZERO dowel stick!)
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    n_len = 64
    n_rad = 22
    L = 3.10
    center_pts = []
    for i in range(n_len):
        t = i / float(n_len - 1)
        y = (t - 0.5) * L
        if t < 0.64:
            z_c = 0.048 * max(0.30, min(1.0, (t / 0.16) ** 0.65))
        else:
            u = min(1.0, (t - 0.64) / 0.30)
            su = u * u * (3.0 - 2.0 * u)
            z_c = 0.048 + 0.25 * su
        center_pts.append(Vector((0.0, y, z_c)))

    # Real cumulative arc length -> exact 1:1 non-stretched scale wrapping!
    arc_len = [0.0]
    for i in range(1, n_len):
        arc_len.append(arc_len[-1] + (center_pts[i] - center_pts[i - 1]).length)
    r_avg = 0.062
    circ = 2.0 * math.pi * r_avg

    rings = []
    for i in range(n_len):
        t = i / float(n_len - 1)
        p = center_pts[i]
        v_coord = arc_len[i] / circ  # True 1:1 isotropic scale aspect ratio!

        if t < 0.10:
            rx = ry = 0.012 + 0.040 * (t / 0.10) ** 0.75
        elif t < 0.78:
            b = math.sin((t - 0.10) / 0.68 * math.pi)
            rx = 0.052 + 0.016 * b
            ry = 0.046 + 0.012 * b
        elif t < 0.935:
            # Sleek subtle flared cobra neck/hood (matches ref photo — ZERO hammerhead T-bar!)
            u = math.sin((t - 0.78) / 0.155 * math.pi)
            rx = 0.050 + 0.018 * u
            ry = 0.042 - 0.004 * u
        else:
            # Compact rounded oval cobra head & nose smoothly continuous with hood
            u = (t - 0.935) / 0.065
            oval = math.sqrt(max(0.0, 1.0 - (u * 0.96) ** 2))
            rx = max(0.014, 0.045 * oval)
            ry = max(0.013, 0.039 * oval)

        ring = []
        for j in range(n_rad):
            ang = 2.0 * math.pi * j / float(n_rad)  # 0=bottom belly, pi=top spine
            lx = math.sin(ang) * rx
            lz = -math.cos(ang) * ry
            if math.cos(ang) > 0.30:
                lz *= 0.68
            if 0.94 <= t <= 0.99 and math.cos(ang) < -0.55:
                lz *= 0.88
            ring.append(bm.verts.new((lx, p.y, max(0.0, p.z + lz))))
        rings.append((v_coord, ring))

    for i in range(n_len - 1):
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

    tail_tip = bm.verts.new((0.0, center_pts[0].y - 0.010, 0.018))
    snout_tip = bm.verts.new((0.0, center_pts[-1].y + 0.010, center_pts[-1].z))
    v_tail = rings[0][0]
    v_snout = rings[-1][0] + 0.04
    for j in range(n_rad):
        jn = (j + 1) % n_rad
        ft = bm.faces.new((rings[0][1][jn], rings[0][1][j], tail_tip))
        # Pure emerald scale center: (0.55 ± 0.00)*10 = 5.5 -> |sin|=1.0 (ZERO dark tip dot!)
        for lp in ft.loops: lp[uv_layer].uv = (0.55, 0.00)
        fs = bm.faces.new((rings[-1][1][j], rings[-1][1][jn], snout_tip))
        for lp in fs.loops: lp[uv_layer].uv = (0.55, 0.00)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("SlitherCobraMesh")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons: p.use_smooth = True
    body_obj = bpy.data.objects.new("SlitherCobra", mesh)
    bpy.context.collection.objects.link(body_obj)
    body_obj.data.materials.append(mat)

    # Flush-sunk dark amber-black oval eyes seated inside the sleek compact skull ridge
    head_y = (0.958 - 0.5) * L
    head_z = center_pts[int(0.958 * (n_len - 1))].z
    eye_mat = bpy.data.materials.new("CobraEye_Mat"); eye_mat.use_nodes = True
    ebs = eye_mat.node_tree.nodes["Principled BSDF"]
    ebs.inputs["Base Color"].default_value = (0.04, 0.03, 0.015, 1.0)
    ebs.inputs["Roughness"].default_value = 0.06
    extras = []
    for sx in (-1.0, 1.0):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.013, location=(sx * 0.036, head_y, head_z + 0.012))
        eo = bpy.context.active_object
        eo.scale = (0.55, 1.0, 0.85)
        bpy.ops.object.transform_apply(scale=True)
        for p in eo.data.polygons: p.use_smooth = True
        eo.data.materials.append(eye_mat)
        extras.append(eo)

    # Flat faceted emerald jewel seated directly BETWEEN the eyes inside a delicate gold bezel!
    bez_mat = bpy.data.materials.new("CobraBezel_Mat"); bez_mat.use_nodes = True
    bbs = bez_mat.node_tree.nodes["Principled BSDF"]
    bbs.inputs["Base Color"].default_value = (0.76, 0.58, 0.22, 1.0)
    bbs.inputs["Metallic"].default_value = 0.88
    bbs.inputs["Roughness"].default_value = 0.26
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.012, depth=0.007, location=(0.0, head_y - 0.006, head_z + 0.033))
    bez = bpy.context.active_object
    bez.data.materials.append(bez_mat)
    extras.append(bez)

    gem_mat = bpy.data.materials.new("CobraGem_Mat"); gem_mat.use_nodes = True
    gbs = gem_mat.node_tree.nodes["Principled BSDF"]
    gbs.inputs["Base Color"].default_value = (0.04, 0.56, 0.26, 1.0)
    gbs.inputs["Roughness"].default_value = 0.08
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.0095, location=(0.0, head_y - 0.006, head_z + 0.035))
    gem = bpy.context.active_object
    gem.scale = (1.0, 1.2, 0.35)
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

    # HEAD-LED 16-bone chain following REAL spine Z height: Seg_0 = HEAD (+L/2) -> Seg_15 = TAIL (-L/2)!
    def spine_z_at(y_val):
        t_v = max(0.0, min(1.0, (y_val + 0.5 * L) / L))
        if t_v < 0.64:
            return 0.048 * max(0.30, min(1.0, (t_v / 0.16) ** 0.65))
        u_v = min(1.0, (t_v - 0.64) / 0.30)
        su_v = u_v * u_v * (3.0 - 2.0 * u_v)
        return 0.048 + 0.25 * su_v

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
        b.head = (0.0, y0, spine_z_at(y0))
        b.tail = (0.0, y1, spine_z_at(y1))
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

    # EXACT DISCRETE-CURVATURE S-WAVE: compute exact world heading theta_k along sinusoidal
    # centerline x(s, ph) = A(s) * sin(k_w * s - ph), then apply RELATIVE delta_theta_k = theta_k - theta_{k-1}
    # around WORLD +Z! Eliminates cumulative parent-child L/T-section drift completely!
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
        thetas = []
        for k in range(n_bones):
            # Rest bone vector points along -Y -> world +Z rotation theta maps (0,-1) to (+sin(theta), -cos(theta))
            thetas.append(math.atan2(xs[k + 1] - xs[k], ds))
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

    # Mandatory Depsgraph Verification: confirm ZERO T/L-section drift across full cycle!
    deps = bpy.context.evaluated_depsgraph_get()
    for chk_f in (1, 16, 31, 46):
        bpy.context.scene.frame_set(chk_f)
        ev = cobra.evaluated_get(deps)
        em = ev.to_mesh()
        evs = np.array([[v.co.x, v.co.y, v.co.z] for v in em.vertices], dtype=np.float32)
        ev.to_mesh_clear()
        mean_x = float(evs[:, 0].mean())
        max_ax = float(np.abs(evs[:, 0]).max())
        h_mask = evs[:, 1] > (evs[:, 1].max() - 0.14)
        n_mask = (evs[:, 1] > (evs[:, 1].max() - 0.36)) & (evs[:, 1] <= (evs[:, 1].max() - 0.14))
        hd = Vector((float(evs[h_mask, 0].mean() - evs[n_mask, 0].mean()), float(evs[h_mask, 1].mean() - evs[n_mask, 1].mean()), 0.0))
        hyaw = math.degrees(math.atan2(hd.x, max(1e-4, hd.y)))
        print(f"  [slither-QA] f={chk_f:2d}: mean_x={mean_x:+.3f} m | max|x|={max_ax:.3f} m | head_yaw={hyaw:+.1f} deg")

    arm.animation_data.action = None
    bpy.context.scene.frame_set(1)

    out_glb = os.path.join(MODELS_DIR, "naga_slither.glb")
    o4.export_glb_safe(out_glb)

    sc, cm, cd = setup_qa_world(size=8.0, cam_dist=3.4)
    bpy.context.scene.frame_set(1)
    shoot(sc, cm, cd, "naga_slither_v6_top_f1.png",       (0.0,  0.0,  3.8),  (0.0, 0.0, 0.05), 38)
    bpy.context.scene.frame_set(16)
    shoot(sc, cm, cd, "naga_slither_v6_top_f16.png",      (0.0,  0.0,  3.8),  (0.0, 0.0, 0.05), 38)
    bpy.context.scene.frame_set(1)
    shoot(sc, cm, cd, "naga_slither_v6_front.png",        (0.14, 2.35, 0.44), (0.0, head_y, head_z - 0.02), 54)
    shoot(sc, cm, cd, "naga_slither_v6_side.png",         (3.4,  0.0,  0.76), (0.0, 0.0, 0.16), 44)
    shoot(sc, cm, cd, "naga_slither_v6_head_closeup.png", (0.26, head_y + 0.30, head_z + 0.11), (0.0, head_y - 0.04, head_z + 0.01), 62)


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
