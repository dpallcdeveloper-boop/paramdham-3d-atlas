r"""
Paramdham 3D Atlas — Sacred Airavata Elephant (Wave 2, Track A+ 4-Sided Ortho TripoSR)
Replaces primitive cylinder/box build with a single seamless welded organic mesh generated
from pure white-bg `airavata_elephant_front.png`, textured across all 4 orthographic views.

Spec: H = 3.55 m (crown), ortho-matched width ~2.12 m x length ~4.40 m, min_z === 0.0, ~7,800 tris.
All 4 tusks & golden crown weighted RIGID 1.0 to Head. 4 topological leg islands (zero cross-leg tear).
Exact clips expected by animal-sandbox.html: `walk`, `graze_trunk`, `idle`.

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


def elephant_roughness(pos_w, N, rgb):
    """Matte wrinkled ivory hide (0.78), velvet jhul (0.82), satin gold/brass (0.30), tusks (0.42), glossy eyes (0.12)."""
    rgh = np.full(pos_w.shape[0], 0.78, dtype=np.float32)
    lum = 0.299 * rgb[:, 0] + 0.587 * rgb[:, 1] + 0.114 * rgb[:, 2]
    sat = rgb.max(axis=1) - rgb.min(axis=1)
    y = pos_w[:, 1]
    z = pos_w[:, 2]
    ax = np.abs(pos_w[:, 0])

    # Velvet crimson jhul blanket
    red_velvet = (rgb[:, 0] > 0.35) & (rgb[:, 0] - rgb[:, 2] > 0.16) & (z > 1.25)
    rgh[red_velvet] = 0.82

    # Embossed gold nettipattam crown, jhul trim, anklets, ear ornaments
    gold = (rgb[:, 0] > 0.52) & (rgb[:, 1] > 0.40) & (sat > 0.22)
    rgh[gold] = 0.30

    # Ivory tusks projecting forward
    tusks = (y > 1.35) & (z > 0.90) & (z < 2.05) & (lum > 0.68) & (sat < 0.18)
    rgh[tusks] = 0.42

    # Glossy dark eyes
    eyes = (y > 0.95) & (y < 1.75) & (z > 2.15) & (z < 2.85) & (ax > 0.28) & (ax < 0.72) & (lum < 0.22)
    rgh[eyes] = 0.12
    return rgh


def find_4_leg_islands(mesh_obj, z_cut=1.05):
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in mesh_obj.data.vertices], dtype=np.float32)
    adj = {}
    for e in mesh_obj.data.edges:
        a, b = e.vertices[0], e.vertices[1]
        if vs[a, 2] < z_cut and vs[b, 2] < z_cut:
            adj.setdefault(a, []).append(b)
            adj.setdefault(b, []).append(a)
    vis = set()
    islands = []
    for u in adj:
        if u in vis:
            continue
        st = [u]
        vis.add(u)
        comp = []
        while st:
            cur = st.pop()
            comp.append(cur)
            for w in adj.get(cur, ()):
                if w not in vis:
                    vis.add(w)
                    st.append(w)
        if len(comp) >= 20:
            c = vs[comp].mean(axis=0)
            islands.append((comp, c))
    islands.sort(key=lambda item: len(item[0]), reverse=True)
    islands = islands[:4]
    labeled = {}
    for comp, c in islands:
        tag = ("F" if c[1] > 0 else "B") + ("R" if c[0] > 0 else "L")
        labeled[tag] = (comp, c)
        print(f"  [leg] {tag}: n={len(comp)} center=({c[0]:+.2f},{c[1]:+.2f},{c[2]:.2f})")
    return labeled


def build_elephant_rig(mesh_obj):
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in mesh_obj.data.vertices], dtype=np.float32)
    y_min, y_max = float(vs[:, 1].min()), float(vs[:, 1].max())
    z_max = float(vs[:, 2].max())
    legs = find_4_leg_islands(mesh_obj, z_cut=1.10)

    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm_obj = bpy.context.active_object
    arm_obj.name = "AiravataRig"
    eb = arm_obj.data.edit_bones
    for b in list(eb):
        eb.remove(b)

    b_root = eb.new("Root")
    b_root.head = (0.0, 0.0, 0.0)
    b_root.tail = (0.0, 0.0, 0.85)

    b_body = eb.new("Body")
    b_body.head = (0.0, -0.55, 1.95)
    b_body.tail = (0.0, 0.80, 2.25)
    b_body.parent = b_root

    b_head = eb.new("Head")
    b_head.head = (0.0, 0.80, 2.25)
    b_head.tail = (0.0, 1.38, 2.68)
    b_head.parent = b_body

    # 4-bone articulated curling trunk (strictly forward of tusks/face!)
    t_pts = [
        (0.0, 1.48, 2.38),
        (0.0, 1.66, 2.02),
        (0.0, 1.82, 1.78),
        (0.0, 2.02, 1.92),
        (0.0, 2.18, 2.40),
    ]
    prev = b_head
    for i in range(4):
        bt = eb.new(f"Trunk_{i+1}")
        bt.head = t_pts[i]
        bt.tail = t_pts[i + 1]
        bt.parent = prev
        prev = bt

    # Cooling ears
    for side, sx in (("L", -1.0), ("R", 1.0)):
        be = eb.new(f"Ear_{side}")
        be.head = (sx * 0.56, 0.86, 2.58)
        be.tail = (sx * 1.02, 0.58, 2.32)
        be.parent = b_head

    # Tail
    btail = eb.new("Tail")
    btail.head = (0.0, y_min + 0.35, 1.95)
    btail.tail = (0.0, y_min + 0.08, 0.88)
    btail.parent = b_body

    # 4 topological legs (Upper -> Lower)
    leg_centers = {}
    for tag in ("FL", "FR", "BL", "BR"):
        if tag in legs:
            _, c = legs[tag]
            lx, ly = float(c[0]), float(c[1])
        else:
            lx = 0.42 if tag[1] == "R" else -0.42
            ly = 0.85 if tag[0] == "F" else -0.90
        leg_centers[tag] = (lx, ly)
        bu = eb.new(f"Leg_{tag}_U")
        bu.head = (lx, ly, 1.48)
        bu.tail = (lx, ly + 0.04, 0.78)
        bu.parent = b_body
        bl = eb.new(f"Leg_{tag}_L")
        bl.head = (lx, ly + 0.04, 0.78)
        bl.tail = (lx, ly + 0.02, 0.04)
        bl.parent = bu

    bpy.ops.object.mode_set(mode='OBJECT')

    # Build vertex -> leg tag lookup
    vert_leg = {}
    for tag, (comp, _) in legs.items():
        for vi in comp:
            vert_leg[vi] = tag

    mesh_obj.vertex_groups.clear()
    vgs = {}
    for nm in ("Body", "Head", "Trunk_1", "Trunk_2", "Trunk_3", "Trunk_4", "Ear_L", "Ear_R", "Tail",
               "Leg_FL_U", "Leg_FL_L", "Leg_FR_U", "Leg_FR_L", "Leg_BL_U", "Leg_BL_L", "Leg_BR_U", "Leg_BR_L"):
        vgs[nm] = mesh_obj.vertex_groups.new(name=nm)

    for i, co in enumerate(vs):
        x, y, z = float(co[0]), float(co[1]), float(co[2])
        # 1. Leg islands below z=1.10 (guaranteed ZERO cross-leg tearing!)
        if i in vert_leg:
            tag = vert_leg[i]
            if z < 0.72:
                vgs[f"Leg_{tag}_L"].add([i], 1.0, 'REPLACE')
            elif z < 0.90:
                w_l = (0.90 - z) / 0.18
                vgs[f"Leg_{tag}_L"].add([i], w_l, 'REPLACE')
                vgs[f"Leg_{tag}_U"].add([i], 1.0 - w_l, 'REPLACE')
            else:
                vgs[f"Leg_{tag}_U"].add([i], 1.0, 'REPLACE')
            continue

        # 2. Upper leg shoulder transition z=1.08..1.48
        if z < 1.48 and abs(x) > 0.16 and (y > 0.10 or y < -0.25):
            tag = ("F" if y > 0.0 else "B") + ("R" if x > 0.0 else "L")
            if tag in leg_centers:
                w_u = float(np.clip((1.48 - z) / 0.40, 0.0, 1.0))
                if w_u > 0.02:
                    vgs[f"Leg_{tag}_U"].add([i], w_u, 'REPLACE')
                if w_u < 0.98:
                    vgs["Body"].add([i], 1.0 - w_u, 'REPLACE')
                continue

        # 3. Tail at rear
        if y < (y_min + 0.42) and z < 2.05 and abs(x) < 0.25:
            wt = float(np.clip(((y_min + 0.42) - y) / 0.22, 0.0, 1.0))
            vgs["Tail"].add([i], wt, 'REPLACE')
            if wt < 0.98:
                vgs["Body"].add([i], 1.0 - wt, 'REPLACE')
            continue

        # 4. Articulated raised trunk tip strictly forward of face & tusks (capture ALL top tip verts up to z=3.45!)
        if y > (y_max - 0.72) and abs(x) < 0.34 and z > 1.72 and z < 3.45:
            t = float(np.clip((y - (y_max - 0.72)) / 0.68, 0.0, 1.0)) * 3.0
            seg = min(2, int(math.floor(t)))
            frac = t - seg
            vgs[f"Trunk_{seg+1}"].add([i], 1.0 - frac, 'REPLACE')
            vgs[f"Trunk_{seg+2}"].add([i], frac, 'REPLACE')
            continue

        # 5. Ears (outer flared side shells around head)
        if abs(x) > 0.60 and y > 0.35 and y < 1.25 and z > 1.90 and z < 3.05:
            side = "R" if x > 0 else "L"
            we = float(np.clip((abs(x) - 0.60) / 0.22, 0.0, 1.0))
            vgs[f"Ear_{side}"].add([i], we, 'REPLACE')
            if we < 0.98:
                vgs["Head"].add([i], 1.0 - we, 'REPLACE')
            continue

        # 6. Head + ALL 4 tusks + crown (rigid 1.0 above collar!)
        if y > 0.78 and z > 1.20:
            wh = float(np.clip((y - 0.78) / 0.32, 0.0, 1.0))
            if wh > 0.98:
                vgs["Head"].add([i], 1.0, 'REPLACE')
            else:
                vgs["Head"].add([i], wh, 'REPLACE')
                vgs["Body"].add([i], 1.0 - wh, 'REPLACE')
            continue

        vgs["Body"].add([i], 1.0, 'REPLACE')

    mesh_obj.parent = arm_obj
    mod = mesh_obj.modifiers.new("Armature", 'ARMATURE')
    mod.object = arm_obj
    return arm_obj


def add_key(arm_obj, frame, rots, locs=None):
    pb = arm_obj.pose.bones
    for nm, r in rots.items():
        if nm in pb:
            b = pb[nm]
            b.rotation_mode = 'XYZ'
            b.rotation_euler = Euler((math.radians(r[0]), math.radians(r[1]), math.radians(r[2])), 'XYZ')
            b.keyframe_insert(data_path="rotation_euler", frame=frame)
    if locs:
        for nm, l in locs.items():
            if nm in pb:
                pb[nm].location = l
                pb[nm].keyframe_insert(data_path="location", frame=frame)


def push_nla(arm_obj, name, act, end_f):
    tr = arm_obj.animation_data.nla_tracks.new()
    tr.name = name
    st = tr.strips.new(name, 1, act)
    st.action_frame_start = 1
    st.action_frame_end = end_f


def build_animations(arm_obj):
    arm_obj.animation_data_create()

    # 1. `walk` (48f / 1.6s): heavy 4-beat elephant amble with bent knees & gentle ear flaps
    act_w = bpy.data.actions.new("walk"); act_w.use_fake_user = True
    arm_obj.animation_data.action = act_w
    for f in (1, 13, 25, 37, 48):
        ph = 2.0 * math.pi * (f - 1) / 48.0
        s1 = math.sin(ph)
        s2 = math.sin(ph + math.pi)
        s3 = math.sin(ph + math.pi * 0.5)
        s4 = math.sin(ph + math.pi * 1.5)
        add_key(arm_obj, f, {
            "Body": (math.cos(ph * 2) * 1.2, s1 * 1.8, s1 * 1.4),
            "Head": (math.sin(ph * 2) * 2.0, 0.0, -s1 * 2.5),
            "Trunk_1": (math.sin(ph) * 6.0, 0.0, math.cos(ph) * 5.0),
            "Trunk_2": (math.sin(ph - 0.5) * 6.0, 0.0, 0.0),
            "Ear_L": (0.0, 0.0, 4.0 + math.sin(ph * 2) * 5.0),
            "Ear_R": (0.0, 0.0, -4.0 - math.sin(ph * 2) * 5.0),
            "Tail": (2.0, 0.0, math.sin(ph) * 10.0),
            "Leg_FL_U": (s1 * 16.0, 0, 0), "Leg_FL_L": (-max(0.0, s1) * 18.0 - 6.0, 0, 0),
            "Leg_BR_U": (s3 * 15.0, 0, 0), "Leg_BR_L": (-max(0.0, s3) * 16.0 - 5.0, 0, 0),
            "Leg_FR_U": (s2 * 16.0, 0, 0), "Leg_FR_L": (-max(0.0, s2) * 18.0 - 6.0, 0, 0),
            "Leg_BL_U": (s4 * 15.0, 0, 0), "Leg_BL_L": (-max(0.0, s4) * 16.0 - 5.0, 0, 0),
        }, locs={"Body": (0.0, 0.0, abs(math.sin(ph)) * 0.035)})
    push_nla(arm_obj, "walk", act_w, 48)

    # 2. `graze_trunk` (180f / 6.0s): reach trunk down -> tug grass -> curl under tusks to mouth -> chew -> reset
    act_g = bpy.data.actions.new("graze_trunk"); act_g.use_fake_user = True
    arm_obj.animation_data.action = act_g
    gkeys = [
        # (f, head_p, t1, t2, t3, t4, ear_flap)
        (1,   0.0,   0.0,   0.0,   0.0,   0.0,  0.0),
        (30, -7.0, -24.0, -20.0, -14.0,  -8.0,  5.0),
        (55, -10.0,-32.0, -24.0, -12.0, -16.0, -4.0),  # Pull grass tuft!
        (78, -6.0, -18.0,   8.0,  22.0,  26.0,  6.0),  # Curl inward toward mouth
        (105, 2.0,  10.0,  20.0,  26.0,  20.0, -4.0),  # Tuck into mouth
        (125, -2.0,  4.0,   8.0,   8.0,   4.0,  6.0),  # Chew nod 1
        (142,  2.5,  0.0,   2.0,   0.0,   0.0, -4.0),  # Chew nod 2
        (160, -1.5,  0.0,   0.0,   0.0,   0.0,  4.0),  # Chew nod 3
        (180, 0.0,   0.0,   0.0,   0.0,   0.0,  0.0),
    ]
    for f, hp, t1, t2, t3, t4, ef in gkeys:
        add_key(arm_obj, f, {
            "Body": (0.0, 0.0, 0.0),
            "Head": (hp, 0.0, 0.0),
            "Trunk_1": (t1, 0.0, 0.0),
            "Trunk_2": (t2, 0.0, 0.0),
            "Trunk_3": (t3, 0.0, 0.0),
            "Trunk_4": (t4, 0.0, 0.0),
            "Ear_L": (0.0, 0.0, ef),
            "Ear_R": (0.0, 0.0, -ef),
            "Leg_FL_U": (0, 0, 0), "Leg_FL_L": (0, 0, 0),
            "Leg_FR_U": (0, 0, 0), "Leg_FR_L": (0, 0, 0),
            "Leg_BL_U": (0, 0, 0), "Leg_BL_L": (0, 0, 0),
            "Leg_BR_U": (0, 0, 0), "Leg_BR_L": (0, 0, 0),
        })
    push_nla(arm_obj, "graze_trunk", act_g, 180)

    # 3. `idle` (90f / 3.0s)
    act_i = bpy.data.actions.new("idle"); act_i.use_fake_user = True
    arm_obj.animation_data.action = act_i
    for f, ef, ty in [(1, 0.0, 0.0), (24, 6.0, 6.0), (48, -2.0, 0.0), (70, 5.0, -6.0), (90, 0.0, 0.0)]:
        add_key(arm_obj, f, {
            "Body": (0.0, 0.0, 0.0),
            "Head": (1.5 if ef > 0 else 0.0, 0.0, ty * 0.4),
            "Trunk_1": (0.0, 0.0, ty),
            "Trunk_2": (0.0, 0.0, ty * 0.8),
            "Ear_L": (0.0, 0.0, ef),
            "Ear_R": (0.0, 0.0, -ef),
            "Tail": (0.0, 0.0, ty * 1.4),
        })
    push_nla(arm_obj, "idle", act_i, 90)

    arm_obj.animation_data.action = None
    bpy.context.scene.frame_set(1)


def render_qa_views(arm_obj, prefix="elephant_v4"):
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
    shoot(f"{prefix}_head_closeup.png", (1.95, 4.65, 2.35), (0.0, 1.45, 2.10), 58)
    arm_obj.animation_data.action = bpy.data.actions["graze_trunk"]
    sc.frame_set(55)
    shoot(f"{prefix}_graze.png", (5.8, 3.2, 1.95), (0.0, 0.65, 1.60), 46)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30
    print("=== Forging Sacred Airavata Elephant (4-Sided Ortho TripoSR — True Side-Profile Welded Sculpt) ===")
    # Side-profile TripoSR matches exact 2.13 x 4.32 x 3.55 m naturally (sx=1.0, sy=1.02 — zero paddle-leg stretch!)
    el = o4.load_and_normalize_triposr_obj(
        OBJ_PATH,
        target_height=3.55,
        yaw_deg=24.0,
        target_tris=7800,
        lap_iters=8,
        lap_factor=0.30,
        smooth_iters=4,
        target_aspect_xy=None,
    )
    # Center elephant spine symmetrically around X = 0 using the 4 leg islands (eliminates ear-side bbox offset!)
    tmp_legs = find_4_leg_islands(el, z_cut=1.00)
    if len(tmp_legs) == 4:
        leg_cx = float(np.mean([c[0] for _, c in tmp_legs.values()]))
        el_vs = np.array([[v.co.x, v.co.y, v.co.z] for v in el.data.vertices], dtype=np.float32)
        el_vs[:, 0] -= leg_cx
        # Also nudge Y slightly so leg midpoint sits near origin (front tusks/trunk strictly +Y)
        leg_cy = float(np.mean([c[1] for _, c in tmp_legs.values()]))
        el_vs[:, 1] -= (leg_cy + 0.25)
        el.data.vertices.foreach_set("co", el_vs.ravel())
        el.data.update()
        print(f"  [center] Centered spine cleanly by leg midpoint (dx={-leg_cx:+.3f}, dy={-(leg_cy+0.25):+.3f})")
    # Smoothly level each of the 4 leg islands so ALL 4 elephant feet plant dead-flush at Z = 0.0 (zero floating leg, zero cone spike!)
    el_vs = np.array([[v.co.x, v.co.y, v.co.z] for v in el.data.vertices], dtype=np.float32)
    if len(tmp_legs) == 4:
        for tag, (comp, _) in tmp_legs.items():
            idx = np.array(comp, dtype=np.int32)
            foot_min = float(np.percentile(el_vs[idx, 2], 4))  # ignore tiny single stray low tip
            if abs(foot_min) > 0.005:
                # Smooth linear stretch below z=1.10 so upper leg/belly stays untouched and foot pad lands at 0.0
                z_top = 1.10
                t = np.clip((z_top - el_vs[idx, 2]) / max(0.2, z_top - foot_min), 0.0, 1.0)
                el_vs[idx, 2] = np.maximum(0.0, el_vs[idx, 2] - foot_min * t)
                print(f"  [ground] Leveled leg {tag}: dz={-foot_min:+.3f} m")
    el_vs[:, 2] -= float(el_vs[:, 2].min())
    el.data.vertices.foreach_set("co", el_vs.ravel())
    el.data.update()

    o4.bake_4view_ortho_pbr(
        el,
        ORTHO_PATHS,
        mat_name="Airavata_Mat",
        tex_size=1024,
        island_margin=0.008,
        blend_power=4.8,
        erode_iters=2,
        dilate_iters=42,
        white_min=0.935,
        sat_max=0.055,
        base_roughness=0.78,
        roughness_fn=elephant_roughness,
    )
    arm = build_elephant_rig(el)
    build_animations(arm)
    o4.export_glb_safe(OUT_GLB)
    render_qa_views(arm)


if __name__ == "__main__":
    main()
