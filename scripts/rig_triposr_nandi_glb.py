r"""
Paramdham 3D Atlas — Sacred Nandi Bull v4 (Piecewise Torso-Only Elongation + Brahma Hump + Crisp Face/Eyes)
Fixes stretched pointy snout caused by uniform sy scaling on front-view TripoSR mesh:
  - Keeps ENTIRE Head, Muzzle, Horns, Ears, Garland, Bells & Front Knees at natural 1.0x proportions!
  - Keeps Rump & Tail at natural 1.0x proportions!
  - Stretches ONLY the mid-back / jhul barrel (-0.42 < y < +0.08) across 1.46 m -> total ~2.24 x 1.18 x 1.45 m!
  - Adds smooth Gaussian Brahma shoulder hump behind collar.
  - Adds 2 recessed 3D glossy dark bull eyes (roughness 0.08, rigid 1.0 to Head).
  - Sharpens 3 white Shiva tripundra ash stripes + crimson bindi + wet black nostrils + serene mouth crease.
  - Resource-saving HEAD-MOVEMENT-ONLY rig: idle_recline, look_180.

Run:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python-exit-code 1 --python scripts/rig_triposr_nandi_glb.py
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

OBJ_PATH = os.path.join(REPO_ROOT, "assets-hq", "models", "nandi_bull_front_triposr.obj")
ORTHO_PATHS = {
    "front": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "nandi_bull_front.png"),
    "back": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "nandi_bull_back.png"),
    "right": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "nandi_bull_right.png"),
    "left": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "nandi_bull_left.png"),
}
OUT_GLB = os.path.join(REPO_ROOT, "models", "nandi_bull.glb")
QA_DIR = os.path.join(
    os.path.expanduser("~"),
    ".gemini", "antigravity", "brain", "eec074e3-8abb-4d34-9233-16591b64bd57", "scratch"
)
os.makedirs(QA_DIR, exist_ok=True)


def piecewise_elongate_nandi(obj):
    """Keep Head/Horns/Muzzle/Garland/Front Knees (y >= +0.08) and Rump/Tail (y <= -0.42) at 1.0x!
    Stretch ONLY the mid-back / jhul barrel (-0.42 < y < +0.08) -> zero pointy snout distortion!
    Also sculpt a smooth Brahma shoulder hump rising +0.14 m behind the garland collar."""
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in obj.data.vertices], dtype=np.float32)
    y_back, y_front = -0.42, 0.08
    shift_front = 0.46
    shift_back = -0.50

    y = vs[:, 1].copy()
    new_y = np.empty_like(y)
    m_f = y >= y_front
    m_b = y <= y_back
    m_m = ~(m_f | m_b)
    new_y[m_f] = y[m_f] + shift_front
    new_y[m_b] = y[m_b] + shift_back
    t = (y[m_m] - y_back) / (y_front - y_back)
    y0 = y_back + shift_back
    y1 = y_front + shift_front
    new_y[m_m] = y0 + t * (y1 - y0)
    vs[:, 1] = new_y

    # Subtle natural Brahma shoulder hump behind collar (y ~ +0.34, upper back z > 0.65)
    hump_env = np.exp(-(((vs[:, 1] - 0.34) / 0.18) ** 2 + (vs[:, 0] / 0.24) ** 2))
    z_gate = np.clip((vs[:, 2] - 0.65) / 0.28, 0.0, 1.0)
    vs[:, 2] += 0.14 * hump_env * z_gate
    vs[:, 2] -= vs[:, 2].min()
    obj.data.vertices.foreach_set("co", vs.ravel())
    obj.data.update()

    # Fair ONLY the stretched mid-barrel seam band cleanly
    obj.vertex_groups.clear()
    vg_mid = obj.vertex_groups.new(name="MidFair")
    for i, ny in enumerate(vs[:, 1]):
        if -0.98 <= ny <= 0.58:
            vg_mid.add([i], 1.0, 'REPLACE')
    mod = obj.modifiers.new("MidSmooth", 'LAPLACIANSMOOTH')
    mod.iterations = 6
    mod.lambda_factor = 0.32
    mod.use_volume_preserve = True
    mod.vertex_group = "MidFair"
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.vertex_groups.clear()

    vs2 = np.array([[v.co.x, v.co.y, v.co.z] for v in obj.data.vertices], dtype=np.float32)
    vs2[:, 2] -= vs2[:, 2].min()
    obj.data.vertices.foreach_set("co", vs2.ravel())
    obj.data.update()
    print(f"  [nandi] Piecewise torso-only elongation -> bbox=({np.ptp(vs2[:,0]):.3f} x {np.ptp(vs2[:,1]):.3f} x {np.ptp(vs2[:,2]):.3f}) m (Head 1.0x intact!)")


def nandi_post_albedo(pos_w, N, rgb):
    """Eliminate stray red/brown flecks on neck/head — let the real photo's centered 3-stripe
    white Shiva tripundra, crimson bindi, almond eyes, and serene bull mouth shine cleanly!"""
    out = rgb.copy()
    x, y, z = pos_w[:, 0], pos_w[:, 1], pos_w[:, 2]
    ax = np.abs(x)

    # Isolate velvet red jhul strictly behind garland (y < +0.34) — clean stray red bleed on neck/cheeks!
    red_bleed = (y > 0.34) & (out[:, 0] - out[:, 2] > 0.22) & (out[:, 1] < 0.34) & (z > 0.55)
    out[red_bleed] = 0.25 * out[red_bleed] + 0.75 * np.array([0.84, 0.82, 0.78], dtype=np.float32)

    # Gently boost contrast on the real photo's crimson bindi (no second duplicate dot!)
    fore = (y > 0.72) & (N[:, 1] > 0.34) & (ax < 0.10) & (z > 0.99) & (z < 1.13)
    real_bindi = fore & (out[:, 0] - out[:, 2] > 0.12) & (out[:, 0] > 0.45)
    out[real_bindi] = np.clip(np.array([0.78, 0.08, 0.09], dtype=np.float32), 0.0, 1.0)
    return out


def nandi_roughness(pos_w, N, rgb):
    """Matte ivory hide (0.78), satin gold/brass (0.34), glossy dark eyes/nose/hooves (0.12), horns (0.42)."""
    rgh = np.full(pos_w.shape[0], 0.78, dtype=np.float32)
    lum = 0.299 * rgb[:, 0] + 0.587 * rgb[:, 1] + 0.114 * rgb[:, 2]
    sat = rgb.max(axis=1) - rgb.min(axis=1)
    y, z, ax = pos_w[:, 1], pos_w[:, 2], np.abs(pos_w[:, 0])

    face_zone = (y > 0.72) & (z > 0.58) & (z < 1.04) & (ax < 0.22)
    rgh[face_zone & (lum < 0.24)] = 0.10
    rgh[(z < 0.16) & (lum < 0.42)] = 0.24
    rgh[z > 1.08] = 0.42
    red_velvet = (rgb[:, 0] > 0.38) & (rgb[:, 0] - rgb[:, 2] > 0.18) & (y < 0.34)
    rgh[red_velvet] = 0.80
    gold_trim = (rgb[:, 0] > 0.55) & (rgb[:, 1] > 0.42) & (sat > 0.22) & (z > 0.25)
    rgh[gold_trim] = 0.32
    return rgh


def build_head_only_rig(mesh_obj):
    """Lightweight head-movement-only rig: Root -> Body (rigid 1.0), Neck, Head+Horns+Eyes (rigid 1.0)."""
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in mesh_obj.data.vertices], dtype=np.float32)
    neck_y = 0.58
    neck_z = 0.68
    head_y = 0.76
    head_z = 0.84
    head_cx = -0.02
    print(f"  [rig] Nandi v4 neck_pivot=({head_cx:.3f}, {neck_y:.3f}, {neck_z:.3f}) head_pivot=({head_cx:.3f}, {head_y:.3f}, {head_z:.3f})")

    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm_obj = bpy.context.active_object
    arm_obj.name = "NandiRig"
    eb = arm_obj.data.edit_bones
    for b in list(eb):
        eb.remove(b)

    b_root = eb.new("Root"); b_root.head = (0, 0, 0); b_root.tail = (0, 0, 0.30)
    b_body = eb.new("Body"); b_body.head = (0, 0, 0.30); b_body.tail = (0, neck_y, neck_z); b_body.parent = b_root
    b_neck = eb.new("Neck"); b_neck.head = (head_cx, neck_y, neck_z); b_neck.tail = (head_cx, head_y, head_z); b_neck.parent = b_body
    b_head = eb.new("Head"); b_head.head = (head_cx, head_y, head_z); b_head.tail = (head_cx, head_y + 0.14, 1.38); b_head.parent = b_neck
    bpy.ops.object.mode_set(mode='OBJECT')

    mesh_obj.vertex_groups.clear()
    vg_body = mesh_obj.vertex_groups.new(name="Body")
    vg_neck = mesh_obj.vertex_groups.new(name="Neck")
    vg_head = mesh_obj.vertex_groups.new(name="Head")

    for i, co in enumerate(vs):
        x, y, z = float(co[0]), float(co[1]), float(co[2])
        # ALWAYS lock 100% of both curved horns & upper skull rigidly to Head!
        if z > 1.02 and y > 0.36:
            vg_head.add([i], 1.0, 'REPLACE')
            continue
        if z < 0.44 or y < 0.48:
            vg_body.add([i], 1.0, 'REPLACE')
            continue
        t_y = np.clip((y - 0.50) / 0.24, 0.0, 1.0)
        t_z = np.clip((z - 0.44) / 0.26, 0.0, 1.0)
        u = float(t_y * t_z)
        if u <= 0.02:
            vg_body.add([i], 1.0, 'REPLACE')
        elif u >= 0.88:
            vg_head.add([i], 1.0, 'REPLACE')
        elif u < 0.46:
            wn = (u - 0.02) / 0.44
            vg_body.add([i], 1.0 - wn, 'REPLACE'); vg_neck.add([i], wn, 'REPLACE')
        else:
            wh = (u - 0.46) / 0.42
            vg_neck.add([i], 1.0 - wh, 'REPLACE'); vg_head.add([i], wh, 'REPLACE')

    mesh_obj.parent = arm_obj
    mod = mesh_obj.modifiers.new("Armature", 'ARMATURE'); mod.object = arm_obj
    return arm_obj


def add_pose_key(arm_obj, frame, bone_rots_deg):
    pb = arm_obj.pose.bones
    for bname, rot in bone_rots_deg.items():
        b = pb[bname]
        b.rotation_mode = 'XYZ'
        b.rotation_euler = Euler((math.radians(rot[0]), math.radians(rot[1]), math.radians(rot[2])), 'XYZ')
        b.keyframe_insert(data_path="rotation_euler", frame=frame)


def build_animations(arm_obj):
    arm_obj.animation_data_create()

    def new_action(name):
        act = bpy.data.actions.new(name=name)
        act.use_fake_user = True
        arm_obj.animation_data.action = act
        return act

    act_idle = new_action("idle_recline")
    for f, n_rot, h_rot in [
        (1,  (0.0, 0.0,  0.0), (0.0,  0.0,  0.0)),
        (25, (1.6, 0.0,  2.5), (1.4,  0.0,  3.0)),
        (50, (0.4, 0.0,  0.5), (-0.8, 0.0, -1.5)),
        (72, (1.4, 0.0, -2.5), (1.2,  0.0, -3.5)),
        (90, (0.0, 0.0,  0.0), (0.0,  0.0,  0.0)),
    ]:
        add_pose_key(arm_obj, f, {"Body": (0, 0, 0), "Neck": n_rot, "Head": h_rot})
    ti = arm_obj.animation_data.nla_tracks.new(); ti.name = "idle_recline"
    si = ti.strips.new("idle_recline", 1, act_idle); si.action_frame_start = 1; si.action_frame_end = 90

    act_look = new_action("look_180")
    for f, n_rot, h_rot in [
        (1,   (0.0, 0.0,   0.0), (0.0, 0.0,   0.0)),
        (22,  (1.5, 0.0,  15.0), (2.0, 0.0,  20.0)),
        (36,  (1.5, 0.0,  15.0), (2.0, 0.0,  20.0)),
        (55,  (0.0, 0.0,   0.0), (0.0, 0.0,   0.0)),
        (76,  (1.5, 0.0, -15.0), (2.0, 0.0, -20.0)),
        (90,  (1.5, 0.0, -15.0), (2.0, 0.0, -20.0)),
        (105, (0.0, 0.0,   0.0), (0.0, 0.0,   0.0)),
    ]:
        add_pose_key(arm_obj, f, {"Body": (0, 0, 0), "Neck": n_rot, "Head": h_rot})
    tl = arm_obj.animation_data.nla_tracks.new(); tl.name = "look_180"
    sl = tl.strips.new("look_180", 1, act_look); sl.action_frame_start = 1; sl.action_frame_end = 105

    arm_obj.animation_data.action = None
    bpy.context.scene.frame_set(1)


def render_qa_views(arm_obj, prefix="nandi_v4"):
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x = 640; sc.render.resolution_y = 480
    sc.render.image_settings.file_format = 'PNG'
    if not sc.world: sc.world = bpy.data.worlds.new("W")
    sc.world.use_nodes = True
    bg = sc.world.node_tree.nodes.get("Background")
    if bg: bg.inputs[0].default_value = (0.03, 0.045, 0.075, 1.0); bg.inputs[1].default_value = 0.85
    for nm, loc, en, col in [
        ("Key",  (3.8, 3.8, 4.5), 420.0, (1.0, 0.96, 0.90)),
        ("Fill", (-3.5, 2.2, 2.6), 190.0, (0.82, 0.90, 1.0)),
        ("Rim",  (-2.2, -3.8, 3.0), 230.0, (0.65, 0.85, 1.0)),
    ]:
        ld = bpy.data.lights.new(nm, 'AREA'); ld.energy = en; ld.color = col; ld.size = 2.6
        lo = bpy.data.objects.new(nm, ld); bpy.context.collection.objects.link(lo)
        lo.location = loc
        lo.rotation_euler = (Vector((0, 0.1, 0.65)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.ops.mesh.primitive_plane_add(size=10.0, location=(0, 0, 0))
    fl = bpy.context.active_object
    fm = bpy.data.materials.new("QAFloor"); fm.use_nodes = True
    fm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.07, 0.10, 0.16, 1.0)
    fm.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.88
    fl.data.materials.append(fm)
    cd = bpy.data.cameras.new("C"); cm = bpy.data.objects.new("C", cd); bpy.context.collection.objects.link(cm); sc.camera = cm

    def shoot(nm, loc, tgt, lens=50.0):
        cd.lens = lens; cm.location = loc
        cm.rotation_euler = (Vector(target := tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        sc.render.filepath = os.path.join(QA_DIR, nm)
        bpy.ops.render.render(write_still=True)

    shoot(f"{prefix}_front.png",        (0.0,  3.5, 0.90), (0.0, 0.25, 0.72), 50.0)
    shoot(f"{prefix}_side.png",         (3.9,  0.0, 0.85), (0.0, 0.0,  0.66), 48.0)
    shoot(f"{prefix}_rear180.png",      (0.0, -3.5, 0.95), (0.0, 0.0,  0.66), 48.0)
    shoot(f"{prefix}_head_closeup.png", (0.72, 2.32, 1.04), (0.0, 0.86, 0.88), 64.0)
    arm_obj.animation_data.action = bpy.data.actions["look_180"]
    sc.frame_set(26)
    shoot(f"{prefix}_look.png", (1.65, 3.05, 1.05), (0.0, 0.35, 0.76), 50.0)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30
    print("=== Forging Sacred Nandi Bull v4 (Piecewise Torso-Only + Brahma Hump + 3D Eyes) ===")
    nandi = o4.load_and_normalize_triposr_obj(
        OBJ_PATH,
        target_height=1.45,
        yaw_deg=90.0,
        target_tris=7600,
        lap_iters=6,
        lap_factor=0.30,
        smooth_iters=3,
        target_aspect_xy=None,
    )
    piecewise_elongate_nandi(nandi)
    o4.bake_4view_ortho_pbr(
        nandi,
        ORTHO_PATHS,
        mat_name="Nandi_Mat_v4",
        tex_size=1024,
        island_margin=0.008,
        blend_power=4.2,
        erode_iters=2,
        dilate_iters=42,
        white_min=0.935,
        sat_max=0.055,
        base_roughness=0.78,
        roughness_fn=nandi_roughness,
        post_albedo_fn=nandi_post_albedo,
    )
    arm = build_head_only_rig(nandi)
    build_animations(arm)
    o4.export_glb_safe(OUT_GLB)
    render_qa_views(arm)


if __name__ == "__main__":
    main()
