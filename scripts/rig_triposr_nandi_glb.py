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

    # Fair stretched mid-barrel seam band + smooth pinched under-jaw / dewlap double-chin lump!
    obj.vertex_groups.clear()
    vg_mid = obj.vertex_groups.new(name="MidFair")
    vg_jaw = obj.vertex_groups.new(name="JawFair")
    for i, co in enumerate(vs):
        ny, nz, ax = float(co[1]), float(co[2]), abs(float(co[0]))
        if -0.98 <= ny <= 0.58:
            vg_mid.add([i], 1.0, 'REPLACE')
        if 0.56 <= ny <= 0.94 and 0.48 <= nz <= 0.76 and ax < 0.24:
            vg_jaw.add([i], 1.0, 'REPLACE')
    mod = obj.modifiers.new("MidSmooth", 'LAPLACIANSMOOTH')
    mod.iterations = 6
    mod.lambda_factor = 0.32
    mod.use_volume_preserve = True
    mod.vertex_group = "MidFair"
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)

    sm_j = obj.modifiers.new("JawSmooth", 'SMOOTH')
    sm_j.factor = 0.48
    sm_j.iterations = 9
    sm_j.vertex_group = "JawFair"
    bpy.ops.object.modifier_apply(modifier=sm_j.name)
    obj.vertex_groups.clear()

    vs2 = np.array([[v.co.x, v.co.y, v.co.z] for v in obj.data.vertices], dtype=np.float32)
    vs2[:, 2] -= vs2[:, 2].min()
    obj.data.vertices.foreach_set("co", vs2.ravel())
    obj.data.update()
    print(f"  [nandi] Piecewise torso-only elongation -> bbox=({np.ptp(vs2[:,0]):.3f} x {np.ptp(vs2[:,1]):.3f} x {np.ptp(vs2[:,2]):.3f}) m (Head 1.0x intact!)")


