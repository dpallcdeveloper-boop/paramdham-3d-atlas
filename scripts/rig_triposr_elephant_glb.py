r"""
Paramdham 3D Atlas — Sacred Airavata Elephant v5 (True Side-Profile TripoSR + POSITIVE_X Bilateral Symmetrize)
Combines the best of both worlds in ONE clean welded organic mesh:
  - Starts from natural side-profile `airavata_elephant_triposr.obj` (yaw=26 deg, natural ~4.30 x 3.55 m,
    ZERO double trunk, ZERO stretched mid-flank!).
  - Centers spine & curling trunk on X=0 via leg-island midpoint, then mirrors the camera-observed right flank
    via Blender native `bpy.ops.mesh.symmetrize(direction='POSITIVE_X')` -> 100% bilaterally symmetric
    ears, eye sockets, dead-center curling trunk, 4 round legs, and 4 curved tusks!
  - Levels all 4 leg islands dead-flush at Z = 0.0 (zero floating leg, zero cone spike).
  - Cleans stray orange marigold-garland flecks from outer forelegs in `elephant_post_albedo`.
  - Exact clips expected by animal-sandbox.html: `walk`, `graze_trunk`, `idle`.

Run:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python-exit-code 1 --python scripts/rig_triposr_elephant_glb.py
"""

import math
import os
import sys

import bpy
import numpy as np
from mathutils import Vector, Euler

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
if SCRIPT_DIR not in sys.path:
    sys.path.insert(0, SCRIPT_DIR)

import ortho4_bake_utils as o4

OBJ_PATH = os.path.join(REPO_ROOT, "assets-hq", "models", "airavata_elephant_triposr.obj")
ORTHO_PATHS = {
    "front": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "airavata_elephant_front.png"),
    "back": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "airavata_elephant_back.png"),
    "right": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "airavata_elephant_right.png"),
    "left": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "airavata_elephant_left.png"),
}
OUT_GLB = os.path.join(REPO_ROOT, "models", "airavata_elephant.glb")
QA_DIR = os.path.join(
    os.path.expanduser("~"),
    ".gemini", "antigravity", "brain", "eec074e3-8abb-4d34-9233-16591b64bd57", "scratch"
)
os.makedirs(QA_DIR, exist_ok=True)


def find_4_leg_islands(mesh_obj, z_cut=1.08):
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in mesh_obj.data.vertices], dtype=np.float32)
    adj = {}
    for e in mesh_obj.data.edges:
        a, b = e.vertices[0], e.vertices[1]
        if vs[a, 2] < z_cut and vs[b, 2] < z_cut:
            adj.setdefault(a, []).append(b)
            adj.setdefault(b, []).append(a)
    vis = set(); islands = []
    for u in adj:
        if u in vis: continue
        st = [u]; vis.add(u); comp = []
        while st:
            cur = st.pop(); comp.append(cur)
            for w in adj.get(cur, ()):
                if w not in vis: vis.add(w); st.append(w)
        if len(comp) >= 20:
            islands.append((comp, vs[comp].mean(axis=0)))
    islands.sort(key=lambda item: len(item[0]), reverse=True)
    labeled = {}
    for comp, c in islands[:4]:
        tag = ("F" if c[1] > 0 else "B") + ("R" if c[0] > 0 else "L")
        labeled[tag] = (comp, c)
    return labeled


def level_4_feet(mesh_obj):
    legs = find_4_leg_islands(mesh_obj, z_cut=1.08)
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in mesh_obj.data.vertices], dtype=np.float32)
    for tag, (comp, c) in legs.items():
        idx = np.array(comp, dtype=np.int32)
        fmin = float(np.percentile(vs[idx, 2], 4))
        if abs(fmin) > 0.005:
            z_top = 1.08
            t = np.clip((z_top - vs[idx, 2]) / max(0.2, z_top - fmin), 0.0, 1.0)
            vs[idx, 2] = np.maximum(0.0, vs[idx, 2] - fmin * t)
        print(f"  [leg] {tag}: n={len(comp)} center=({c[0]:+.2f},{c[1]:+.2f}) dz={-fmin:+.3f} m")
    vs[:, 2] -= float(vs[:, 2].min())
    mesh_obj.data.vertices.foreach_set("co", vs.ravel())
    mesh_obj.data.update()
    return legs


