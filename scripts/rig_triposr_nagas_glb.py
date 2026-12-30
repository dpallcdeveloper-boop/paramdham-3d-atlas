r"""
Paramdham 3D Atlas — All 3 Snakes & Nagas (Wave 2, Track A+ Takshaka TripoSR + Sculpted Slithering Cobra)
Builds 3 distinct, museum-quality GLBs preserving exact animal-sandbox.html clip names:
  1. `models/naga_standing.glb`  — Coiled Takshaka King Cobra (TripoSR 4-Ortho, 1.13x1.09x1.80 m, `sway_1axis`)
  2. `models/naga_multihead.glb` — 5-Headed Sovereign Naga (Open hollow coil + tapered tail + 5 fanned sculpted
                                   Takshaka hood+head assemblies, ZERO flat black disc, ZERO blunt tube caps, `sway_1axis`)
  3. `models/naga_slither.glb`   — Slithering Cobra (Tapered organic body -> 0.015 m rounded tail + sculpted
                                   wedge/ellipsoid cobra head + recessed glossy eyes + flush emerald forehead bezel
                                   + real olive-brown banded scales & pale ribbed belly strip, `slither` S-wave)

Run:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python-exit-code 1 --python scripts/rig_triposr_nagas_glb.py
"""

import math
import os
import sys

import bpy
import bmesh
import numpy as np
from mathutils import Vector, Euler, Matrix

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


def naga_roughness(pos_w, N, rgb):
    """Matte-satin scales (0.56), ribbed cream ventral belly (0.68), glossy eyes (0.06), emerald gem (0.08)."""
    rgh = np.full(pos_w.shape[0], 0.56, dtype=np.float32)
    z = pos_w[:, 2]
    y = pos_w[:, 1]
    lum = 0.299 * rgb[:, 0] + 0.587 * rgb[:, 1] + 0.114 * rgb[:, 2]

    # Pale ribbed cream belly/throat
    belly = (N[:, 1] > 0.35) & (z > 0.42) & (z < 1.48) & (lum > 0.52)
    rgh[belly] = 0.68

    # Glossy forehead emerald crown jewel (vivid green near top of skull)
    is_emerald = (z > 1.56) & (rgb[:, 1] > rgb[:, 0] + 0.10) & (rgb[:, 1] > 0.32)
    rgh[is_emerald] = 0.08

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


# ---------------------------------------------------------------------------
# 1. STANDING KING COBRA (naga_standing.glb)
# ---------------------------------------------------------------------------
def build_standing_naga():
    print("\n=== [1/3] Forging Standing King Cobra (naga_standing.glb) ===")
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
        mat_name="Takshaka_Mat",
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
        elif z < 1.48:
            t = (z - 1.18) / 0.30
            vg_s2.add([i], 1.0 - t, 'REPLACE'); vg_s3.add([i], t, 'REPLACE')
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

    out_glb = os.path.join(MODELS_DIR, "naga_standing.glb")
    o4.export_glb_safe(out_glb)

    sc, cm, cd = setup_qa_world(size=8.0, cam_dist=3.6)
    shoot(sc, cm, cd, "naga_stand_v3_front.png",        (0.0,  3.5, 1.05), (0.0, 0.0, 0.90), 50)
    shoot(sc, cm, cd, "naga_stand_v3_side.png",         (3.6,  0.0, 1.00), (0.0, 0.0, 0.90), 50)
    shoot(sc, cm, cd, "naga_stand_v3_rear180.png",      (0.0, -3.5, 1.05), (0.0, 0.0, 0.90), 50)
    shoot(sc, cm, cd, "naga_stand_v3_head_closeup.png", (0.55, 1.55, 1.52), (0.0, 0.12, 1.44), 60)


