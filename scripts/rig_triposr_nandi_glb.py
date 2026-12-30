r"""
Paramdham 3D Atlas — Sacred Nandi Bull (Wave 1, Track A+ 4-Sided Orthographic Forge)
Real-World Spec: H = 1.45 m (horn tip), seated ~2.35 x 1.15 m, min_z === 0.0, ~7,500 tris.
Resource-Saving Rig: HEAD-MOVEMENT ONLY (Body rigid 1.0, Neck smooth collar, Head+Horns rigid 1.0).
Clips (exact names expected by animal-sandbox.html):
  - `idle_recline` (90f / 3.0s) — serene poised breathing head micro-tilt
  - `look_180`     (105f / 3.5s) — gentle left-right head turn only (zero leg/body movement)

Run:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python scripts/rig_triposr_nandi_glb.py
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


def nandi_roughness(pos_w, N, rgb):
    """Matte ivory hide (0.78), satin gold/brass (0.34), glossy dark eyes/nose/hooves (0.12), horns (0.48)."""
    rgh = np.full(pos_w.shape[0], 0.78, dtype=np.float32)
    lum = 0.299 * rgb[:, 0] + 0.587 * rgb[:, 1] + 0.114 * rgb[:, 2]
    sat = rgb.max(axis=1) - rgb.min(axis=1)
    y = pos_w[:, 1]
    z = pos_w[:, 2]
    ax = np.abs(pos_w[:, 0])

    # Dark eyes & wet muzzle nose on front face
    face_zone = (y > 0.58) & (z > 0.45) & (z < 1.05) & (ax < 0.30)
    dark_gloss = face_zone & (lum < 0.24)
    rgh[dark_gloss] = 0.12

    # Hooves near ground
    hoof_zone = (z < 0.16) & (lum < 0.42)
    rgh[hoof_zone] = 0.24

    # Horns (high up)
    horn_zone = (z > 1.08)
    rgh[horn_zone] = 0.46

    # Velvet red jhul blanket & gold trim (high saturation)
    red_velvet = (rgb[:, 0] > 0.38) & (rgb[:, 0] - rgb[:, 2] > 0.18) & (z > 0.30)
    rgh[red_velvet] = 0.80
    gold_trim = (rgb[:, 0] > 0.55) & (rgb[:, 1] > 0.42) & (sat > 0.22) & (z > 0.25)
    rgh[gold_trim] = 0.36

    return rgh


def build_head_only_rig(mesh_obj):
    """Build lightweight resource-saving rig: Root -> Body (rigid 1.0), Neck, Head (rigid 1.0)."""
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in mesh_obj.data.vertices], dtype=np.float32)
    y_min, y_max = float(vs[:, 1].min()), float(vs[:, 1].max())
    z_min, z_max = float(vs[:, 2].min()), float(vs[:, 2].max())
    length = y_max - y_min

    # Measure front head/neck landmarks automatically from silhouette
    # Horns sit at very top (z > 1.12); eyes/poll sit around z ~ 0.90-1.08; neck base sits forward of hump
    head_zone = vs[(vs[:, 1] > y_min + 0.68 * length) & (vs[:, 2] > 0.72) & (vs[:, 2] < 1.15)]
    neck_y = float(y_min + 0.67 * length)
    neck_z = float(0.68)
    head_y = float(y_min + 0.75 * length)
    head_z = float(0.84)
    head_top_z = float(z_max)
    if len(head_zone) > 0:
        head_cx = float(np.median(head_zone[:, 0]))
    else:
        head_cx = 0.0
    print(f"  [rig] Nandi neck_pivot=({head_cx:.3f}, {neck_y:.3f}, {neck_z:.3f}) head_pivot=({head_cx:.3f}, {head_y:.3f}, {head_z:.3f})")

    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm_obj = bpy.context.active_object
    arm_obj.name = "NandiRig"
    eb = arm_obj.data.edit_bones
    for b in list(eb):
        eb.remove(b)

    b_root = eb.new("Root")
    b_root.head = (0.0, 0.0, 0.0)
    b_root.tail = (0.0, 0.0, 0.30)

    b_body = eb.new("Body")
    b_body.head = (0.0, 0.0, 0.30)
    b_body.tail = (0.0, neck_y, neck_z)
    b_body.parent = b_root

    b_neck = eb.new("Neck")
    b_neck.head = (head_cx, neck_y, neck_z)
    b_neck.tail = (head_cx, head_y, head_z)
    b_neck.parent = b_body

    b_head = eb.new("Head")
    b_head.head = (head_cx, head_y, head_z)
    b_head.tail = (head_cx, head_y + 0.14, min(head_top_z, head_z + 0.30))
    b_head.parent = b_neck

    bpy.ops.object.mode_set(mode='OBJECT')

    # Deterministic anatomical weights: seated torso + folded legs + jhul + tail strictly Body=1.0!
    mesh_obj.vertex_groups.clear()
    vg_body = mesh_obj.vertex_groups.new(name="Body")
    vg_neck = mesh_obj.vertex_groups.new(name="Neck")
    vg_head = mesh_obj.vertex_groups.new(name="Head")

    for i, co in enumerate(vs):
        x, y, z = float(co[0]), float(co[1]), float(co[2])
        # ALWAYS lock 100% of both curved horns (and top of skull/poll) rigidly to Head FIRST!
        if z > 1.00 and y > (neck_y - 0.45):
            vg_head.add([i], 1.0, 'REPLACE')
            continue

        # Keep folded front hooves & lower chest garland 100% locked to ground Body
        if z < 0.44 or y < (neck_y - 0.14):
            vg_body.add([i], 1.0, 'REPLACE')
            continue

        # Smooth longitudinal transition strictly in upper neck collar (above chest garland!)
        t_y = np.clip((y - (neck_y - 0.12)) / 0.24, 0.0, 1.0)
        t_z = np.clip((z - 0.44) / 0.28, 0.0, 1.0)

        # Smooth S-curve weight blend
        u = float(t_y * t_z)
        if u <= 0.02:
            vg_body.add([i], 1.0, 'REPLACE')
        elif u >= 0.88:
            vg_head.add([i], 1.0, 'REPLACE')
        elif u < 0.46:
            wn = (u - 0.02) / 0.44
            wb = 1.0 - wn
            vg_body.add([i], wb, 'REPLACE')
            vg_neck.add([i], wn, 'REPLACE')
        else:
            wh = (u - 0.46) / 0.42
            wn = 1.0 - wh
            vg_neck.add([i], wn, 'REPLACE')
            vg_head.add([i], wh, 'REPLACE')

    # Parent mesh to armature with Armature modifier
    mesh_obj.parent = arm_obj
    mod = mesh_obj.modifiers.new("Armature", 'ARMATURE')
    mod.object = arm_obj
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

    def new_action(name, end_frame):
        act = bpy.data.actions.new(name=name)
        act.use_fake_user = True
        arm_obj.animation_data.action = act
        return act

    # 1. `idle_recline` (90f / 3.0s): calm serene poise, tiny head breath nod & gentle ear/glance shift
    act_idle = new_action("idle_recline", 90)
    for f, n_rot, h_rot in [
        (1,  (0.0,  0.0,  0.0), (0.0,  0.0,  0.0)),
        (25, (1.8,  0.0,  2.5), (1.5,  0.0,  3.0)),
        (50, (0.4,  0.0,  0.5), (-0.8, 0.0, -1.5)),
        (72, (1.6,  0.0, -2.5), (1.2,  0.0, -3.5)),
        (90, (0.0,  0.0,  0.0), (0.0,  0.0,  0.0)),
    ]:
        add_pose_key(arm_obj, f, {"Body": (0, 0, 0), "Neck": n_rot, "Head": h_rot})

    track_i = arm_obj.animation_data.nla_tracks.new()
    track_i.name = "idle_recline"
    strip_i = track_i.strips.new("idle_recline", 1, act_idle)
    strip_i.action_frame_start = 1
    strip_i.action_frame_end = 90

    # 2. `look_180` (105f / 3.5s): gentle majestic left-right head glance ONLY (saves resources!)
    act_look = new_action("look_180", 105)
    for f, n_rot, h_rot in [
        (1,   (0.0,  0.0,   0.0), (0.0,  0.0,   0.0)),
        (22,  (1.5,  0.0,  16.0), (2.0,  0.0,  22.0)),
        (36,  (1.5,  0.0,  16.0), (2.0,  0.0,  22.0)),
        (55,  (0.0,  0.0,   0.0), (0.0,  0.0,   0.0)),
        (76,  (1.5,  0.0, -16.0), (2.0,  0.0, -22.0)),
        (90,  (1.5,  0.0, -16.0), (2.0,  0.0, -22.0)),
        (105, (0.0,  0.0,   0.0), (0.0,  0.0,   0.0)),
    ]:
        add_pose_key(arm_obj, f, {"Body": (0, 0, 0), "Neck": n_rot, "Head": h_rot})

    track_l = arm_obj.animation_data.nla_tracks.new()
    track_l.name = "look_180"
    strip_l = track_l.strips.new("look_180", 1, act_look)
    strip_l.action_frame_start = 1
    strip_l.action_frame_end = 105

    # Set idle active as default rest view
    arm_obj.animation_data.action = None
    bpy.context.scene.frame_set(1)


def render_qa_views(arm_obj, mesh_obj, prefix="nandi_v3"):
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x = 640
    scene.render.resolution_y = 480
    scene.render.image_settings.file_format = 'PNG'
    if not scene.world:
        scene.world = bpy.data.worlds.new("QAWorld")
    scene.world.use_nodes = True
    bg = scene.world.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.03, 0.045, 0.075, 1.0)
        bg.inputs[1].default_value = 0.85

    # Studio lights
    for nm, loc, energy, color in [
        ("Key", (3.8, 3.8, 4.5), 420.0, (1.0, 0.96, 0.90)),
        ("Fill", (-3.5, 2.2, 2.6), 190.0, (0.82, 0.90, 1.0)),
        ("Rim", (-2.2, -3.8, 3.0), 230.0, (0.65, 0.85, 1.0)),
    ]:
        ld = bpy.data.lights.new(nm, type='AREA')
        ld.energy = energy
        ld.color = color
        ld.size = 2.6
        lo = bpy.data.objects.new(nm, ld)
        bpy.context.collection.objects.link(lo)
        lo.location = loc
        direction = Vector((0, 0.1, 0.65)) - Vector(loc)
        lo.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()

    # Ground plane
    bpy.ops.mesh.primitive_plane_add(size=10.0, location=(0, 0, 0))
    fl = bpy.context.active_object
    fm = bpy.data.materials.new("QAFloor")
    fm.use_nodes = True
    fm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.07, 0.10, 0.16, 1.0)
    fm.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.88
    fl.data.materials.append(fm)

    cam_data = bpy.data.cameras.new("QACam")
    cam_data.lens = 50.0
    cam = bpy.data.objects.new("QACam", cam_data)
    bpy.context.collection.objects.link(cam)
    scene.camera = cam

    def shoot(out_name, loc, target, lens=50.0):
        cam_data.lens = lens
        cam.location = loc
        direction = Vector(target) - Vector(loc)
        cam.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
        scene.render.filepath = os.path.join(QA_DIR, out_name)
        bpy.ops.render.render(write_still=True)
        print(f"  [qa] Rendered {out_name}")

    # Rest views (4-Angle Gate)
    shoot(f"{prefix}_front.png",        (0.0,  3.5, 0.90), (0.0, 0.15, 0.68), 52.0)
    shoot(f"{prefix}_side.png",         (3.7,  0.0, 0.82), (0.0, 0.0,  0.65), 50.0)
    shoot(f"{prefix}_rear180.png",      (0.0, -3.5, 0.95), (0.0, 0.0,  0.65), 50.0)
    shoot(f"{prefix}_head_closeup.png", (0.85, 2.35, 1.02), (0.0, 0.65, 0.82), 62.0)

    # Head-turn pose check (look_180 frame 26)
    arm_obj.animation_data.action = bpy.data.actions["look_180"]
    scene.frame_set(26)
    shoot(f"{prefix}_look.png", (1.65, 2.95, 1.05), (0.0, 0.25, 0.72), 50.0)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30

    print("=== Forging Sacred Nandi Bull (4-Sided Ortho TripoSR — Front-Symmetric Sculpt) ===")
    # Front-view TripoSR places nose toward +X; yaw_deg=+90.0 aligns nose strictly to +Y with bilateral horn symmetry!
    nandi = o4.load_and_normalize_triposr_obj(
        OBJ_PATH,
        target_height=1.45,
        yaw_deg=90.0,
        target_tris=7500,
        lap_iters=10,
        lap_factor=0.35,
        smooth_iters=6,
        target_aspect_xy=(1.15, 2.35),
    )

    o4.bake_4view_ortho_pbr(
        nandi,
        ORTHO_PATHS,
        mat_name="Nandi_Mat",
        tex_size=1024,
        island_margin=0.008,
        blend_power=4.0,
        erode_iters=2,
        dilate_iters=42,
        white_min=0.935,
        sat_max=0.055,
        base_roughness=0.78,
        roughness_fn=nandi_roughness,
    )

    arm = build_head_only_rig(nandi)
    build_animations(arm)
    o4.export_glb_safe(OUT_GLB)
    render_qa_views(arm, nandi, prefix="nandi_v3")


if __name__ == "__main__":
    main()