def symmetrize_right_to_left(obj):
    """Mirror the camera-observed right flank (+X) cleanly onto left (-X) for 100% bilateral symmetry."""
    # Center trunk/legs carefully onto X=0 using the leg-island midpoint
    tmp_legs = find_4_leg_islands(obj, z_cut=1.05)
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in obj.data.vertices], dtype=np.float32)
    if len(tmp_legs) == 4:
        leg_cx = float(np.mean([c[0] for _, c in tmp_legs.values()]))
        leg_cy = float(np.mean([c[1] for _, c in tmp_legs.values()]))
    else:
        leg_cx = 0.30
        leg_cy = -0.30
    # Exact dead-center trunk axis (-0.055 m from leg_cx: bracketed between thin at 0.00 and split at -0.18!)
    vs[:, 0] -= (leg_cx - 0.055)
    vs[:, 1] -= (leg_cy + 0.25)
    obj.data.vertices.foreach_set("co", vs.ravel())
    obj.data.update()
    print(f"  [sym] Pre-centered spine on exact trunk axis (dx={-(leg_cx-0.055):+.3f}, dy={-(leg_cy+0.25):+.3f})")

    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.symmetrize(direction='POSITIVE_X', threshold=0.012)
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')

    # Drop any tiny floating marching-cubes fragment created at the mirror seam!
    o4.keep_largest_island(obj)

    # Clean light fairing + decimate to crisp hero budget (~7,800 tris)
    mod_l = obj.modifiers.new("SymFair", 'LAPLACIANSMOOTH')
    mod_l.iterations = 4
    mod_l.lambda_factor = 0.28
    mod_l.use_volume_preserve = True
    bpy.ops.object.modifier_apply(modifier=mod_l.name)

    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.quads_convert_to_tris()
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')

    cur_tris = len(obj.data.polygons)
    if cur_tris > 7800:
        md = obj.modifiers.new("Decim", 'DECIMATE')
        md.ratio = 7800.0 / float(cur_tris)
        bpy.ops.object.modifier_apply(modifier=md.name)
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.mesh.normals_make_consistent(inside=False)
        bpy.ops.object.mode_set(mode='OBJECT')

    for p in obj.data.polygons:
        p.use_smooth = True

    vs2 = np.array([[v.co.x, v.co.y, v.co.z] for v in obj.data.vertices], dtype=np.float32)
    print(f"  [sym] Symmetrized mesh ready: verts={len(obj.data.vertices)} tris={len(obj.data.polygons)} bbox=({np.ptp(vs2[:,0]):.3f} x {np.ptp(vs2[:,1]):.3f} x {np.ptp(vs2[:,2]):.3f}) m")


def elephant_post_albedo(pos_w, N, rgb):
    """Remove stray orange/red marigold-garland projection flecks on outer forelegs (preserve gold anklets!)."""
    out = rgb.copy()
    x, y, z = pos_w[:, 0], pos_w[:, 1], pos_w[:, 2]
    ax = np.abs(x)
    # Outside golden anklet band (z=0.20..0.44), scrub stray orange/red flecks on outer legs to wrinkled ivory
    is_outer_leg = (z > 0.44) & (z < 1.32) & (y > 0.05) & (ax > 0.28)
    is_orange = (out[:, 0] > 0.44) & ((out[:, 0] - out[:, 2]) > 0.20)
    bleed = is_outer_leg & is_orange
    out[bleed] = 0.18 * out[bleed] + 0.82 * np.array([0.74, 0.70, 0.65], dtype=np.float32)
    return out