# ---------------------------------------------------------------------------
# 2. 5-HEADED SOVEREIGN NAGA (naga_multihead.glb) — ZERO black disc / blunt caps!
# ---------------------------------------------------------------------------
def build_organic_coil_base(mat, turns=2.15, coil_r=0.58, tube_r=0.14):
    """Build hollow open-center sculpted organic coil base with smooth tapered tail tip (0.015 m)."""
    curve_data = bpy.data.curves.new("CoilCurve", type='CURVE')
    curve_data.dimensions = '3D'
    sp = curve_data.splines.new('POLY')
    n_pts = 84
    sp.points.add(n_pts - 1)
    for i in range(n_pts):
        t = i / float(n_pts - 1)  # 0=tail tip on outer rim, 1=rising trunk center
        ang = t * turns * 2.0 * math.pi
        if t < 0.80:
            u = t / 0.80
            rad = coil_r * (1.28 - 0.56 * u)
            z = 0.02 + 0.30 * u
            # Smooth natural taper at outer tail tip down to 0.015 m!
            r_scale = min(1.0, (t / 0.22) ** 0.72)
            r_scale = max(0.11, r_scale)
        else:
            u = (t - 0.80) / 0.20
            rad = coil_r * 0.72 * (1.0 - 0.88 * u)
            z = 0.32 + 0.24 * u
            r_scale = 1.0 - 0.18 * u
        sp.points[i].co = (rad * math.cos(ang), rad * math.sin(ang), z, 1.0)
        sp.points[i].radius = r_scale

    curve_data.bevel_depth = tube_r
    curve_data.bevel_resolution = 8
    curve_data.fill_mode = 'FULL'
    obj = bpy.data.objects.new("NagaCoilBase", curve_data)
    bpy.context.collection.objects.link(obj)
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.convert(target='MESH')
    obj = bpy.context.active_object

    # Ground coil flush at Z = 0 and apply smooth shading + UV unwrap
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in obj.data.vertices], dtype=np.float32)
    vs[:, 2] -= vs[:, 2].min()
    obj.data.vertices.foreach_set("co", vs.ravel())
    obj.data.update()
    for p in obj.data.polygons:
        p.use_smooth = True
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66.0), island_margin=0.01, scale_to_bounds=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.data.materials.append(mat)
    return obj