def _ss_np(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0 + 1e-8), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def nandi_post_albedo(pos_w, N, rgb):
    """Nandi v5 albedo polish:
    1) Open, calm dark brown-black almond eyes with soft eyelid rims & lash shadow
    2) Feather stark white blotches inside both inner ears into warm pink-beige-to-tan gradient
    3) Clear heavy dark grey shadow/hole baked onto side ear & cheek
    4) Crisp, symmetric 3-stripe white Shiva Tripundra + clean crimson teardrop tilak
    5) Luminous white hindquarter/rump (lift muddy grey/black baked AO) + vibrant marigold garland contrast."""
    out = rgb.copy()
    x, y, z = pos_w[:, 0], pos_w[:, 1], pos_w[:, 2]
    ax = np.abs(x)
    lum = 0.299 * out[:, 0] + 0.587 * out[:, 1] + 0.114 * out[:, 2]
    sat = out.max(axis=1) - out.min(axis=1)
    ivory = np.array([0.85, 0.83, 0.78], dtype=np.float32)

    # 0. Isolate velvet red jhul strictly behind garland (y < +0.34)
    red_bleed = (y > 0.34) & (out[:, 0] - out[:, 2] > 0.22) & (out[:, 1] < 0.34) & (z > 0.55)
    out[red_bleed] = 0.22 * out[red_bleed] + 0.78 * ivory

    # 1. Clean stark white blotches inside both inner ears -> smooth warm pink-beige-to-tan gradient
    ear_in = _ss_np(0.175, 0.215, ax) * _ss_np(0.83, 0.88, z) * (1.0 - _ss_np(1.06, 1.11, z)) * _ss_np(0.52, 0.64, y) * _ss_np(0.02, 0.40, N[:, 1])
    ear_rad = np.clip((ax - 0.19) / 0.20, 0.0, 1.0)
    ear_warm = np.array([0.74, 0.59, 0.50], dtype=np.float32)[None, :] * (1.0 - ear_rad[:, None]) + np.array([0.56, 0.44, 0.36], dtype=np.float32)[None, :] * ear_rad[:, None]
    ear_blotch = (lum > 0.68) | (lum < 0.24)
    ear_w = np.where(ear_blotch, ear_in * 0.92, ear_in * 0.52)
    out = out * (1.0 - ear_w[:, None]) + ear_warm * ear_w[:, None]

    # 2. Eliminate ENTIRE duplicate side-ortho garland (down to z=0.12 on side shoulder!), duplicate ear stump,
    #    & dark grey cheek blotch on side of neck — keep TRUE front garland (N.y >= 0.42), TRUE jhul (y <= 0.24), & 3D ears (z > 0.78, ax > 0.24)!
    not_ear_tip = 1.0 - (_ss_np(0.22, 0.28, ax) * _ss_np(0.76, 0.84, z))
    side_neck = (
        _ss_np(0.24, 0.34, y)
        * (1.0 - _ss_np(0.86, 0.96, y))
        * _ss_np(0.10, 0.18, z)
        * (1.0 - _ss_np(1.04, 1.12, z))
        * _ss_np(0.28, 0.52, np.abs(N[:, 0]))
        * (1.0 - _ss_np(0.26, 0.48, N[:, 1]))
        * not_ear_tip
    )
    # Also clear the lower side-shoulder duplicate garland flaps (|x| > 0.32, y > 0.18, z < 0.65)
    # so ONLY the single true front-chest marigold garland (|x| < 0.30) remains!
    side_shld = _ss_np(0.31, 0.38, ax) * _ss_np(0.16, 0.26, y) * _ss_np(0.08, 0.16, z) * (1.0 - _ss_np(0.62, 0.72, z))
    side_neck = np.maximum(side_neck, side_shld)
    # Softly restore luminous sacred-white Zebu neck hide with gentle natural anatomical shading
    neck_shade = 0.90 + 0.10 * np.clip(N[:, 2], -0.5, 1.0)
    clean_hide = ivory[None, :] * neck_shade[:, None]
    out = out * (1.0 - (0.94 * side_neck)[:, None]) + clean_hide * (0.94 * side_neck)[:, None]

    # Also lift dark grey shadow on the outer ear base & temple ridge (ax > 0.18, y in [0.58, 0.96], z in [0.76, 1.04])
    ear_grey = (
        _ss_np(0.16, 0.22, ax)
        * _ss_np(0.58, 0.68, y)
        * (1.0 - _ss_np(0.94, 1.02, y))
        * _ss_np(0.76, 0.84, z)
        * (1.0 - _ss_np(1.02, 1.08, z))
        * (1.0 - _ss_np(0.26, 0.55, lum))
        * (1.0 - _ss_np(0.08, 0.18, sat))
    )
    out = out * (1.0 - (0.85 * ear_grey)[:, None]) + clean_hide * (0.85 * ear_grey)[:, None]

    # 3. Lighten muddy grey/black baked AO on hindquarter / rump so sacred white coat stays luminous
    rump_m = (1.0 - _ss_np(-0.62, -0.45, y)) * (1.0 - _ss_np(0.48, 0.68, z)) * (1.0 - _ss_np(0.12, 0.22, sat)) * (1.0 - _ss_np(0.32, 0.58, lum))
    out = out * (1.0 - (0.65 * rump_m)[:, None]) + np.array([0.78, 0.76, 0.72], dtype=np.float32)[None, :] * (0.65 * rump_m)[:, None]

    # 4. Crisp symmetric Shiva Tripundra (3 white ash stripes) + clean crimson teardrop kumkum tilak
    xc = x + 0.014  # exact forehead centerline of TripoSR Nandi mesh
    fore_box = _ss_np(0.72, 0.80, y) * _ss_np(0.36, 0.55, N[:, 1]) * (1.0 - _ss_np(0.085, 0.115, np.abs(xc))) * _ss_np(0.99, 1.015, z) * (1.0 - _ss_np(1.115, 1.14, z))
    # Clear smeared old red/white marks cleanly to ivory first
    out = out * (1.0 - (0.82 * fore_box)[:, None]) + ivory[None, :] * (0.82 * fore_box)[:, None]
    # Three crisp horizontal white ash bars
    bar_w = (1.0 - _ss_np(0.056, 0.072, np.abs(xc))) * fore_box
    s1 = np.exp(-((z - 1.042) / 0.0052) ** 2)
    s2 = np.exp(-((z - 1.063) / 0.0052) ** 2)
    s3 = np.exp(-((z - 1.084) / 0.0052) ** 2)
    tripundra = np.clip(s1 + s2 + s3, 0.0, 1.0) * bar_w
    out = out * (1.0 - (0.90 * tripundra)[:, None]) + np.array([0.97, 0.96, 0.94], dtype=np.float32)[None, :] * (0.90 * tripundra)[:, None]
    # Clean symmetric crimson teardrop tilak centered on the middle stripe
    d_dot = np.sqrt((xc / 0.0145) ** 2 + ((z - 1.064) / 0.0165) ** 2)
    d_tail = np.sqrt((xc / 0.0065) ** 2 + ((z - 1.045) / 0.014) ** 2)
    tilak = np.maximum(1.0 - _ss_np(0.75, 1.05, d_dot), 0.85 * (1.0 - _ss_np(0.70, 1.05, d_tail))) * fore_box
    out = out * (1.0 - (0.92 * tilak)[:, None]) + np.array([0.82, 0.07, 0.08], dtype=np.float32)[None, :] * (0.92 * tilak)[:, None]

    # 5. Open, calm dark brown-black almond eyes symmetrically seated in BOTH front eye sockets!
    # True forehead/face centerline is x = -0.022 -> left eye at x=-0.150, right eye at x=+0.106
    ex_sym = x + 0.022
    ex_d = (np.abs(ex_sym) - 0.128) / 0.029
    ez_d = (z - 0.950) / 0.020
    d_eye = np.sqrt(ex_d ** 2 + ez_d ** 2)
    eye_gate = _ss_np(0.72, 0.80, y) * _ss_np(0.04, 0.28, N[:, 1])
    lid_rim = (1.0 - _ss_np(0.85, 1.38, d_eye)) * eye_gate
    iris_m = (1.0 - _ss_np(0.56, 0.90, d_eye)) * eye_gate
    pupil_m = (1.0 - _ss_np(0.28, 0.50, d_eye)) * eye_gate
    # Subtle warm corneal catchlight dot (small, crisp — never washes out dark iris)
    d_glint = np.sqrt(((np.abs(ex_sym) - 0.121) / 0.0045) ** 2 + ((z - 0.956) / 0.0042) ** 2)
    glint_m = (1.0 - _ss_np(0.35, 1.0, d_glint)) * iris_m
    out = out * (1.0 - (0.58 * lid_rim)[:, None]) + np.array([0.22, 0.17, 0.14], dtype=np.float32)[None, :] * (0.58 * lid_rim)[:, None]
    out = out * (1.0 - (0.95 * iris_m)[:, None]) + np.array([0.055, 0.032, 0.020], dtype=np.float32)[None, :] * (0.95 * iris_m)[:, None]
    out = out * (1.0 - (0.95 * pupil_m)[:, None]) + np.array([0.010, 0.008, 0.007], dtype=np.float32)[None, :] * (0.95 * pupil_m)[:, None]
    out = out * (1.0 - (0.45 * glint_m)[:, None]) + np.array([0.92, 0.88, 0.82], dtype=np.float32)[None, :] * (0.45 * glint_m)[:, None]

    # 6. Pop marigold orange-white garland cleanly against neck fur
    marigold = (y > 0.34) & (out[:, 0] > 0.48) & (out[:, 0] - out[:, 2] > 0.24) & (out[:, 1] > 0.22) & (z < 0.86)
    out[marigold, 0] = np.clip(out[marigold, 0] * 1.12, 0.0, 1.0)
    out[marigold, 1] = np.clip(out[marigold, 1] * 1.04, 0.0, 1.0)
    out[marigold, 2] = np.clip(out[marigold, 2] * 0.82, 0.0, 1.0)
    return np.clip(out, 0.0, 1.0)


