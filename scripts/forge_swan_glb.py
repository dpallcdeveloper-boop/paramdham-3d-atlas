r"""
Paramdham 3D Atlas — Headless Blender Photo-Skinned Hamsa Swan .glb Forge
Built per `glb-3d-asset-forge/SKILL.md` (10-15 ft viewing-distance standard).

Photo texture source (zero background bleed):
  - assets-hq/fauna-flora/hamsa_swan.jpg (1024x1024 pure #000000 bg)

Clips:
  - `swim`     (60f / 2.0s)  — Buoyant water glide with gentle paddle bob & wing float
  - `dip_head` (135f / 4.5s) — Smoothly arches neck to dip beak underwater (1.8s submerged!),
                               lifts head back out, and shakes droplets cleanly!
  - `idle`     (90f / 3.0s)  — Calm water float & soft head glance

Run headless:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python scripts/forge_swan_glb.py
"""

import math
import os

import bpy
import bmesh
import numpy as np
from mathutils import Vector, Matrix, Euler


SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
MODELS_DIR = os.path.join(REPO_ROOT, "models")
OUT_GLB = os.path.join(MODELS_DIR, "hamsa_swan.glb")
REF_PATH = os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "hamsa_swan.jpg")
os.makedirs(MODELS_DIR, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
scene.frame_start = 1
scene.frame_end = 135


def load_img_rgb(path):
    img = bpy.data.images.load(path, check_existing=True)
    w, h = img.size[0], img.size[1]
    arr = np.array(img.pixels[:], dtype=np.float32).reshape((h, w, 4))[:, :, :3].copy()
    bpy.data.images.remove(img)
    return arr


def mirror_tile_resize(patch, out_h, out_w):
    ph, pw = patch.shape[0], patch.shape[1]
    ty = np.abs((np.linspace(0.0, 2.0, out_h, endpoint=False) % 2.0) - 1.0)
    tx = np.abs((np.linspace(0.0, 2.0, out_w, endpoint=False) % 2.0) - 1.0)
    iy = np.clip((ty * (ph - 1)).astype(np.int32), 0, ph - 1)
    ix = np.clip((tx * (pw - 1)).astype(np.int32), 0, pw - 1)
    return patch[iy[:, None], ix[None, :], :]


def height_to_tangent_normal(height, strength=1.0):
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * strength
    nx, ny, nz = -dx, -dy, np.ones_like(height)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    return np.stack([(nx / nlen) * 0.5 + 0.5, (ny / nlen) * 0.5 + 0.5, (nz / nlen) * 0.5 + 0.5], axis=-1).astype(np.float32)


def make_packed_image(name, arr, is_srgb=True):
    h, w = arr.shape[0], arr.shape[1]
    img = bpy.data.images.new(name=name, width=w, height=h, alpha=False, float_buffer=False)
    rgba = np.ones((h, w, 4), dtype=np.float32)
    if arr.ndim == 2:
        rgba[:, :, 0] = arr; rgba[:, :, 1] = arr; rgba[:, :, 2] = arr
    else:
        rgba[:, :, :3] = np.clip(arr, 0.0, 1.0)
    img.colorspace_settings.name = 'sRGB' if is_srgb else 'Non-Color'
    img.pixels.foreach_set(rgba.ravel())
    img.pack()
    return img


def make_materials():
    ref = load_img_rgb(REF_PATH)
    rh, rw = ref.shape[0], ref.shape[1]

    # A. Scalloped overlapping luminous white wing feathers (strictly exclude dark background shadow!)
    w_crop = ref[int(rh * 0.28):int(rh * 0.49), int(rw * 0.29):int(rw * 0.55), :].copy()
    w_lum = w_crop.mean(axis=2)
    w_valid = w_lum > 0.44
    if np.any(w_valid) and not np.all(w_valid):
        w_crop[~w_valid] = w_crop[w_valid].mean(axis=0)
    wing_col = np.clip(mirror_tile_resize(w_crop, 512, 512) * 1.12, 0.0, 1.0)
    wl = (0.299 * wing_col[:, :, 0] + 0.587 * wing_col[:, :, 1] + 0.114 * wing_col[:, :, 2]).astype(np.float32)
    wing_nrm = height_to_tangent_normal(wl, strength=1.10)
    wing_rgh = np.clip(0.68 - wl * 0.16, 0.46, 0.72)

    # B. Silky fine white body / breast / neck down
    b_crop = ref[int(rh * 0.44):int(rh * 0.65), int(rw * 0.675):int(rw * 0.775), :].copy()
    b_lum = b_crop.mean(axis=2)
    b_valid = b_lum > 0.22
    if np.any(b_valid) and not np.all(b_valid):
        b_crop[~b_valid] = b_crop[b_valid].mean(axis=0)
    body_col = np.clip(mirror_tile_resize(b_crop, 512, 512) * 1.06, 0.0, 1.0)
    bl = (0.299 * body_col[:, :, 0] + 0.587 * body_col[:, :, 1] + 0.114 * body_col[:, :, 2]).astype(np.float32)
    body_nrm = height_to_tangent_normal(bl, strength=0.70)
    body_rgh = np.clip(0.66 - bl * 0.14, 0.46, 0.72)

    def pbr_mat(name, alb, rgh, nrm, spec=0.28):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        bsdf = nt.nodes.get("Principled BSDF")
        tc = nt.nodes.new("ShaderNodeTexCoord")
        ta = nt.nodes.new("ShaderNodeTexImage"); ta.image = alb
        tr = nt.nodes.new("ShaderNodeTexImage"); tr.image = rgh
        tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = nrm
        nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 0.68
        nt.links.new(tc.outputs["UV"], ta.inputs["Vector"])
        nt.links.new(ta.outputs["Color"], bsdf.inputs["Base Color"])
        nt.links.new(tc.outputs["UV"], tr.inputs["Vector"])
        nt.links.new(tr.outputs["Color"], bsdf.inputs["Roughness"])
        nt.links.new(tc.outputs["UV"], tn.inputs["Vector"])
        nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
        nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
        if "Specular IOR Level" in bsdf.inputs:
            bsdf.inputs["Specular IOR Level"].default_value = spec
        return m

    def simple_mat(name, rgba, rough, metallic=0.0):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        b = m.node_tree.nodes.get("Principled BSDF")
        b.inputs["Base Color"].default_value = rgba
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metallic
        return m

    return {
        "body": pbr_mat("Swan_Body", make_packed_image("Swan_Body_Alb", body_col, True),
                        make_packed_image("Swan_Body_Rgh", body_rgh, False),
                        make_packed_image("Swan_Body_Nrm", body_nrm, False)),
        "wing": pbr_mat("Swan_Wing", make_packed_image("Swan_Wing_Alb", wing_col, True),
                        make_packed_image("Swan_Wing_Rgh", wing_rgh, False),
                        make_packed_image("Swan_Wing_Nrm", wing_nrm, False), spec=0.32),
        "beak":  simple_mat("Swan_Beak",  (0.90, 0.50, 0.16, 1.0), 0.30),
        "knob":  simple_mat("Swan_Knob",  (0.11, 0.10, 0.10, 1.0), 0.38),
        "eye":   simple_mat("Swan_Eye",   (0.02, 0.02, 0.03, 1.0), 0.04),
        "pearl": simple_mat("Swan_Pearl", (0.98, 0.94, 0.84, 1.0), 0.14, metallic=0.12),
        "gold":  simple_mat("Swan_Gold",  (0.88, 0.72, 0.28, 1.0), 0.24, metallic=0.80),
    }


def add_lofted_tube(bm, stations, segs=16, mat_idx=0, cap_start=True, cap_end=True,
                    weight_fn=None, dl=None, clamp_z=None):
    rings = []
    n = len(stations)
    world_up = Vector((0, 0, 1))
    world_fwd = Vector((0, 1, 0))
    for i, st in enumerate(stations):
        pos = Vector(st[0])
        rx, rz = st[1], st[2]
        if i == 0:
            tan = (Vector(stations[1][0]) - pos).normalized()
        elif i == n - 1:
            tan = (pos - Vector(stations[n - 2][0])).normalized()
        else:
            tan = (Vector(stations[i + 1][0]) - Vector(stations[i - 1][0])).normalized()
        ref = world_up if abs(tan.dot(world_up)) < 0.88 else world_fwd
        right = tan.cross(ref).normalized()
        up = right.cross(tan).normalized()
        if right.x < -0.5:
            right = -right; up = -up
        ring = []
        for j in range(segs):
            a = (j / segs) * math.tau
            vp = pos + right * (math.cos(a) * rx) + up * (math.sin(a) * rz)
            if clamp_z is not None and vp.z < clamp_z:
                vp.z = clamp_z
            v = bm.verts.new(vp)
            if dl is not None and weight_fn is not None:
                for gi, wv in weight_fn(vp, i / max(1, n - 1)).items():
                    if wv > 1e-4:
                        v[dl][gi] = wv
            ring.append(v)
        rings.append(ring)

    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        for j in range(segs):
            jn = (j + 1) % segs
            f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
            f.material_index = mat_idx
            f.smooth = True

    if cap_start:
        c = sum((v.co for v in rings[0]), Vector()) / len(rings[0])
        vc = bm.verts.new(c)
        if dl is not None and weight_fn is not None:
            for gi, wv in weight_fn(c, 0.0).items():
                if wv > 1e-4:
                    vc[dl][gi] = wv
        for j in range(segs):
            jn = (j + 1) % segs
            f = bm.faces.new((rings[0][jn], rings[0][j], vc))
            f.material_index = mat_idx; f.smooth = True

    if cap_end:
        c = sum((v.co for v in rings[-1]), Vector()) / len(rings[-1])
        vc = bm.verts.new(c)
        if dl is not None and weight_fn is not None:
            for gi, wv in weight_fn(c, 1.0).items():
                if wv > 1e-4:
                    vc[dl][gi] = wv
        for j in range(segs):
            jn = (j + 1) % segs
            f = bm.faces.new((rings[-1][j], rings[-1][jn], vc))
            f.material_index = mat_idx; f.smooth = True


def add_uv_sphere(bm, center, radii, segs=10, rings=7, mat_idx=0, dl=None, vg_i=None):
    mat = Matrix.Translation(Vector(center)) @ Matrix.Diagonal((radii[0], radii[1], radii[2], 1.0))
    ret = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0, matrix=mat)
    vs = set(ret["verts"])
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = mat_idx; f.smooth = True
    if dl is not None and vg_i is not None:
        for v in ret["verts"]:
            v[dl][vg_i] = 1.0