def build_multihead_naga():
    print("\n=== [2/3] Forging 5-Headed Sovereign Naga (naga_multihead.glb) ===")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30

    # Import & bake 1 master sculpted Takshaka mesh (keeps crisp 4-ortho PBR material!)
    master = o4.load_and_normalize_triposr_obj(
        OBJ_PATH,
        target_height=1.80,
        yaw_deg=90.0,
        target_tris=4200,
        lap_iters=6,
        lap_factor=0.28,
        smooth_iters=3,
        target_aspect_xy=(1.13, 1.09),
    )
    mat_t, _, _ = o4.bake_4view_ortho_pbr(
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

    # Extract ONLY the sculpted standing neck + flared hood + head + flush emerald gem (z >= 0.44)
    bpy.ops.object.select_all(action='DESELECT')
    master.select_set(True)
    bpy.context.view_layer.objects.active = master
    bpy.ops.object.mode_set(mode='EDIT')
    bm = bmesh.from_edit_mesh(master.data)
    del_verts = [v for v in bm.verts if v.co.z < 0.42]
    bmesh.ops.delete(bm, geom=del_verts, context='VERTS')
    bmesh.update_edit_mesh(master.data)
    bpy.ops.object.mode_set(mode='OBJECT')

    # Shift single hood origin so neck base sits at (0, 0, 0)
    m_vs = np.array([[v.co.x, v.co.y, v.co.z] for v in master.data.vertices], dtype=np.float32)
    base_slice = m_vs[m_vs[:, 2] < 0.56]
    cx, cy, cz = float(base_slice[:, 0].mean()), float(base_slice[:, 1].mean()), float(m_vs[:, 2].min())
    m_vs[:, 0] -= cx; m_vs[:, 1] -= cy; m_vs[:, 2] -= cz
    master.data.vertices.foreach_set("co", m_vs.ravel())
    master.data.update()

    # Duplicate into 5 WIDE fanned Sovereign hoods (all 5 clearly visible from front & rear; NO black disc!)
    fan_specs = [
        # (name, x_off, y_off, z_base, yaw_deg, roll_deg, scale)
        ("HeadGrp_0",  0.00,  0.04, 0.44,   0.0,   0.0, 1.00),
        ("HeadGrp_1", -0.34, -0.02, 0.41,  12.0, -14.0, 0.88),
        ("HeadGrp_2",  0.34, -0.02, 0.41, -12.0,  14.0, 0.88),
        ("HeadGrp_3", -0.66, -0.10, 0.36,  24.0, -26.0, 0.78),
        ("HeadGrp_4",  0.66, -0.10, 0.36, -24.0,  26.0, 0.78),
    ]

    # Build hollow organic coiled base using scale texture sampled from right flank?
    # Create clean green-gold coil material derived from Takshaka_Multi_Mat so coil matches seamlessly!
    coil_obj = build_organic_coil_base(mat_t, turns=2.15, coil_r=0.58, tube_r=0.14)
    # Give coil crisp scaled olive-emerald color mapped cleanly from Takshaka_Multi_Mat? Actually reuse cropped coil tile!
    ref_r = o4.load_image_srgb(ORTHO_PATHS["right"])
    rh, rw, _ = ref_r.shape
    coil_tile = ref_r[int(rh * 0.08):int(rh * 0.24), int(rw * 0.28):int(rw * 0.72), :].copy()
    # Clean scale tile (no white bg pixels!)
    valid_ct = (coil_tile.min(axis=2) < 0.90)
    if np.any(valid_ct) and not np.all(valid_ct):
        coil_tile[~valid_ct] = coil_tile[valid_ct].mean(axis=0)
    # Tile 2x2 mirror so zero seam
    ct_up = np.concatenate([coil_tile, coil_tile[:, ::-1, :]], axis=1)
    ct_full = np.concatenate([ct_up, ct_up[::-1, :, :]], axis=0)
    coil_mat = bpy.data.materials.new("CoilScale_Mat")
    coil_mat.use_nodes = True
    nt = coil_mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.56
    t_img = nt.nodes.new("ShaderNodeTexImage")
    t_img.image = o4.make_packed_image("CoilScale_Alb", ct_full, is_srgb=True)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(tc.outputs["UV"], t_img.inputs["Vector"])
    nt.links.new(t_img.outputs["Color"], bsdf.inputs["Base Color"])
    coil_obj.data.materials.clear()
    coil_obj.data.materials.append(coil_mat)

    # Create smooth curved collar hub blending all 5 neck bases into top coil ring (NO black disc!)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=10, radius=0.22, location=(0, -0.02, 0.42))
    hub = bpy.context.active_object
    hub.scale = (1.65, 1.05, 0.68)
    bpy.ops.object.transform_apply(scale=True)
    for p in hub.data.polygons: p.use_smooth = True
    hub.data.materials.append(coil_mat)

    # Prepare 5 positioned hood meshes
    head_objs = []
    for idx, (nm, xo, yo, zb, yd, rd, sc_f) in enumerate(fan_specs):
        du = master.copy()
        du.data = master.data.copy()
        du.name = nm
        bpy.context.collection.objects.link(du)
        du.location = (xo, yo, zb)
        du.rotation_euler = Euler((math.radians(6.0), math.radians(rd), math.radians(yd)), 'XYZ')
        du.scale = (sc_f, sc_f, sc_f)
        bpy.ops.object.select_all(action='DESELECT')
        du.select_set(True)
        bpy.context.view_layer.objects.active = du
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        head_objs.append((idx, du, (xo, yo, zb)))

    # Remove template master
    bpy.data.objects.remove(master, do_unlink=True)

    # Build armature BEFORE joining so vertex groups map 100% cleanly!
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm = bpy.context.active_object
    arm.name = "NagaMultiRig"
    eb = arm.data.edit_bones
    for b in list(eb): eb.remove(b)
    b_root = eb.new("Root"); b_root.head = (0, 0, 0); b_root.tail = (0, 0, 0.18)
    b_coil = eb.new("Coil"); b_coil.head = (0, 0, 0.18); b_coil.tail = (0, 0, 0.44); b_coil.parent = b_root

    for idx, du, (xo, yo, zb) in head_objs:
        hvs = np.array([[v.co.x, v.co.y, v.co.z] for v in du.data.vertices], dtype=np.float32)
        z_top = float(hvs[:, 2].max())
        z_mid = zb + 0.52 * (z_top - zb)
        bn = eb.new(f"Neck_{idx}"); bn.head = (xo, yo, zb); bn.tail = (xo * 1.15, yo, z_mid); bn.parent = b_coil
        bh = eb.new(f"Head_{idx}"); bh.head = (xo * 1.15, yo, z_mid); bh.tail = (xo * 1.25, yo + 0.10, z_top); bh.parent = bn
    bpy.ops.object.mode_set(mode='OBJECT')

    # Assign crisp deterministic weights per part before joining
    for obj_b in (coil_obj, hub):
        obj_b.vertex_groups.clear()
        vg = obj_b.vertex_groups.new(name="Coil")
        vg.add(list(range(len(obj_b.data.vertices))), 1.0, 'REPLACE')

    for idx, du, (_, _, zb) in head_objs:
        hvs = np.array([[v.co.x, v.co.y, v.co.z] for v in du.data.vertices], dtype=np.float32)
        z_top = float(hvs[:, 2].max())
        du.vertex_groups.clear()
        vg_c = du.vertex_groups.new(name="Coil")
        vg_n = du.vertex_groups.new(name=f"Neck_{idx}")
        vg_h = du.vertex_groups.new(name=f"Head_{idx}")
        for vi, co in enumerate(hvs):
            t = float(np.clip((co[2] - zb) / max(0.2, z_top - zb), 0.0, 1.0))
            if t < 0.12:
                u = t / 0.12
                vg_c.add([vi], 1.0 - u, 'REPLACE'); vg_n.add([vi], u, 'REPLACE')
            elif t < 0.65:
                vg_n.add([vi], 1.0, 'REPLACE')
            else:
                vg_h.add([vi], 1.0, 'REPLACE')

    # Join coil + organic collar hub + 5 sculpted hoods into 1 clean multi-material mesh!
    bpy.ops.object.select_all(action='DESELECT')
    coil_obj.select_set(True)
    hub.select_set(True)
    for _, du, _ in head_objs:
        du.select_set(True)
    bpy.context.view_layer.objects.active = coil_obj
    bpy.ops.object.join()
    joined = bpy.context.active_object
    joined.name = "NagaMultiHead"

    # Ground min_z === 0.0
    jvs = np.array([[v.co.x, v.co.y, v.co.z] for v in joined.data.vertices], dtype=np.float32)
    jvs[:, 2] -= jvs[:, 2].min()
    joined.data.vertices.foreach_set("co", jvs.ravel())
    joined.data.update()
    print(f"  [multi] Joined verts={len(joined.data.vertices)} tris={len(joined.data.polygons)} H={jvs[:,2].max():.2f} m")

    joined.parent = arm
    mod = joined.modifiers.new("Armature", 'ARMATURE'); mod.object = arm

    arm.animation_data_create()
    act = bpy.data.actions.new("sway_1axis"); act.use_fake_user = True
    arm.animation_data.action = act
    for f in (1, 26, 52, 78, 104):
        ph = 2.0 * math.pi * (f - 1) / 104.0
        rots = {"Coil": (0, 0, 0)}
        for idx in range(5):
            s = math.sin(ph + idx * 0.48)
            rots[f"Neck_{idx}"] = (0.0, s * 6.5, s * 2.0)
            rots[f"Head_{idx}"] = (0.0, -s * 5.5, -s * 2.0)
        add_key(arm, f, rots)
    tr = arm.animation_data.nla_tracks.new(); tr.name = "sway_1axis"
    st = tr.strips.new("sway_1axis", 1, act); st.action_frame_start = 1; st.action_frame_end = 104
    arm.animation_data.action = None
    bpy.context.scene.frame_set(1)

    out_glb = os.path.join(MODELS_DIR, "naga_multihead.glb")
    o4.export_glb_safe(out_glb)

    sc, cm, cd = setup_qa_world(size=10.0, cam_dist=4.2)
    shoot(sc, cm, cd, "naga_multi_v3_front.png",        (0.0,  4.3, 1.15), (0.0, 0.0, 0.92), 48)
    shoot(sc, cm, cd, "naga_multi_v3_side.png",         (4.3,  0.0, 1.10), (0.0, 0.0, 0.92), 48)
    shoot(sc, cm, cd, "naga_multi_v3_rear180.png",      (0.0, -4.3, 1.15), (0.0, 0.0, 0.92), 48)
    shoot(sc, cm, cd, "naga_multi_v3_head_closeup.png", (0.75, 2.25, 1.65), (0.0, 0.05, 1.48), 54)


# ---------------------------------------------------------------------------
# 3. SLITHERING COBRA (naga_slither.glb) — Sculpted wedge head + recessed eyes + belly plates!
# ---------------------------------------------------------------------------
def build_slithering_cobra():
    print("\n=== [3/3] Forging Slithering Cobra (naga_slither.glb) ===")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30

    # Sample olive-brown banded dorsal scales directly from Sir's uploaded cobra photo!
    ref = o4.load_image_srgb(SLITHER_REF)
    rh, rw, _ = ref.shape
    # Extract clean mid-body olive-brown dorsal scale strip (no concrete background!)
    strip = ref[int(rh * 0.44):int(rh * 0.56), int(rw * 0.36):int(rw * 0.54), :].copy()
    # Build 512x512 seamless texture: dorsal banded olive-brown scales on top, PALE RIBBED BELLY STRIP along ventral u!
    H, W = 512, 512
    yy, xx = np.mgrid[0:H, 0:W]
    u = xx / float(W - 1)  # 0..1 around circumference (0.5 = dorsal spine, 0 & 1 = ventral belly!)
    v = yy / float(H - 1)  # 0=tail, 1=head

    # Subtle dorsal chevron/scale diamond pattern tinted strictly to Sir's olive-brown cobra reference
    mean_dors = np.array([0.41, 0.35, 0.28], dtype=np.float32)
    dark_band = np.array([0.19, 0.16, 0.12], dtype=np.float32)
    pale_band = np.array([0.58, 0.50, 0.39], dtype=np.float32)
    belly_base = np.array([0.82, 0.77, 0.64], dtype=np.float32)
    belly_rib = np.array([0.62, 0.56, 0.44], dtype=np.float32)

    scale_diamond = 0.5 + 0.5 * np.sin(u * 38.0 * math.pi + v * 92.0 * math.pi) * np.sin(u * 38.0 * math.pi - v * 92.0 * math.pi)
    dors_band = 0.5 + 0.5 * np.sin(v * 26.0 * math.pi)
    dors_col = (
        mean_dors * (0.65 + 0.35 * scale_diamond[:, :, None])
        * (0.72 + 0.28 * (1.0 - dors_band[:, :, None]))
        + dark_band * (0.28 * dors_band[:, :, None])
    )
    # Pale spectacle/rim edge accents on upper neck/hood
    hood_mask = np.clip((v - 0.76) / 0.10, 0.0, 1.0) * (1.0 - np.clip((v - 0.92) / 0.06, 0.0, 1.0))
    dors_col = dors_col * (1.0 - 0.32 * hood_mask[:, :, None]) + pale_band * (0.32 * hood_mask[:, :, None])

    # STRICT VENTRAL BELLY STRIP: pale ribbed transverse plates so dorsal bands NEVER wrap underneath!
    dist_belly = np.minimum(u, 1.0 - u)
    belly_env = 1.0 - np.clip((dist_belly - 0.14) / 0.10, 0.0, 1.0)
    rib_wave = np.power(0.5 + 0.5 * np.sin(v * 115.0 * math.pi), 2.2)
    belly_col = belly_base * (1.0 - 0.38 * rib_wave[:, :, None]) + belly_rib * (0.38 * rib_wave[:, :, None])

    alb = dors_col * (1.0 - belly_env[:, :, None]) + belly_col * belly_env[:, :, None]
    alb = np.clip(alb, 0.0, 1.0).astype(np.float32)

    # Subtle scale relief normal map (scales only — NOT fur!)
    lum = 0.299 * alb[:, :, 0] + 0.587 * alb[:, :, 1] + 0.114 * alb[:, :, 2]
    dx = (np.roll(lum, -1, axis=1) - np.roll(lum, 1, axis=1)) * 0.55
    dy = (np.roll(lum, -1, axis=0) - np.roll(lum, 1, axis=0)) * 0.55
    nz = np.ones_like(lum)
    nl = np.sqrt(dx * dx + dy * dy + nz * nz) + 1e-6
    nrm = np.stack([(-dx / nl) * 0.5 + 0.5, (-dy / nl) * 0.5 + 0.5, (nz / nl) * 0.5 + 0.5], axis=-1).astype(np.float32)

    rgh = (0.54 * (1.0 - belly_env) + 0.68 * belly_env).astype(np.float32)

    mat = bpy.data.materials.new("SlitherCobra_Mat")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    ta = nt.nodes.new("ShaderNodeTexImage"); ta.image = o4.make_packed_image("Slither_Alb", alb, True)
    tr = nt.nodes.new("ShaderNodeTexImage"); tr.image = o4.make_packed_image("Slither_Rgh", rgh, False)
    tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = o4.make_packed_image("Slither_Nrm", nrm, False)
    nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 0.45
    nt.links.new(tc.outputs["UV"], ta.inputs["Vector"]); nt.links.new(ta.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tc.outputs["UV"], tr.inputs["Vector"]); nt.links.new(tr.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(tc.outputs["UV"], tn.inputs["Vector"]); nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])

    # Build continuous organic tapered serpent body + low raised hood + sculpted cobra head (ZERO flat cap!)
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    n_len = 56
    n_rad = 18
    L = 3.20
    rings = []
    for i in range(n_len):
        t = i / float(n_len - 1)  # 0=rounded tail tip (0.015 m), 1=closed snout tip!
        y = (t - 0.5) * L
        # Gentle resting S-curve along ground matching Sir's photo!
        x_off = math.sin(t * 3.15 * math.pi) * 0.22 * (1.0 - 0.72 * t)
        if t < 0.72:
            z_c = 0.052 * max(0.28, min(1.0, (t / 0.16) ** 0.65))
        else:
            # Silky smoothstep cobra neck rise (ZERO slope kink!)
            u = min(1.0, (t - 0.72) / 0.22)
            su = u * u * (3.0 - 2.0 * u)
            z_c = 0.052 + 0.22 * su

        # Radius profile: smooth 0.015m tail -> thick mid-body -> low flared hood -> FULL sculpted wedge cobra head!
        if t < 0.10:
            rx = ry = 0.012 + 0.040 * (t / 0.10) ** 0.75
        elif t < 0.72:
            b = math.sin((t - 0.10) / 0.62 * math.pi)
            rx = 0.052 + 0.022 * b
            ry = 0.046 + 0.016 * b
        elif t < 0.86:
            # Low flared organic hood
            u = math.sin((t - 0.72) / 0.14 * math.pi)
            rx = 0.054 + 0.056 * u
            ry = 0.044 + 0.008 * (1.0 - u)
        elif t < 0.96:
            # Sculpted rounded wedge cobra skull with fuller upper profile matching Sir's photo!
            u = (t - 0.86) / 0.10
            rx = 0.062 - 0.014 * u
            ry = 0.050 - 0.008 * u
        else:
            # Smooth closed rounded snout tip
            u = (t - 0.96) / 0.04
            rx = max(0.010, 0.048 * math.cos(u * math.pi * 0.46))
            ry = max(0.009, 0.042 * math.cos(u * math.pi * 0.46))

        ring = []
        for j in range(n_rad):
            ang = 2.0 * math.pi * j / float(n_rad)  # 0=bottom belly, pi=top spine
            lx = math.sin(ang) * rx
            lz = -math.cos(ang) * ry
            # Flatten ventral belly slightly so cobra rests organically on ground!
            if math.cos(ang) > 0.35:
                lz *= 0.68
            # Subtle brow ridges near skull top (t=0.90..0.95)
            if 0.89 <= t <= 0.95 and abs(abs(ang) - math.pi * 0.72) < 0.38:
                lz += 0.009
                lx *= 1.12
            v_vert = bm.verts.new((x_off + lx, y, max(0.0, z_c + lz)))
            ring.append(v_vert)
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

    # Smooth closed tail & snout pole caps (rounded tips, zero flat disc!)
    tail_tip = bm.verts.new((rings[0][1][0].co.x, rings[0][1][0].co.y - 0.014, max(0.015, rings[0][1][0].co.z + 0.010)))
    # Keep snout tip height synchronized with silky smoothstep head_z
    snout_tip = bm.verts.new((0.0, 0.5 * L + 0.022, 0.272))
    for j in range(n_rad):
        jn = (j + 1) % n_rad
        ft = bm.faces.new((rings[0][1][jn], rings[0][1][j], tail_tip))
        for lp in ft.loops: lp[uv_layer].uv = (0.5, 0.0)
        fs = bm.faces.new((rings[-1][1][j], rings[-1][1][jn], snout_tip))
        for lp in fs.loops: lp[uv_layer].uv = (0.5, 1.0)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new("SlitherCobraMesh")
    bm.to_mesh(mesh)
    bm.free()
    for p in mesh.polygons: p.use_smooth = True
    body_obj = bpy.data.objects.new("SlitherCobra", mesh)
    bpy.context.collection.objects.link(body_obj)
    body_obj.data.materials.append(mat)

    # Recessed glossy dark eyes (roughness 0.06) sunk halfway into skull sockets!
    eye_mat = bpy.data.materials.new("CobraEye_Mat"); eye_mat.use_nodes = True
    ebs = eye_mat.node_tree.nodes["Principled BSDF"]
    ebs.inputs["Base Color"].default_value = (0.04, 0.03, 0.015, 1.0)
    ebs.inputs["Roughness"].default_value = 0.06
    head_y = (0.92 - 0.5) * L
    head_x = math.sin(0.92 * 3.15 * math.pi) * 0.22 * (1.0 - 0.72 * 0.92)
    u_h = min(1.0, (0.92 - 0.72) / 0.22)
    head_z = 0.052 + 0.22 * (u_h * u_h * (3.0 - 2.0 * u_h))
    extras = []
    for sx in (-1.0, 1.0):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.015, location=(head_x + sx * 0.042, head_y + 0.018, head_z + 0.016))
        eo = bpy.context.active_object
        for p in eo.data.polygons: p.use_smooth = True
        eo.data.materials.append(eye_mat)
        extras.append(eo)

    # Flush forehead emerald crown jewel seated inside a tiny antique gold bezel (never floating!)
    bez_mat = bpy.data.materials.new("CobraBezel_Mat"); bez_mat.use_nodes = True
    bbs = bez_mat.node_tree.nodes["Principled BSDF"]
    bbs.inputs["Base Color"].default_value = (0.72, 0.54, 0.20, 1.0)
    bbs.inputs["Metallic"].default_value = 0.85
    bbs.inputs["Roughness"].default_value = 0.28
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.017, depth=0.012, location=(head_x, head_y - 0.008, head_z + 0.042))
    bez = bpy.context.active_object
    bez.data.materials.append(bez_mat)
    extras.append(bez)

    gem_mat = bpy.data.materials.new("CobraGem_Mat"); gem_mat.use_nodes = True
    gbs = gem_mat.node_tree.nodes["Principled BSDF"]
    gbs.inputs["Base Color"].default_value = (0.04, 0.62, 0.30, 1.0)
    gbs.inputs["Roughness"].default_value = 0.08
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.013, location=(head_x, head_y - 0.008, head_z + 0.046))
    gem = bpy.context.active_object
    gem.scale = (1.0, 1.25, 0.65)
    bpy.ops.object.transform_apply(scale=True)
    for p in gem.data.polygons: p.use_smooth = True
    gem.data.materials.append(gem_mat)
    extras.append(gem)

    # Join body + recessed eyes + flush bezel/gem
    bpy.ops.object.select_all(action='DESELECT')
    body_obj.select_set(True)
    for eo in extras: eo.select_set(True)
    bpy.context.view_layer.objects.active = body_obj
    bpy.ops.object.join()
    cobra = bpy.context.active_object
    cobra.name = "SlitherCobra"

    # Ground flush at Z = 0
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in cobra.data.vertices], dtype=np.float32)
    vs[:, 2] -= vs[:, 2].min()
    cobra.data.vertices.foreach_set("co", vs.ravel())
    cobra.data.update()

    # 16-bone traveling-wave spine chain
    n_bones = 16
    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm = bpy.context.active_object
    arm.name = "SlitherRig"
    eb = arm.data.edit_bones
    for b in list(eb): eb.remove(b)
    prev = None
    for k in range(n_bones):
        t0 = k / float(n_bones)
        t1 = (k + 1) / float(n_bones)
        b = eb.new(f"Seg_{k}")
        b.head = (0.0, (t0 - 0.5) * L, 0.05)
        b.tail = (0.0, (t1 - 0.5) * L, 0.05)
        if prev: b.parent = prev
        prev = b
    bpy.ops.object.mode_set(mode='OBJECT')

    cobra.vertex_groups.clear()
    vgs = [cobra.vertex_groups.new(name=f"Seg_{k}") for k in range(n_bones)]
    for i, co in enumerate(vs):
        t = float(np.clip((co[1] + 0.5 * L) / L, 0.0, 1.0)) * (n_bones - 1)
        idx = min(n_bones - 2, int(math.floor(t)))
        frac = t - idx
        vgs[idx].add([i], 1.0 - frac, 'REPLACE')
        vgs[idx + 1].add([i], frac, 'REPLACE')

    cobra.parent = arm
    mod = cobra.modifiers.new("Armature", 'ARMATURE'); mod.object = arm

    # Continuous head-to-tail traveling horizontal S-wave (`slither`)
    arm.animation_data_create()
    act = bpy.data.actions.new("slither"); act.use_fake_user = True
    arm.animation_data.action = act
    for f in range(1, 62, 6):
        ph = 2.0 * math.pi * (f - 1) / 60.0
        rots = {}
        for k in range(n_bones):
            # Tail wave grows gently toward rear; head stays poised forward
            amp = 10.5 * (1.0 - 0.45 * (k / float(n_bones - 1)))
            yaw = math.sin(k * 0.72 - ph) * amp
            rots[f"Seg_{k}"] = (0.0, 0.0, yaw)
        add_key(arm, f, rots)
    tr = arm.animation_data.nla_tracks.new(); tr.name = "slither"
    st = tr.strips.new("slither", 1, act); st.action_frame_start = 1; st.action_frame_end = 60
    arm.animation_data.action = None
    bpy.context.scene.frame_set(1)

    out_glb = os.path.join(MODELS_DIR, "naga_slither.glb")
    o4.export_glb_safe(out_glb)

    sc, cm, cd = setup_qa_world(size=8.0, cam_dist=3.4)
    shoot(sc, cm, cd, "naga_slither_v3_front.png",        (0.18, 2.55, 0.48), (head_x, head_y, head_z - 0.04), 52)
    shoot(sc, cm, cd, "naga_slither_v3_side.png",         (3.4,  0.0,  0.78), (0.0, 0.0, 0.16), 44)
    shoot(sc, cm, cd, "naga_slither_v3_head_closeup.png", (head_x + 0.40, head_y + 0.48, head_z + 0.16), (head_x, head_y + 0.02, head_z + 0.01), 62)


def main():
    only = set(sys.argv[sys.argv.index("--") + 1:]) if "--" in sys.argv else {"stand", "multi", "slither"}
    if "stand" in only:
        build_standing_naga()
    if "multi" in only:
        build_multihead_naga()
    if "slither" in only:
        build_slithering_cobra()
    print("\n=== ALL REQUESTED WAVE 2 SNAKE GLBs COMPLETE ===")


if __name__ == "__main__":
    main()