def elephant_roughness(pos_w, N, rgb):
    """Matte wrinkled ivory hide (0.78), velvet jhul (0.82), gold trim/anklets (0.30), tusks (0.40), eyes (0.10)."""
    rgh = np.full(pos_w.shape[0], 0.78, dtype=np.float32)
    lum = 0.299 * rgb[:, 0] + 0.587 * rgb[:, 1] + 0.114 * rgb[:, 2]
    sat = rgb.max(axis=1) - rgb.min(axis=1)
    y, z, ax = pos_w[:, 1], pos_w[:, 2], np.abs(pos_w[:, 0])
    rgh[(rgb[:, 0] > 0.35) & (rgb[:, 0] - rgb[:, 2] > 0.16) & (z > 1.25)] = 0.82
    rgh[(rgb[:, 0] > 0.52) & (rgb[:, 1] > 0.40) & (sat > 0.22)] = 0.30
    rgh[(y > 1.35) & (z > 0.90) & (z < 2.05) & (lum > 0.68) & (sat < 0.18)] = 0.40
    rgh[(y > 0.95) & (y < 1.78) & (z > 2.15) & (z < 2.85) & (ax > 0.28) & (ax < 0.72) & (lum < 0.22)] = 0.10
    return rgh


def build_elephant_rig(mesh_obj, legs):
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in mesh_obj.data.vertices], dtype=np.float32)
    y_min, y_max = float(vs[:, 1].min()), float(vs[:, 1].max())

    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm_obj = bpy.context.active_object
    arm_obj.name = "AiravataRig"
    eb = arm_obj.data.edit_bones
    for b in list(eb): eb.remove(b)

    b_root = eb.new("Root"); b_root.head = (0, 0, 0); b_root.tail = (0, 0, 0.85)
    b_body = eb.new("Body"); b_body.head = (0, -0.55, 1.95); b_body.tail = (0, 0.80, 2.25); b_body.parent = b_root
    b_head = eb.new("Head"); b_head.head = (0, 0.80, 2.25); b_head.tail = (0, 1.38, 2.68); b_head.parent = b_body

    # 4-bone curling trunk capturing full forward S-curve up to z=3.45 (zero spike!)
    t_base = y_max - 0.72
    t_pts = [
        (0.0, t_base,        2.36),
        (0.0, t_base + 0.18, 2.02),
        (0.0, t_base + 0.36, 1.82),
        (0.0, t_base + 0.56, 2.02),
        (0.0, y_max - 0.02,  2.52),
    ]
    prev = b_head
    for i in range(4):
        bt = eb.new(f"Trunk_{i+1}"); bt.head = t_pts[i]; bt.tail = t_pts[i + 1]; bt.parent = prev
        prev = bt

    for side, sx in (("L", -1.0), ("R", 1.0)):
        be = eb.new(f"Ear_{side}"); be.head = (sx * 0.56, 0.86, 2.58); be.tail = (sx * 1.02, 0.58, 2.32); be.parent = b_head

    btail = eb.new("Tail"); btail.head = (0, y_min + 0.35, 1.95); btail.tail = (0, y_min + 0.08, 0.88); btail.parent = b_body

    for tag in ("FL", "FR", "BL", "BR"):
        lx, ly = (float(legs[tag][1][0]), float(legs[tag][1][1])) if tag in legs else (0.42 if tag[1] == "R" else -0.42, 0.85 if tag[0] == "F" else -0.95)
        bu = eb.new(f"Leg_{tag}_U"); bu.head = (lx, ly, 1.48); bu.tail = (lx, ly + 0.03, 0.78); bu.parent = b_body
        bl = eb.new(f"Leg_{tag}_L"); bl.head = (lx, ly + 0.03, 0.78); bl.tail = (lx, ly + 0.02, 0.04); bl.parent = bu

    bpy.ops.object.mode_set(mode='OBJECT')

    vert_leg = {vi: tag for tag, (comp, _) in legs.items() for vi in comp}
    mesh_obj.vertex_groups.clear()
    vgs = {nm: mesh_obj.vertex_groups.new(name=nm) for nm in (
        "Body", "Head", "Trunk_1", "Trunk_2", "Trunk_3", "Trunk_4", "Ear_L", "Ear_R", "Tail",
        "Leg_FL_U", "Leg_FL_L", "Leg_FR_U", "Leg_FR_L", "Leg_BL_U", "Leg_BL_L", "Leg_BR_U", "Leg_BR_L"
    )}

    for i, co in enumerate(vs):
        x, y, z = float(co[0]), float(co[1]), float(co[2])
        if i in vert_leg:
            tag = vert_leg[i]
            if z < 0.72: vgs[f"Leg_{tag}_L"].add([i], 1.0, 'REPLACE')
            elif z < 0.90:
                wl = (0.90 - z) / 0.18
                vgs[f"Leg_{tag}_L"].add([i], wl, 'REPLACE'); vgs[f"Leg_{tag}_U"].add([i], 1.0 - wl, 'REPLACE')
            else: vgs[f"Leg_{tag}_U"].add([i], 1.0, 'REPLACE')
            continue
        if z < 1.48 and abs(x) > 0.16 and (y > 0.10 or y < -0.25):
            tag = ("F" if y > 0.0 else "B") + ("R" if x > 0.0 else "L")
            wu = float(np.clip((1.48 - z) / 0.40, 0.0, 1.0))
            if wu > 0.02: vgs[f"Leg_{tag}_U"].add([i], wu, 'REPLACE')
            if wu < 0.98: vgs["Body"].add([i], 1.0 - wu, 'REPLACE')
            continue
        if y < (y_min + 0.42) and z < 2.05 and abs(x) < 0.25:
            wt = float(np.clip(((y_min + 0.42) - y) / 0.22, 0.0, 1.0))
            vgs["Tail"].add([i], wt, 'REPLACE')
            if wt < 0.98: vgs["Body"].add([i], 1.0 - wt, 'REPLACE')
            continue
        # Capture 100% of full curling trunk tip (up to z=3.45!)
        if y > (y_max - 0.72) and abs(x) < 0.34 and z > 1.72 and z < 3.45:
            t = float(np.clip((y - (y_max - 0.72)) / 0.68, 0.0, 1.0)) * 3.0
            seg = min(2, int(math.floor(t)))
            frac = t - seg
            vgs[f"Trunk_{seg+1}"].add([i], 1.0 - frac, 'REPLACE')
            vgs[f"Trunk_{seg+2}"].add([i], frac, 'REPLACE')
            continue
        if abs(x) > 0.60 and y > 0.35 and y < 1.25 and z > 1.90 and z < 3.05:
            side = "R" if x > 0 else "L"
            we = float(np.clip((abs(x) - 0.60) / 0.22, 0.0, 1.0))
            vgs[f"Ear_{side}"].add([i], we, 'REPLACE')
            if we < 0.98: vgs["Head"].add([i], 1.0 - we, 'REPLACE')
            continue
        if y > 0.78 and z > 1.20:
            wh = float(np.clip((y - 0.78) / 0.32, 0.0, 1.0))
            vgs["Head"].add([i], wh, 'REPLACE')
            if wh < 0.98: vgs["Body"].add([i], 1.0 - wh, 'REPLACE')
            continue
        vgs["Body"].add([i], 1.0, 'REPLACE')

    mesh_obj.parent = arm_obj
    mod = mesh_obj.modifiers.new("Armature", 'ARMATURE'); mod.object = arm_obj
    return arm_obj