def nandi_roughness(pos_w, N, rgb):
    """Matte ivory hide (0.78), glossy calm eyes (0.09), damp nose/hooves (0.14/0.24), garland (0.48), horns (0.42)."""
    rgh = np.full(pos_w.shape[0], 0.78, dtype=np.float32)
    lum = 0.299 * rgb[:, 0] + 0.587 * rgb[:, 1] + 0.114 * rgb[:, 2]
    sat = rgb.max(axis=1) - rgb.min(axis=1)
    x, y, z = pos_w[:, 0], pos_w[:, 1], pos_w[:, 2]
    ax = np.abs(x)
    xc = x + 0.014

    # Tight glossy eye roughness (0.11) on BOTH open almond eyes
    ex_sym = x + 0.022
    d_eye = np.sqrt(((np.abs(ex_sym) - 0.128) / 0.029) ** 2 + ((z - 0.950) / 0.020) ** 2)
    eye_m = (d_eye < 0.92) & (y > 0.72) & (N[:, 1] > 0.04)
    rgh[eye_m] = 0.11

    # Damp black muzzle/nostrils
    face_zone = (y > 0.72) & (z > 0.58) & (z < 0.88) & (ax < 0.22)
    rgh[face_zone & (lum < 0.24)] = 0.14

    # Hooves & horns
    rgh[(z < 0.16) & (lum < 0.42)] = 0.24
    rgh[z > 1.08] = 0.42

    # Velvet saddlecloth vs marigold garland contrast
    red_velvet = (rgb[:, 0] > 0.38) & (rgb[:, 0] - rgb[:, 2] > 0.18) & (y < 0.34)
    rgh[red_velvet] = 0.82
    marigold = (y > 0.34) & (rgb[:, 0] > 0.48) & (rgb[:, 0] - rgb[:, 2] > 0.24) & (rgb[:, 1] > 0.22) & (z < 0.86)
    rgh[marigold] = 0.48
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
        ax = abs(x)
        # 1. Lock 100% of Brahma hump (y < 0.56), chest, & entire marigold garland (z < 0.70) to Body (ZERO tearing!)
        if y < 0.56 or (z < 0.70 and y < 0.84) or z < 0.58:
            vg_body.add([i], 1.0, 'REPLACE')
            continue

        # 2. Flood-fill 100% Head weight onto BOTH horns, BOTH ears, skull, and muzzle (ZERO ear shearing!)
        is_horn = (z > 1.04 and y > 0.58)
        is_ear = (ax > 0.145 and z > 0.79 and y > 0.58)
        is_face_muzzle = (y > 0.82 and z > 0.62) or (y > 0.76 and z > 0.82)
        if is_horn or is_ear or is_face_muzzle:
            vg_head.add([i], 1.0, 'REPLACE')
            continue

        # 3. Smooth organic gradient ONLY across the true anatomical neck/throat collar (y=0.56..0.82, z=0.70..0.98)
        t_y = np.clip((y - 0.56) / 0.24, 0.0, 1.0)
        t_z = np.clip((z - 0.68) / 0.18, 0.0, 1.0)
        u = float(t_y * (0.35 + 0.65 * t_z))
        u = u * u * (3.0 - 2.0 * u)
        if u <= 0.04:
            vg_body.add([i], 1.0, 'REPLACE')
        elif u >= 0.94:
            vg_head.add([i], 1.0, 'REPLACE')
        elif u < 0.50:
            wn = (u - 0.04) / 0.46
            vg_body.add([i], 1.0 - wn, 'REPLACE'); vg_neck.add([i], wn, 'REPLACE')
        else:
            wh = (u - 0.50) / 0.44
            vg_neck.add([i], 1.0 - wh, 'REPLACE'); vg_head.add([i], wh, 'REPLACE')

    # Weight Paint -> Smooth + Normalize All so throat/dewlap & upper hump blend organically
    bpy.context.view_layer.objects.active = mesh_obj
    bpy.ops.object.select_all(action='DESELECT')
    mesh_obj.select_set(True)
    bpy.ops.object.mode_set(mode='WEIGHT_PAINT')
    bpy.ops.object.vertex_group_smooth(group_select_mode='ALL', factor=0.5, repeat=4, expand=0.0)
    # Re-lock 100% rigid Head on horns/ears & 100% rigid Body on lower garland/hump after smoothing
    bpy.ops.object.mode_set(mode='OBJECT')
    for i, co in enumerate(vs):
        x, y, z = float(co[0]), float(co[1]), float(co[2])
        ax = abs(x)
        if y < 0.52 or (z < 0.66 and y < 0.80):
            vg_body.add([i], 1.0, 'REPLACE'); vg_neck.remove([i]); vg_head.remove([i])
        elif (z > 1.06 and y > 0.60) or (ax > 0.16 and z > 0.81 and y > 0.60):
            vg_head.add([i], 1.0, 'REPLACE'); vg_neck.remove([i]); vg_body.remove([i])
    bpy.ops.object.mode_set(mode='WEIGHT_PAINT')
    bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    bpy.ops.object.mode_set(mode='OBJECT')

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
    print("=== Forging Sacred Nandi Bull v5 (Open Calm Eyes + Clean Ears + Smooth Jaw + Crisp Tripundra + Luminous Rump) ===")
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
        mat_name="Nandi_Mat_v5",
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
    render_qa_views(arm, prefix="nandi_v5")


if __name__ == "__main__":
    main()