def build_swan_mesh(mats):
    mesh = bpy.data.meshes.new("HamsaSwan_Mesh")
    obj = bpy.data.objects.new("HamsaSwan", mesh)
    scene.collection.objects.link(obj)

    mat_order = ["body", "wing", "beak", "knob", "eye", "pearl", "gold"]
    mi = {k: i for i, k in enumerate(mat_order)}
    for k in mat_order:
        obj.data.materials.append(mats[k])

    bone_names = ["Root", "Body", "Tail", "Wing_L", "Wing_R", "Neck_1", "Neck_2", "Neck_3", "Neck_4", "Head"]
    vg = {bn: obj.vertex_groups.new(name=bn).index for bn in bone_names}

    bm = bmesh.new()
    dl = bm.verts.layers.deform.verify()
    uv = bm.loops.layers.uv.verify()

    def nw(wd):
        s = sum(v for v in wd.values() if v > 0)
        return {vg["Body"]: 1.0} if s <= 1e-6 else {k: v / s for k, v in wd.items() if v > 1e-4}

    # Buoyant boat-like swimming torso + upturned tail (resting flush at waterline Z = 0.0!)
    torso = [
        ((-0.00, -0.52, 0.21), 0.032, 0.036),  # upturned tail tip
        (( 0.00, -0.40, 0.14), 0.115, 0.098),  # rear flank
        (( 0.00, -0.22, 0.14), 0.195, 0.152),  # plump buoyant rump
        (( 0.00, -0.02, 0.14), 0.235, 0.168),  # mid boat-hull
        (( 0.00,  0.18, 0.16), 0.215, 0.175),  # full rounded breast
        (( 0.00,  0.34, 0.20), 0.145, 0.140),  # breast neck root
    ]
    def torso_w(_vp, t):
        if t < 0.18:
            a = t / 0.18
            return nw({vg["Tail"]: 1.0 - a, vg["Body"]: a})
        return {vg["Body"]: 1.0}

    add_lofted_tube(bm, torso, segs=22, mat_idx=mi["body"], weight_fn=torso_w, dl=dl, clamp_z=0.0)

    # Graceful silky-smooth S-curved 4-bone neck + swan head (13 smooth stations -> zero kinks!)
    neck_head = [
        ((0.0, 0.24, 0.21), 0.122, 0.122),
        ((0.0, 0.31, 0.29), 0.088, 0.092),
        ((0.0, 0.34, 0.37), 0.068, 0.072),
        ((0.0, 0.32, 0.45), 0.060, 0.064),
        ((0.0, 0.29, 0.54), 0.054, 0.058),
        ((0.0, 0.28, 0.63), 0.051, 0.054),
        ((0.0, 0.30, 0.72), 0.050, 0.054),
        ((0.0, 0.33, 0.79), 0.053, 0.057),
        ((0.0, 0.36, 0.84), 0.058, 0.058),
        ((0.0, 0.40, 0.85), 0.054, 0.054),
        ((0.0, 0.44, 0.835), 0.042, 0.044),
        ((0.0, 0.465, 0.822), 0.028, 0.028),
    ]
    def neck_w(_vp, t):
        if t < 0.18:
            a = t / 0.18
            return nw({vg["Body"]: 1.0 - a, vg["Neck_1"]: a})
        elif t < 0.38:
            a = (t - 0.18) / 0.20
            return nw({vg["Neck_1"]: 1.0 - a, vg["Neck_2"]: a})
        elif t < 0.58:
            a = (t - 0.38) / 0.20
            return nw({vg["Neck_2"]: 1.0 - a, vg["Neck_3"]: a})
        elif t < 0.74:
            a = (t - 0.58) / 0.16
            return nw({vg["Neck_3"]: 1.0 - a, vg["Neck_4"]: a})
        elif t < 0.84:
            a = (t - 0.74) / 0.10
            return nw({vg["Neck_4"]: 1.0 - a, vg["Head"]: a})
        return {vg["Head"]: 1.0}

    add_lofted_tube(bm, neck_head, segs=20, mat_idx=mi["body"], weight_fn=neck_w, dl=dl)

    # Raised sculpted cupped scalloped wings (arched gracefully like hamsa_swan.jpg!)
    for side, bn in ((-1.0, "Wing_L"), (1.0, "Wing_R")):
        ww = lambda _vp, _t, b=vg[bn]: {b: 1.0}
        wing_outer = [
            ((side * 0.16,  0.14, 0.25), 0.048, 0.088),
            ((side * 0.22,  0.00, 0.31), 0.064, 0.142),
            ((side * 0.20, -0.17, 0.36), 0.056, 0.156),  # graceful raised arch peak
            ((side * 0.14, -0.34, 0.30), 0.040, 0.112),
            ((side * 0.07, -0.45, 0.24), 0.018, 0.054),
        ]
        add_lofted_tube(bm, wing_outer, segs=16, mat_idx=mi["wing"], weight_fn=ww, dl=dl)

    # Orange-coral Mute Swan bill + charcoal basal knob & lores + obsidian eyes
    beak = [
        ((0.0, 0.455, 0.822), 0.026, 0.022),
        ((0.0, 0.515, 0.808), 0.020, 0.016),
        ((0.0, 0.562, 0.790), 0.011, 0.008),
    ]
    add_lofted_tube(bm, beak, segs=12, mat_idx=mi["beak"], weight_fn=lambda _v, _t: {vg["Head"]: 1.0}, dl=dl)
    add_uv_sphere(bm, (0.0, 0.452, 0.840), (0.022, 0.026, 0.016), segs=10, rings=6, mat_idx=mi["knob"], dl=dl, vg_i=vg["Head"])
    for side in (-1.0, 1.0):
        add_uv_sphere(bm, (side * 0.036, 0.422, 0.842), (0.012, 0.024, 0.012), segs=8, rings=6, mat_idx=mi["knob"], dl=dl, vg_i=vg["Head"])
        add_uv_sphere(bm, (side * 0.046, 0.398, 0.846), (0.011, 0.011, 0.011), segs=8, rings=6, mat_idx=mi["eye"], dl=dl, vg_i=vg["Head"])

    # Delicate royal pearl necklace seated flush against breast/lower neck (matching hamsa_swan.jpg!)
    n_pearls = 20
    for pi in range(n_pearls):
        ang = (pi / n_pearls) * math.tau
        px = math.sin(ang) * 0.106
        py = 0.265 + math.cos(ang) * 0.098
        pz = 0.258 - math.cos(ang) * 0.030
        m_i = mi["pearl"] if pi % 2 == 0 else mi["gold"]
        r_p = 0.015 if pi % 2 == 0 else 0.010
        add_uv_sphere(bm, (px, py, pz), (r_p, r_p, r_p), segs=7, rings=5, mat_idx=m_i, dl=dl, vg_i=vg["Neck_1"])

    # Analytic UVs
    for f in bm.faces:
        for lp in f.loops:
            co = lp.vert.co
            if f.material_index == mi["wing"]:
                u = max(0.0, min(1.0, (co.y + 0.46) / 0.62))
                v = max(0.0, min(1.0, (co.z - 0.18) / 0.34))
            else:
                u = max(0.0, min(1.0, (co.y + 0.54) / 1.05))
                v = max(0.0, min(1.0, co.z / 0.88))
            lp[uv].uv = (u, v)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.shade_smooth()
    return obj


