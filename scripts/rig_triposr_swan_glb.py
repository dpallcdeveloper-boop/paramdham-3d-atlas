r"""
Paramdham 3D Atlas — White Hamsa Swan (Wave 1, Track A+ 4-Sided Orthographic Forge)
Real-World Spec: H = 0.85 m above waterline, body ~1.25 x 0.55 m, min_z === 0.0 (NO underwater legs!), ~7,000 tris.
Clips (exact names expected by animal-sandbox.html):
  - `swim`     (90f / 3.0s) — buoyant water glide with soft S-neck poise
  - `dip_head` (135f / 4.5s) — gracefully arches S-neck to dip bill cleanly to z ≈ -0.11 m for ~1.8s, lifts & shakes droplets

Run:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python scripts/rig_triposr_swan_glb.py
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

OBJ_PATH = os.path.join(REPO_ROOT, "assets-hq", "models", "hamsa_swan_triposr.obj")
ORTHO_PATHS = {
    "front": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "hamsa_swan_front.png"),
    "back": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "hamsa_swan_back.png"),
    "right": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "hamsa_swan_right.png"),
    "left": os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "hamsa_swan_left.png"),
}
OUT_GLB = os.path.join(REPO_ROOT, "models", "hamsa_swan.glb")
QA_DIR = os.path.join(
    os.path.expanduser("~"),
    ".gemini", "antigravity", "brain", "eec074e3-8abb-4d34-9233-16591b64bd57", "scratch"
)
os.makedirs(QA_DIR, exist_ok=True)


def swan_post_albedo(pos_w, N, rgb):
    """Remove subtle front-bill projection shadow from the underside of the white throat."""
    out = rgb.copy()
    y = pos_w[:, 1]
    z = pos_w[:, 2]
    ax = np.abs(pos_w[:, 0])
    throat_under = (y > 0.36) & (y < 0.56) & (z > 0.55) & (z < 0.69) & (ax < 0.08) & (N[:, 2] < -0.35)
    out[throat_under] = 0.72 * out[throat_under] + 0.28 * np.array([0.88, 0.87, 0.85], dtype=np.float32)
    return out


def swan_roughness(pos_w, N, rgb):
    """Silky matte white plumage (0.72), semi-gloss orange bill (0.28), glossy dark eyes (0.10), pearls (0.16)."""
    rgh = np.full(pos_w.shape[0], 0.72, dtype=np.float32)
    lum = 0.299 * rgb[:, 0] + 0.587 * rgb[:, 1] + 0.114 * rgb[:, 2]
    sat = rgb.max(axis=1) - rgb.min(axis=1)
    y = pos_w[:, 1]
    z = pos_w[:, 2]

    # Orange beak & black lore mask on front of head
    bill_zone = (y > 0.36) & (z > 0.56) & (z < 0.80)
    orange_bill = bill_zone & (rgb[:, 0] - rgb[:, 2] > 0.18) & (sat > 0.25)
    rgh[orange_bill] = 0.28
    black_eye_lore = bill_zone & (lum < 0.22)
    rgh[black_eye_lore] = 0.12

    # Lustrous pearl collar around neck base
    pearl_zone = (y > 0.12) & (y < 0.44) & (z > 0.14) & (z < 0.36) & (lum > 0.65)
    rgh[pearl_zone] = 0.32
    return rgh


def build_swan_rig(mesh_obj):
    """Root -> Body (rigid 1.0 wings/hull/tail), Neck_1..Neck_4 (forward S-neck only), Head (rigid 1.0 bill/eyes)."""
    vs = np.array([[v.co.x, v.co.y, v.co.z] for v in mesh_obj.data.vertices], dtype=np.float32)
    y_min, y_max = float(vs[:, 1].min()), float(vs[:, 1].max())
    z_min, z_max = float(vs[:, 2].min()), float(vs[:, 2].max())
    length = y_max - y_min

    # Locate tall forward S-neck slice (strictly in front of raised wings!)
    # Sample centers along Z height so joints sit dead-center inside the swan's neck!
    neck_pts = []
    neck_zs = [0.26, 0.38, 0.50, 0.62, 0.72]
    y_cut = float(0.22)  # Clear of front wing leading edges!
    for zt in neck_zs:
        sl = vs[(vs[:, 1] > y_cut) & (np.abs(vs[:, 0]) < 0.14) & (np.abs(vs[:, 2] - zt) < 0.06)]
        if len(sl) >= 4:
            if zt < 0.68:
                neck_pts.append((float(np.median(sl[:, 0])), float(np.median(sl[:, 1])), zt))
            else:
                neck_pts.append((float(np.median(sl[:, 0])), float(np.percentile(sl[:, 1], 45)), zt))
        else:
            neck_pts.append((0.0, 0.32 + (zt - 0.26) * 0.12, zt))
    print("  [rig] Swan neck spline joints:", [(round(a, 3), round(b, 3), round(c, 3)) for a, b, c in neck_pts])

    bpy.ops.object.armature_add(enter_editmode=True, location=(0, 0, 0))
    arm_obj = bpy.context.active_object
    arm_obj.name = "SwanRig"
    eb = arm_obj.data.edit_bones
    for b in list(eb):
        eb.remove(b)

    b_root = eb.new("Root")
    b_root.head = (0.0, 0.0, 0.0)
    b_root.tail = (0.0, 0.0, 0.14)

    b_body = eb.new("Body")
    b_body.head = (0.0, 0.0, 0.14)
    b_body.tail = neck_pts[0]
    b_body.parent = b_root

    prev = b_body
    for idx in range(4):
        bn = eb.new(f"Neck_{idx+1}")
        bn.head = neck_pts[idx]
        bn.tail = neck_pts[idx + 1]
        bn.parent = prev
        prev = bn

    b_head = eb.new("Head")
    hx, hy, hz = neck_pts[4]
    b_head.head = (hx, hy, hz)
    b_head.tail = (hx, hy + 0.14, min(z_max, hz + 0.06))
    b_head.parent = prev

    bpy.ops.object.mode_set(mode='OBJECT')

    # Deterministic anatomical weights: wings/hull/tail strictly Body=1.0!
    mesh_obj.vertex_groups.clear()
    vg_body = mesh_obj.vertex_groups.new(name="Body")
    vg_necks = [mesh_obj.vertex_groups.new(name=f"Neck_{i+1}") for i in range(4)]
    vg_head = mesh_obj.vertex_groups.new(name="Head")

    z_b0 = neck_pts[0][2]  # 0.22
    z_b4 = neck_pts[4][2]  # 0.74
    for i, co in enumerate(vs):
        x, y, z = float(co[0]), float(co[1]), float(co[2])
        # Strictly exclude wings, chest flanks, and tail from neck bones!
        if y < (y_cut - 0.02) or z < (z_b0 - 0.02) or (abs(x) > 0.135 and z < 0.56):
            vg_body.add([i], 1.0, 'REPLACE')
            continue
        # Soft longitudinal ramp across neck base so pearl collar transitions smoothly
        y_ramp = float(np.clip((y - (y_cut - 0.02)) / 0.12, 0.0, 1.0))
        x_ramp = float(np.clip((0.135 - abs(x)) / 0.04, 0.0, 1.0)) if z < 0.56 else 1.0
        neck_env = y_ramp * x_ramp
        if z >= (z_b4 - 0.01):
            vg_head.add([i], 1.0, 'REPLACE')
            continue
        t = float(np.clip((z - z_b0) / max(1e-4, z_b4 - z_b0), 0.0, 1.0)) * 4.0
        seg = min(3, int(math.floor(t)))
        frac = t - seg
        w_b = 1.0 - neck_env
        rem = 1.0 - w_b
        if w_b > 0.01:
            vg_body.add([i], w_b, 'REPLACE')
        if seg < 3:
            vg_necks[seg].add([i], rem * (1.0 - frac), 'REPLACE')
            vg_necks[seg + 1].add([i], rem * frac, 'REPLACE')
        else:
            vg_necks[3].add([i], rem * (1.0 - frac), 'REPLACE')
            vg_head.add([i], rem * frac, 'REPLACE')

    mesh_obj.parent = arm_obj
    mod = mesh_obj.modifiers.new("Armature", 'ARMATURE')
    mod.object = arm_obj
    return arm_obj


def add_pose_key(arm_obj, frame, rots, locs=None):
    pb = arm_obj.pose.bones
    for bname, rot in rots.items():
        b = pb[bname]
        b.rotation_mode = 'XYZ'
        b.rotation_euler = Euler((math.radians(rot[0]), math.radians(rot[1]), math.radians(rot[2])), 'XYZ')
        b.keyframe_insert(data_path="rotation_euler", frame=frame)
    if locs:
        for bname, loc in locs.items():
            b = pb[bname]
            b.location = loc
            b.keyframe_insert(data_path="location", frame=frame)


def build_animations(arm_obj):
    arm_obj.animation_data_create()

    def new_action(name):
        act = bpy.data.actions.new(name=name)
        act.use_fake_user = True
        arm_obj.animation_data.action = act
        return act

    # Note: In Blender Z-up, +Y forward, pitching a vertical neck bone FORWARD (down toward water)
    # is negative X rotation! (Right-hand thumb along +X curls +Y -> +Z, so -X curls +Z -> +Y!)
    # 1. `swim` (90f / 3.0s): buoyant water glide
    act_swim = new_action("swim")
    for f, dz, pitch_s, yaw_s in [
        (1,  0.000,  0.0,  0.0),
        (23, 0.014, -3.2,  3.5),
        (45, 0.000,  0.0,  0.0),
        (68, 0.014, -3.2, -3.5),
        (90, 0.000,  0.0,  0.0),
    ]:
        add_pose_key(arm_obj, f, {
            "Body": (0.8 if dz > 0 else 0.0, 0.0, yaw_s * 0.4),
            "Neck_1": (pitch_s * 0.6, 0.0, yaw_s * 0.4),
            "Neck_2": (pitch_s * 0.8, 0.0, yaw_s * 0.4),
            "Neck_3": (pitch_s * 0.5, 0.0, yaw_s * 0.3),
            "Neck_4": (-pitch_s * 0.4, 0.0, 0.0),
            "Head":   (-pitch_s * 1.2, 0.0, yaw_s * 0.8),
        }, locs={"Body": (0.0, 0.0, dz)})

    ts = arm_obj.animation_data.nla_tracks.new()
    ts.name = "swim"
    ss = ts.strips.new("swim", 1, act_swim)
    ss.action_frame_start = 1
    ss.action_frame_end = 90

    # 2. `dip_head` (135f / 4.5s): smoothly arches S-neck forward into water (~1.8s submerged!), lifts & shakes!
    act_dip = new_action("dip_head")
    keyframes = [
        # (frame, body_dz, body_p, n1, n2, n3, n4, head_p, head_yaw)
        (1,   0.000,  0.0,   0.0,   0.0,   0.0,   0.0,   0.0,   0.0),
        (22, -0.012, -3.5, -16.0, -20.0, -20.0, -14.0, -16.0,   0.0),
        (36, -0.020, -6.0, -22.0, -28.0, -26.0, -18.0, -20.0,   0.0),  # Bill submerged!
        (60, -0.018, -5.5, -24.0, -28.0, -25.0, -16.0, -18.0,   4.0),  # Holding ~1.8s
        (86, -0.020, -6.0, -22.0, -27.0, -25.0, -18.0, -20.0,  -4.0),
        (106, 0.004,  1.0,  -6.0,  -7.0,  -5.0,  -3.0,  -4.0,   0.0),  # Rising out
        (114, 0.008,  1.2,   0.0,   0.0,   0.0,   0.0,   4.0,  11.0),  # Droplet shake L
        (120, 0.006,  0.8,   0.0,   0.0,   0.0,   0.0,   4.0, -11.0),  # Droplet shake R
        (126, 0.003,  0.4,   0.0,   0.0,   0.0,   0.0,   2.0,   6.0),
        (135, 0.000,  0.0,   0.0,   0.0,   0.0,   0.0,   0.0,   0.0),
    ]
    for f, dz, bp, n1, n2, n3, n4, hp, hy in keyframes:
        add_pose_key(arm_obj, f, {
            "Body":   (bp, 0.0, 0.0),
            "Neck_1": (n1, 0.0, 0.0),
            "Neck_2": (n2, 0.0, 0.0),
            "Neck_3": (n3, 0.0, 0.0),
            "Neck_4": (n4, 0.0, 0.0),
            "Head":   (hp, 0.0, hy),
        }, locs={"Body": (0.0, 0.0, dz)})

    td = arm_obj.animation_data.nla_tracks.new()
    td.name = "dip_head"
    sd = td.strips.new("dip_head", 1, act_dip)
    sd.action_frame_start = 1
    sd.action_frame_end = 135

    arm_obj.animation_data.action = None
    bpy.context.scene.frame_set(1)


def render_qa_views(arm_obj, prefix="swan_v3"):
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

    for nm, loc, energy, color in [
        ("Key",  (2.8,  2.8, 3.4), 320.0, (1.0, 0.96, 0.90)),
        ("Fill", (-2.6, 1.6, 2.0), 150.0, (0.82, 0.90, 1.0)),
        ("Rim",  (-1.8, -2.8, 2.4), 190.0, (0.65, 0.85, 1.0)),
    ]:
        ld = bpy.data.lights.new(nm, type='AREA')
        ld.energy = energy
        ld.color = color
        ld.size = 2.0
        lo = bpy.data.objects.new(nm, ld)
        bpy.context.collection.objects.link(lo)
        lo.location = loc
        lo.rotation_euler = (Vector((0, 0.05, 0.35)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

    # Sapphire waterline plane at Z=0
    bpy.ops.mesh.primitive_plane_add(size=8.0, location=(0, 0, 0))
    fl = bpy.context.active_object
    fm = bpy.data.materials.new("QAWater")
    fm.use_nodes = True
    fm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.04, 0.14, 0.28, 1.0)
    fm.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.16
    fl.data.materials.append(fm)

    cam_data = bpy.data.cameras.new("QACam")
    cam_data.lens = 50.0
    cam = bpy.data.objects.new("QACam", cam_data)
    bpy.context.collection.objects.link(cam)
    scene.camera = cam

    def shoot(out_name, loc, target, lens=50.0):
        cam_data.lens = lens
        cam.location = loc
        cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
        scene.render.filepath = os.path.join(QA_DIR, out_name)
        bpy.ops.render.render(write_still=True)
        print(f"  [qa] Rendered {out_name}")

    shoot(f"{prefix}_front.png",        (0.0,  2.4, 0.58), (0.0, 0.10, 0.42), 54.0)
    shoot(f"{prefix}_side.png",         (2.5,  0.0, 0.46), (0.0, 0.0,  0.40), 52.0)
    shoot(f"{prefix}_rear180.png",      (0.0, -2.4, 0.62), (0.0, 0.0,  0.40), 52.0)
    shoot(f"{prefix}_head_closeup.png", (0.68, 1.38, 0.78), (0.0, 0.36, 0.68), 66.0)

    arm_obj.animation_data.action = bpy.data.actions["dip_head"]
    scene.frame_set(58)
    shoot(f"{prefix}_dip.png", (2.15, 0.55, 0.48), (0.0, 0.25, 0.24), 50.0)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30

    print("=== Forging White Hamsa Swan (4-Sided Ortho TripoSR) ===")
    # PCA yaw measured +18.73°; head top_xy indicates ~+22° brings bill dead-on +Y
    swan = o4.load_and_normalize_triposr_obj(
        OBJ_PATH,
        target_height=0.85,
        yaw_deg=23.5,
        target_tris=7000,
        lap_iters=10,
        lap_factor=0.35,
        smooth_iters=6,
        target_aspect_xy=(0.55, 1.25),
        flatten_bottom_z=0.022,
    )

    o4.bake_4view_ortho_pbr(
        swan,
        ORTHO_PATHS,
        mat_name="Swan_Mat",
        tex_size=1024,
        island_margin=0.008,
        blend_power=4.5,
        erode_iters=2,
        dilate_iters=42,
        white_min=0.935,
        sat_max=0.055,
        base_roughness=0.72,
        roughness_fn=swan_roughness,
        post_albedo_fn=swan_post_albedo,
    )

    arm = build_swan_rig(swan)
    build_animations(arm)
    o4.export_glb_safe(OUT_GLB)
    render_qa_views(arm, prefix="swan_v3")


if __name__ == "__main__":
    main()