def add_key(arm_obj, frame, rots, locs=None):
    pb = arm_obj.pose.bones
    for nm, r in rots.items():
        if nm in pb:
            b = pb[nm]; b.rotation_mode = 'XYZ'
            b.rotation_euler = Euler((math.radians(r[0]), math.radians(r[1]), math.radians(r[2])), 'XYZ')
            b.keyframe_insert(data_path="rotation_euler", frame=frame)
    if locs:
        for nm, l in locs.items():
            if nm in pb:
                pb[nm].location = l; pb[nm].keyframe_insert(data_path="location", frame=frame)


def push_nla(arm_obj, name, act, end_f):
    tr = arm_obj.animation_data.nla_tracks.new(); tr.name = name
    st = tr.strips.new(name, 1, act); st.action_frame_start = 1; st.action_frame_end = end_f


def build_animations(arm_obj):
    arm_obj.animation_data_create()

    act_w = bpy.data.actions.new("walk"); act_w.use_fake_user = True
    arm_obj.animation_data.action = act_w
    for f in (1, 13, 25, 37, 48):
        ph = 2.0 * math.pi * (f - 1) / 48.0
        s1, s2, s3, s4 = math.sin(ph), math.sin(ph + math.pi), math.sin(ph + math.pi * 0.5), math.sin(ph + math.pi * 1.5)
        add_key(arm_obj, f, {
            "Body": (math.cos(ph * 2) * 1.2, s1 * 1.8, s1 * 1.4),
            "Head": (math.sin(ph * 2) * 2.0, 0.0, -s1 * 2.5),
            "Trunk_1": (math.sin(ph) * 6.0, 0.0, math.cos(ph) * 5.0),
            "Trunk_2": (math.sin(ph - 0.5) * 6.0, 0.0, 0.0),
            "Ear_L": (0.0, 0.0, 4.0 + math.sin(ph * 2) * 5.0),
            "Ear_R": (0.0, 0.0, -4.0 - math.sin(ph * 2) * 5.0),
            "Tail": (2.0, 0.0, math.sin(ph) * 10.0),
            "Leg_FL_U": (s1 * 15.0, 0, 0), "Leg_FL_L": (-max(0.0, s1) * 17.0 - 5.0, 0, 0),
            "Leg_BR_U": (s3 * 14.0, 0, 0), "Leg_BR_L": (-max(0.0, s3) * 16.0 - 5.0, 0, 0),
            "Leg_FR_U": (s2 * 15.0, 0, 0), "Leg_FR_L": (-max(0.0, s2) * 17.0 - 5.0, 0, 0),
            "Leg_BL_U": (s4 * 14.0, 0, 0), "Leg_BL_L": (-max(0.0, s4) * 16.0 - 5.0, 0, 0),
        }, locs={"Body": (0.0, 0.0, abs(math.sin(ph)) * 0.032)})
    push_nla(arm_obj, "walk", act_w, 48)

    act_g = bpy.data.actions.new("graze_trunk"); act_g.use_fake_user = True
    arm_obj.animation_data.action = act_g
    for f, hp, t1, t2, t3, t4, ef in [
        (1,    0.0,   0.0,   0.0,   0.0,   0.0,  0.0),
        (30,  -6.0, -24.0, -20.0, -14.0,  -8.0,  5.0),
        (55,  -9.0, -32.0, -22.0, -12.0, -14.0, -4.0),
        (78,  -5.0, -18.0,   8.0,  22.0,  24.0,  6.0),
        (105,  2.0,  10.0,  20.0,  24.0,  18.0, -4.0),
        (125, -2.0,   4.0,   8.0,   8.0,   4.0,  6.0),
        (142,  2.5,   0.0,   2.0,   0.0,   0.0, -4.0),
        (160, -1.5,   0.0,   0.0,   0.0,   0.0,  4.0),
        (180,  0.0,   0.0,   0.0,   0.0,   0.0,  0.0),
    ]:
        add_key(arm_obj, f, {
            "Body": (0, 0, 0), "Head": (hp, 0, 0),
            "Trunk_1": (t1, 0, 0), "Trunk_2": (t2, 0, 0), "Trunk_3": (t3, 0, 0), "Trunk_4": (t4, 0, 0),
            "Ear_L": (0, 0, ef), "Ear_R": (0, 0, -ef),
        })
    push_nla(arm_obj, "graze_trunk", act_g, 180)

    act_i = bpy.data.actions.new("idle"); act_i.use_fake_user = True
    arm_obj.animation_data.action = act_i
    for f, ef, ty in [(1, 0.0, 0.0), (24, 6.0, 6.0), (48, -2.0, 0.0), (70, 5.0, -6.0), (90, 0.0, 0.0)]:
        add_key(arm_obj, f, {
            "Body": (0, 0, 0), "Head": (1.5 if ef > 0 else 0.0, 0, ty * 0.4),
            "Trunk_1": (0, 0, ty), "Trunk_2": (0, 0, ty * 0.8),
            "Ear_L": (0, 0, ef), "Ear_R": (0, 0, -ef), "Tail": (0, 0, ty * 1.4),
        })
    push_nla(arm_obj, "idle", act_i, 90)
    arm_obj.animation_data.action = None
    bpy.context.scene.frame_set(1)