def build_armature_and_bind(obj):
    arm_data = bpy.data.armatures.new("SwanArmature_Data")
    arm_obj = bpy.data.objects.new("SwanArmature", arm_data)
    scene.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    arm_obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_data.edit_bones

    def ab(name, h, t, p=None, c=False):
        b = eb.new(name)
        b.head = Vector(h); b.tail = Vector(t); b.use_connect = c
        if p:
            b.parent = eb[p]

    ab("Root",   (0,  0.00, 0.00), (0,  0.00, 0.14))
    ab("Body",   (0, -0.18, 0.16), (0,  0.22, 0.20), "Root")
    ab("Tail",   (0, -0.22, 0.16), (0, -0.52, 0.21), "Body")
    ab("Wing_L", (-0.15, 0.10, 0.25), (-0.16, -0.34, 0.30), "Body")
    ab("Wing_R", ( 0.15, 0.10, 0.25), ( 0.16, -0.34, 0.30), "Body")
    ab("Neck_1", (0,  0.26, 0.22), (0,  0.33, 0.37), "Body")
    ab("Neck_2", (0,  0.33, 0.37), (0,  0.29, 0.54), "Neck_1", True)
    ab("Neck_3", (0,  0.29, 0.54), (0,  0.29, 0.70), "Neck_2", True)
    ab("Neck_4", (0,  0.29, 0.70), (0,  0.34, 0.81), "Neck_3", True)
    ab("Head",   (0,  0.34, 0.81), (0,  0.54, 0.80), "Neck_4", True)
    bpy.ops.object.mode_set(mode='OBJECT')

    obj.parent = arm_obj
    mod = obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm_obj
    mod.use_vertex_groups = True
    return arm_obj