def render_qa_views(arm_obj, prefix="elephant_v5"):
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x = 640; sc.render.resolution_y = 480
    sc.render.image_settings.file_format = 'PNG'
    if not sc.world: sc.world = bpy.data.worlds.new("W")
    sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes.get("Background")
    if bg: bg.inputs[0].default_value = (0.03, 0.045, 0.075, 1.0); bg.inputs[1].default_value = 0.85
    for nm, loc, en, col in [
        ("Key",  (6.5, 6.5, 7.5), 1400.0, (1.0, 0.96, 0.90)),
        ("Fill", (-6.0, 4.0, 4.5), 650.0, (0.82, 0.90, 1.0)),
        ("Rim",  (-4.0, -6.5, 5.2), 750.0, (0.65, 0.85, 1.0)),
    ]:
        ld = bpy.data.lights.new(nm, 'AREA'); ld.energy = en; ld.color = col; ld.size = 4.5
        lo = bpy.data.objects.new(nm, ld); bpy.context.collection.objects.link(lo)
        lo.location = loc
        lo.rotation_euler = (Vector((0, 0.2, 1.7)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.mesh.primitive_plane_add(size=18.0, location=(0, 0, 0))
    fl = bpy.context.active_object
    fm = bpy.data.materials.new("QAFloor"); fm.use_nodes = True
    fm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.07, 0.10, 0.16, 1.0)
    fm.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.88
    fl.data.materials.append(fm)
    cd = bpy.data.cameras.new("C"); cm = bpy.data.objects.new("C", cd); bpy.context.collection.objects.link(cm); sc.camera = cm

    def shoot(nm, loc, tgt, lens=46):
        cd.lens = lens; cm.location = loc
        cm.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.join(QA_DIR, nm)
        bpy.ops.render.render(write_still=True)

    shoot(f"{prefix}_front.png",        (0.0,  7.4, 2.05), (0.0, 0.2, 1.65), 48)
    shoot(f"{prefix}_side.png",         (8.2,  0.0, 1.95), (0.0, 0.0, 1.65), 48)
    shoot(f"{prefix}_rear180.png",      (0.0, -7.2, 2.10), (0.0, 0.0, 1.65), 48)
    shoot(f"{prefix}_head_closeup.png", (1.95, 4.65, 2.35), (0.0, 1.45, 2.10), 56)
    arm_obj.animation_data.action = bpy.data.actions["graze_trunk"]
    sc.frame_set(55)
    shoot(f"{prefix}_graze.png", (5.8, 3.2, 1.95), (0.0, 0.65, 1.60), 46)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30
    print("=== Forging Sacred Airavata Elephant v5 (Side-Profile TripoSR + POSITIVE_X Bilateral Symmetrize) ===")
    el = o4.load_and_normalize_triposr_obj(
        OBJ_PATH,
        target_height=3.55,
        yaw_deg=26.0,
        target_tris=12000,  # Keep higher res before symmetrize so ear/trunk/tusk contours stay crisp!
        lap_iters=4,
        lap_factor=0.25,
        smooth_iters=2,
        target_aspect_xy=None,
    )
    symmetrize_right_to_left(el)
    legs = level_4_feet(el)
    o4.bake_4view_ortho_pbr(
        el,
        ORTHO_PATHS,
        mat_name="Airavata_Mat_v5",
        tex_size=1024,
        island_margin=0.008,
        blend_power=4.6,
        erode_iters=2,
        dilate_iters=42,
        white_min=0.935,
        sat_max=0.055,
        base_roughness=0.78,
        roughness_fn=elephant_roughness,
        post_albedo_fn=elephant_post_albedo,
    )
    arm = build_elephant_rig(el, legs)
    build_animations(arm)
    o4.export_glb_safe(OUT_GLB)
    render_qa_views(arm)


if __name__ == "__main__":
    main()