def set_bone_world_rot(pb, frame, pitch_deg=0.0, yaw_deg=0.0, roll_deg=0.0):
    r_world = Euler((math.radians(-pitch_deg), math.radians(roll_deg), math.radians(yaw_deg)), 'ZXY').to_matrix()
    m_rest = pb.bone.matrix_local.to_3x3()
    pb.rotation_euler = (m_rest.transposed() @ r_world @ m_rest).to_euler('XYZ')
    pb.keyframe_insert(data_path="rotation_euler", frame=frame)


def set_bone_world_loc(pb, frame, dx=0.0, dy=0.0, dz=0.0):
    m_rest = pb.bone.matrix_local.to_3x3()
    pb.location = m_rest.transposed() @ Vector((dx, dy, dz))
    pb.keyframe_insert(data_path="location", frame=frame)


def make_pose_action(arm_obj, name, frame_end, keyframe_fn):
    act = bpy.data.actions.new(name=name)
    act.use_fake_user = True
    if not arm_obj.animation_data:
        arm_obj.animation_data_create()
    arm_obj.animation_data.action = act
    for pb in arm_obj.pose.bones:
        pb.rotation_mode = 'XYZ'
        pb.rotation_euler = (0.0, 0.0, 0.0)
        pb.location = (0.0, 0.0, 0.0)
    keyframe_fn(arm_obj, frame_end)
    track = arm_obj.animation_data.nla_tracks.new()
    track.name = name
    strip = track.strips.new(name, 1, act)
    strip.frame_start = 1
    strip.frame_end = frame_end
    arm_obj.animation_data.action = None


def author_animations(arm_obj):
    # 1. `swim` (60f / 2.0s) — Buoyant glide across water with subtle side-to-side paddle sway
    def build_swim(ao, fe):
        p = ao.pose.bones
        steps = 12
        for i in range(steps + 1):
            f = 1 + int(round((i / steps) * (fe - 1)))
            ph = (i / steps) * math.tau
            set_bone_world_loc(p["Body"], f, dz=math.sin(ph * 2.0) * 0.015)
            set_bone_world_rot(p["Body"], f, yaw_deg=math.sin(ph) * 3.8, roll_deg=math.cos(ph) * 2.6)
            set_bone_world_rot(p["Neck_1"], f, pitch_deg=math.sin(ph * 2.0) * 3.5)
            set_bone_world_rot(p["Neck_2"], f, pitch_deg=-math.sin(ph * 2.0) * 2.5)
            set_bone_world_rot(p["Head"],   f, yaw_deg=math.sin(ph) * 5.0)
            set_bone_world_rot(p["Wing_L"], f, roll_deg=-math.sin(ph * 2.0) * 2.5)
            set_bone_world_rot(p["Wing_R"], f, roll_deg= math.sin(ph * 2.0) * 2.5)
            set_bone_world_rot(p["Tail"],   f, yaw_deg=-math.sin(ph) * 6.0)

    # 2. `dip_head` (135f / 4.5s) — Dips head/beak underwater (1.8s submerged: f26..80!),
    #    forages gently beneath water surface, lifts cleanly out, and shakes off droplets!
    def build_dip(ao, fe):
        p = ao.pose.bones
        frames = [
            # f,   bd_p, n1_p, n2_p, n3_p, n4_p, hd_p, hd_y, hd_r, wing_r
            (1,     0,    0,    0,    0,    0,    0,    0,    0,   0),
            (16,    3,   26,   20,   14,    6,   -4,    0,    0,   4),
            (26,    6,   48,   34,   20,   10,   -8,    0,    0,   6), # head/beak submerged (-0.12m)!
            (40,    7,   50,   36,   22,   10,  -10,    8,    0,   7), # foraging left
            (56,    6,   49,   35,   21,   10,   -9,  -10,    0,   6), # foraging right
            (72,    7,   50,   36,   22,   10,  -10,    6,    0,   7), # foraging left
            (80,    6,   48,   34,   20,   10,   -8,    0,    0,   6), # end 1.8s underwater
            (102,   2,   18,   14,    8,    4,   -3,    0,    0,   3), # lifting out!
            (112,   0,    0,    0,    0,    0,    0,    0,    0,   0),
            (117,   0,   -2,    0,    0,    0,   -4,    8,   20,   5), # droplet shake!
            (122,   0,   -2,    0,    0,    0,   -4,   -8,  -20,   4),
            (127,   0,    0,    0,    0,    0,   -2,    5,   12,   2),
            (135,   0,    0,    0,    0,    0,    0,    0,    0,   0),
        ]
        for (f, bdp, n1p, n2p, n3p, n4p, hdp, hdy, hdr, wr) in frames:
            set_bone_world_rot(p["Body"],   f, pitch_deg=bdp)
            set_bone_world_rot(p["Neck_1"], f, pitch_deg=n1p)
            set_bone_world_rot(p["Neck_2"], f, pitch_deg=n2p)
            set_bone_world_rot(p["Neck_3"], f, pitch_deg=n3p)
            set_bone_world_rot(p["Neck_4"], f, pitch_deg=n4p)
            set_bone_world_rot(p["Head"],   f, pitch_deg=hdp, yaw_deg=hdy, roll_deg=hdr)
            set_bone_world_rot(p["Wing_L"], f, roll_deg=-wr)
            set_bone_world_rot(p["Wing_R"], f, roll_deg= wr)

    # 3. `idle` (90f / 3.0s) — Calm water float & soft head glance
    def build_idle(ao, fe):
        p = ao.pose.bones
        steps = 9
        for i in range(steps + 1):
            f = 1 + int(round((i / steps) * (fe - 1)))
            ph = (i / steps) * math.tau
            set_bone_world_loc(p["Body"],   f, dz=math.sin(ph * 2.0) * 0.010)
            set_bone_world_rot(p["Neck_2"], f, yaw_deg=math.sin(ph) * 12.0)
            set_bone_world_rot(p["Head"],   f, yaw_deg=math.sin(ph + 0.4) * 18.0, pitch_deg=math.cos(ph) * 3.0)

    make_pose_action(arm_obj, "swim", 60, build_swim)
    make_pose_action(arm_obj, "dip_head", 135, build_dip)
    make_pose_action(arm_obj, "idle", 90, build_idle)


def verify_and_export(obj, arm_obj):
    dg = bpy.context.evaluated_depsgraph_get()
    beak_mi = [i for i, m in enumerate(obj.data.materials) if m and m.name == "Swan_Beak"][0]

    def sample(act_name, fr):
        arm_obj.animation_data.action = bpy.data.actions[act_name]
        scene.frame_set(fr)
        dg.update()
        eo = obj.evaluated_get(dg)
        em = eo.to_mesh()
        all_z = [ (eo.matrix_world @ v.co).z for v in em.vertices ]
        bk_z = []
        for poly in em.polygons:
            if poly.material_index == beak_mi:
                for vi in poly.vertices:
                    bk_z.append((eo.matrix_world @ em.vertices[vi].co).z)
        eo.to_mesh_clear()
        return min(all_z), max(all_z), min(bk_z)

    s_min, s_max, s_bk = sample("swim", 1)
    d_min, _, d_bk = sample("dip_head", 50)
    arm_obj.animation_data.action = None
    scene.frame_set(1)
    dg.update()

    print("=== SWAN EVALUATED POSE CHECK ===")
    print(f"Swim (f1)     : Z={s_min:.3f}..{s_max:.3f} m | beak_min_z={s_bk:.3f} m")
    print(f"Dip head (f50): beak_min_z={d_bk:.3f} m (submerged < 0.0!) | min_z={d_min:.3f} m")

    me = obj.data
    me.calc_loop_triangles()
    unweighted = sum(1 for v in me.vertices if len(v.groups) == 0)

    supported = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
    desired = {
        "filepath": OUT_GLB,
        "export_format": "GLB",
        "export_yup": True,
        "export_apply": False,
        "export_animations": True,
        "export_nla_strips": True,
        "export_def_bones": True,
        "export_texcoords": True,
        "export_normals": True,
        "export_materials": "EXPORT",
        "export_image_format": "AUTO",
        "export_optimize_animation_size": True,
    }
    bpy.ops.export_scene.gltf(**{k: v for k, v in desired.items() if k in supported})
    print(f"Path: {OUT_GLB} | Size: {os.path.getsize(OUT_GLB)/1024:.1f} KB | Tris: {len(me.loop_triangles)} | Unweighted: {unweighted} | Clips: {[a.name for a in bpy.data.actions]}")


def main():
    mats = make_materials()
    obj = build_swan_mesh(mats)
    arm_obj = build_armature_and_bind(obj)
    author_animations(arm_obj)
    verify_and_export(obj, arm_obj)


if __name__ == "__main__":
    main()
