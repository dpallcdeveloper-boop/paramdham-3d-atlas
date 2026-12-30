r"""
Paramdham 3D Atlas — Headless Blender Photo-Skinned Sacred Nandi Bull (.glb) Forge
Built per `glb-3d-asset-forge/SKILL.md` (Track A + Track D Delighted Photo Projection).

Photo texture source (zero background bleed):
  - assets-hq/fauna-flora/nandi_bull.jpg (1024x1024 pure #000000 bg)

Anatomy & Clips:
  - Seated/reclining Indian Zebu temple Nandi grounded flush at Z = 0.0
  - Luminous ivory-white delighted hide + crimson-gold embroidered `jhul` royal blanket
  - Prominent Brahma shoulder hump, curved horns with embossed golden base bands
  - Marigold-orange & white jasmine floral garland + antique bronze temple bells
  - Forehead Shiva `tripundra` (3 white vibhuti stripes + crimson bindi)
  - Clips: `idle_recline` (120f / 4.0s), `look_180` (105f / 3.5s)

Run headless:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python scripts/forge_nandi_glb.py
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
OUT_GLB = os.path.join(MODELS_DIR, "nandi_bull.glb")
REF_PATH = os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "nandi_bull.jpg")
os.makedirs(MODELS_DIR, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
scene.frame_start = 1
scene.frame_end = 120


def load_img_rgb(path):
    img = bpy.data.images.load(path, check_existing=True)
    w, h = img.size[0], img.size[1]
    arr = np.array(img.pixels[:], dtype=np.float32).reshape((h, w, 4))[:, :, :3].copy()
    bpy.data.images.remove(img)
    return arr


def dilate_foreground(arr, fg_mask, iters=24):
    out = arr.copy()
    valid = fg_mask.copy()
    for _ in range(iters):
        if np.all(valid):
            break
        acc = np.zeros_like(out)
        cnt = np.zeros(valid.shape, dtype=np.float32)
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            nv = np.roll(np.roll(valid, dy, axis=0), dx, axis=1)
            nc = np.roll(np.roll(out, dy, axis=0), dx, axis=1)
            acc += nc * nv[:, :, None]
            cnt += nv.astype(np.float32)
        fill = (~valid) & (cnt > 0.0)
        if not np.any(fill):
            break
        out[fill] = acc[fill] / cnt[fill, None]
        valid[fill] = True
    return out


def bilinear_resize(patch, out_h, out_w):
    ph, pw = patch.shape[0], patch.shape[1]
    ys = np.linspace(0.0, ph - 1.0, out_h, dtype=np.float32)
    xs = np.linspace(0.0, pw - 1.0, out_w, dtype=np.float32)
    y0 = np.floor(ys).astype(np.int32)
    x0 = np.floor(xs).astype(np.int32)
    y1 = np.minimum(y0 + 1, ph - 1)
    x1 = np.minimum(x0 + 1, pw - 1)
    wy = (ys - y0)[:, None, None]
    wx = (xs - x0)[None, :, None]
    top = patch[y0[:, None], x0[None, :], :] * (1.0 - wx) + patch[y0[:, None], x1[None, :], :] * wx
    bot = patch[y1[:, None], x0[None, :], :] * (1.0 - wx) + patch[y1[:, None], x1[None, :], :] * wx
    return np.clip(top * (1.0 - wy) + bot * wy, 0.0, 1.0).astype(np.float32)


def height_to_tangent_normal(height, strength=0.85):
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


def make_pbr_mat(name, alb_arr, nrm_strength=0.85, rgh_base=0.68, spec=0.28, metallic=0.0):
    lum = (0.299 * alb_arr[:, :, 0] + 0.587 * alb_arr[:, :, 1] + 0.114 * alb_arr[:, :, 2]).astype(np.float32)
    rgh = np.clip(rgh_base - (lum - 0.5) * 0.14, 0.32, 0.84)
    nrm = height_to_tangent_normal(lum, strength=nrm_strength)
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    ta = nt.nodes.new("ShaderNodeTexImage"); ta.image = make_packed_image(name + "_Alb", alb_arr, True)
    tr = nt.nodes.new("ShaderNodeTexImage"); tr.image = make_packed_image(name + "_Rgh", rgh, False)
    tn = nt.nodes.new("ShaderNodeTexImage"); tn.image = make_packed_image(name + "_Nrm", nrm, False)
    nm = nt.nodes.new("ShaderNodeNormalMap"); nm.inputs["Strength"].default_value = 0.52
    nt.links.new(tc.outputs["UV"], ta.inputs["Vector"])
    nt.links.new(ta.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tc.outputs["UV"], tr.inputs["Vector"])
    nt.links.new(tr.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(tc.outputs["UV"], tn.inputs["Vector"])
    nt.links.new(tn.outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], bsdf.inputs["Normal"])
    bsdf.inputs["Metallic"].default_value = metallic
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = spec
    return m


def make_materials():
    raw = load_img_rgb(REF_PATH)
    rh, rw = raw.shape[0], raw.shape[1]
    fg = raw.max(axis=2) > 0.045
    clean = dilate_foreground(raw, fg, iters=24)

    def crop(x0, x1, y0, y1):
        return clean[int(rh * y0):int(rh * y1), int(rw * x0):int(rw * x1), :].copy()

    # Pure luminous ivory-white Indian Zebu hide (strictly exclude red jhul & marigold garland!)
    h_raw = crop(0.47, 0.57, 0.25, 0.37)
    # Filter out any warm crimson/orange pixels cleanly
    h_valid = (h_raw.mean(axis=2) > 0.35) & (np.abs(h_raw[:, :, 0] - h_raw[:, :, 2]) < 0.16)
    if np.any(h_valid) and not np.all(h_valid):
        h_raw[~h_valid] = h_raw[h_valid].mean(axis=0)
    hide_alb = np.clip(bilinear_resize(h_raw, 512, 512) * 1.12, 0.0, 1.0)
    # Rich crimson velvet & gold embroidered royal saddle blanket
    jhul_alb = np.clip(bilinear_resize(crop(0.22, 0.46, 0.34, 0.52), 512, 512) * 1.16, 0.0, 1.0)

    def simple_mat(name, rgba, rough, metallic=0.0):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        b = m.node_tree.nodes.get("Principled BSDF")
        b.inputs["Base Color"].default_value = rgba
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metallic
        return m

    return {
        "hide":     make_pbr_mat("Nandi_Hide", hide_alb, nrm_strength=0.72, rgh_base=0.66, spec=0.26),
        "jhul":     make_pbr_mat("Nandi_Jhul", jhul_alb, nrm_strength=1.15, rgh_base=0.62, spec=0.34, metallic=0.14),
        "gold":     simple_mat("Nandi_Gold",     (0.89, 0.70, 0.24, 1.0), 0.24, metallic=0.84),
        "horn":     simple_mat("Nandi_Horn",     (0.42, 0.36, 0.28, 1.0), 0.42),
        "bronze":   simple_mat("Nandi_Bronze",   (0.68, 0.48, 0.22, 1.0), 0.28, metallic=0.78),
        "hoof":     simple_mat("Nandi_Hoof",     (0.14, 0.12, 0.10, 1.0), 0.34),
        "nose":     simple_mat("Nandi_Nose",     (0.18, 0.16, 0.16, 1.0), 0.28),
        "eye":      simple_mat("Nandi_Eye",      (0.025, 0.02, 0.02, 1.0), 0.05),
        "inner_ear":simple_mat("Nandi_InnerEar", (0.86, 0.64, 0.56, 1.0), 0.70),
        "marigold": simple_mat("Nandi_Marigold", (0.96, 0.46, 0.06, 1.0), 0.72),
        "jasmine":  simple_mat("Nandi_Jasmine",  (0.97, 0.95, 0.88, 1.0), 0.68),
        "tilak_w":  simple_mat("Nandi_TilakW",   (0.98, 0.98, 0.98, 1.0), 0.82),
        "bindi":    simple_mat("Nandi_Bindi",    (0.76, 0.08, 0.10, 1.0), 0.55),
    }


def add_lofted_tube(bm, uv, stations, segs=16, mat_idx=0, cap_start=True, cap_end=True,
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

    for end_idx, rev in ((0, True), (-1, False)):
        if (end_idx == 0 and not cap_start) or (end_idx == -1 and not cap_end):
            continue
        r = rings[end_idx]
        c = sum((v.co for v in r), Vector()) / len(r)
        vc = bm.verts.new(c)
        if dl is not None and weight_fn is not None:
            tval = 0.0 if end_idx == 0 else 1.0
            for gi, wv in weight_fn(c, tval).items():
                if wv > 1e-4:
                    vc[dl][gi] = wv
        for j in range(segs):
            jn = (j + 1) % segs
            verts = (r[jn], r[j], vc) if rev else (r[j], r[jn], vc)
            f = bm.faces.new(verts)
            f.material_index = mat_idx; f.smooth = True


def add_uv_sphere(bm, uv, center, radii, segs=10, rings=7, mat_idx=0, dl=None, vg_i=None):
    mat = Matrix.Translation(Vector(center)) @ Matrix.Diagonal((radii[0], radii[1], radii[2], 1.0))
    ret = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0, matrix=mat)
    vs = set(ret["verts"])
    for f in bm.faces:
        if all(v in vs for v in f.verts):
            f.material_index = mat_idx; f.smooth = True
            for lp in f.loops:
                lp[uv].uv = (0.5, 0.5)
    if dl is not None and vg_i is not None:
        for v in ret["verts"]:
            v[dl][vg_i] = 1.0


def build_nandi_mesh(mats):
    mesh = bpy.data.meshes.new("NandiBull_Mesh")
    obj = bpy.data.objects.new("NandiBull", mesh)
    scene.collection.objects.link(obj)

    mat_order = ["hide", "jhul", "gold", "horn", "bronze", "hoof", "nose", "eye", "inner_ear", "marigold", "jasmine", "tilak_w", "bindi"]
    mi = {k: i for i, k in enumerate(mat_order)}
    for k in mat_order:
        obj.data.materials.append(mats[k])

    bone_names = ["Root", "Body", "Neck", "Head", "Ear_L", "Ear_R", "Tail"]
    vg = {bn: obj.vertex_groups.new(name=bn).index for bn in bone_names}

    bm = bmesh.new()
    dl = bm.verts.layers.deform.verify()
    uv = bm.loops.layers.uv.verify()

    # Seated plump Zebu bull torso resting flush on ground Z = 0.0!
    torso = [
        ((0.0, -0.78, 0.36), 0.24, 0.24),
        ((0.0, -0.52, 0.35), 0.39, 0.33),
        ((0.0, -0.14, 0.34), 0.43, 0.34),
        ((0.0,  0.22, 0.38), 0.42, 0.36),
        ((0.0,  0.48, 0.46), 0.33, 0.33),
    ]
    add_lofted_tube(bm, uv, torso, segs=22, mat_idx=mi["hide"], weight_fn=lambda _v, _t: {vg["Body"]: 1.0}, dl=dl, clamp_z=0.0)

    # Prominent sacred Zebu Brahma shoulder hump!
    add_uv_sphere(bm, uv, (0.0, 0.33, 0.72), (0.20, 0.22, 0.24), segs=16, rings=10, mat_idx=mi["hide"], dl=dl, vg_i=vg["Body"])

    # Thick regal neck + soft dewlap + sculpted bull head facing +Y
    neck_head = [
        ((0.0, 0.42, 0.50), 0.26, 0.27),
        ((0.0, 0.58, 0.64), 0.21, 0.24),
        ((0.0, 0.70, 0.79), 0.18, 0.20),
        ((0.0, 0.79, 0.87), 0.19, 0.19),  # broad forehead
        ((0.0, 0.94, 0.83), 0.14, 0.15),  # tapered bridge
        ((0.0, 1.08, 0.76), 0.11, 0.11),  # wide bovine muzzle
    ]
    def nh_w(_v, t):
        if t < 0.45:
            return {vg["Neck"]: 1.0}
        elif t < 0.62:
            a = (t - 0.45) / 0.17
            return {vg["Neck"]: 1.0 - a, vg["Head"]: a}
        return {vg["Head"]: 1.0}
    add_lofted_tube(bm, uv, neck_head, segs=18, mat_idx=mi["hide"], weight_fn=nh_w, dl=dl)

    # Soft bovine nose pad & dark eyes
    add_uv_sphere(bm, uv, (0.0, 1.11, 0.75), (0.102, 0.055, 0.072), segs=12, rings=8, mat_idx=mi["nose"], dl=dl, vg_i=vg["Head"])
    for side in (-1.0, 1.0):
        add_uv_sphere(bm, uv, (side * 0.155, 0.84, 0.88), (0.032, 0.035, 0.030), segs=9, rings=6, mat_idx=mi["eye"], dl=dl, vg_i=vg["Head"])

    # Forehead Shiva `tripundra` (3 crisp white horizontal lines + crimson bindi pushed cleanly outside brow!)
    for zi, tz in enumerate((0.990, 0.962, 0.934)):
        add_uv_sphere(bm, uv, (0.0, 0.932 + zi * 0.015, tz), (0.095, 0.022, 0.010), segs=8, rings=4, mat_idx=mi["tilak_w"], dl=dl, vg_i=vg["Head"])
    add_uv_sphere(bm, uv, (0.0, 0.955, 0.962), (0.026, 0.022, 0.026), segs=8, rings=6, mat_idx=mi["bindi"], dl=dl, vg_i=vg["Head"])

    # Folded seated front legs & tucked hind haunches flush on Z = 0.0!
    for side in (-1.0, 1.0):
        # Folded foreleg tucked gracefully under chest
        add_lofted_tube(bm, uv, [
            ((side * 0.30, 0.36, 0.24), 0.145, 0.135),
            ((side * 0.33, 0.62, 0.12), 0.105, 0.098),
            ((side * 0.24, 0.78, 0.085), 0.082, 0.078),
        ], segs=12, mat_idx=mi["hide"], weight_fn=lambda _v, _t: {vg["Body"]: 1.0}, dl=dl, clamp_z=0.0)
        add_uv_sphere(bm, uv, (side * 0.18, 0.81, 0.068), (0.065, 0.075, 0.065), segs=9, rings=6, mat_idx=mi["hoof"], dl=dl, vg_i=vg["Body"])

        # Tucked hind thigh & folded hoof
        add_lofted_tube(bm, uv, [
            ((side * 0.34, -0.52, 0.24), 0.175, 0.165),
            ((side * 0.40, -0.22, 0.11), 0.115, 0.100),
            ((side * 0.30, -0.02, 0.08), 0.082, 0.076),
        ], segs=12, mat_idx=mi["hide"], weight_fn=lambda _v, _t: {vg["Body"]: 1.0}, dl=dl, clamp_z=0.0)
        add_uv_sphere(bm, uv, (side * 0.27, 0.03, 0.062), (0.062, 0.072, 0.058), segs=9, rings=6, mat_idx=mi["hoof"], dl=dl, vg_i=vg["Body"])

    # Horizontal alert Zebu ears (`Ear_L`, `Ear_R`)
    for side, bn in ((-1.0, "Ear_L"), (1.0, "Ear_R")):
        eg = vg[bn]
        add_lofted_tube(bm, uv, [
            ((side * 0.17, 0.74, 0.92), 0.045, 0.036),
            ((side * 0.29, 0.72, 0.90), 0.058, 0.026),
            ((side * 0.39, 0.70, 0.87), 0.030, 0.015),
        ], segs=10, mat_idx=mi["hide"], weight_fn=lambda _v, _t, b=eg: {b: 1.0}, dl=dl)
        add_uv_sphere(bm, uv, (side * 0.28, 0.748, 0.892), (0.068, 0.018, 0.022), segs=8, rings=5, mat_idx=mi["inner_ear"], dl=dl, vg_i=eg)

    # Curved Lyre Horns with embossed golden base bands!
    for side in (-1.0, 1.0):
        # Golden decorative base sheath
        add_lofted_tube(bm, uv, [
            ((side * 0.13, 0.73, 1.00), 0.052, 0.052),
            ((side * 0.20, 0.72, 1.13), 0.045, 0.045),
            ((side * 0.23, 0.74, 1.24), 0.037, 0.037),
        ], segs=12, mat_idx=mi["gold"], weight_fn=lambda _v, _t: {vg["Head"]: 1.0}, dl=dl)
        # Smooth curved horn tip
        add_lofted_tube(bm, uv, [
            ((side * 0.23, 0.74, 1.23), 0.036, 0.036),
            ((side * 0.21, 0.76, 1.35), 0.024, 0.024),
            ((side * 0.17, 0.78, 1.44), 0.009, 0.009),
        ], segs=10, mat_idx=mi["horn"], weight_fn=lambda _v, _t: {vg["Head"]: 1.0}, dl=dl)

    # Crimson Velvet & Gold Embroidered `jhul` Royal Saddle Blanket draped cleanly OUTSIDE torso!
    u_s, v_s = 14, 12
    grid = []
    for iv in range(v_s + 1):
        vf = iv / v_s
        y = -0.58 + vf * 0.72
        row = []
        for iu in range(u_s + 1):
            uf = iu / u_s
            ang = math.radians(-88.0 + uf * 176.0)
            x = math.sin(ang) * 0.455
            z = 0.355 + math.cos(ang) * 0.370
            v = bm.verts.new((x, y, z))
            v[dl][vg["Body"]] = 1.0
            row.append((v, (uf, vf)))
        grid.append(row)
    for iv in range(v_s):
        for iu in range(u_s):
            v00, uv00 = grid[iv][iu]
            v10, uv10 = grid[iv][iu + 1]
            v11, uv11 = grid[iv + 1][iu + 1]
            v01, uv01 = grid[iv + 1][iu]
            f = bm.faces.new((v00, v10, v11, v01))
            is_border = (iv == 0 or iv == v_s - 1 or iu == 0 or iu == u_s - 1)
            f.material_index = mi["gold"] if is_border else mi["jhul"]
            f.smooth = True
            for lp, uvc in zip(f.loops, (uv00, uv10, uv11, uv01)):
                lp[uv].uv = uvc

    # Festive Marigold-Orange & White Jasmine Collar Garland + Antique Bronze Temple Bells!
    n_fl = 20
    for fi in range(n_fl):
        ang = (fi / n_fl) * math.tau
        fx = math.sin(ang) * 0.255
        fy = 0.56 + math.cos(ang) * 0.145
        fz = 0.56 - math.cos(ang) * 0.22
        m_i = mi["marigold"] if fi % 3 != 0 else mi["jasmine"]
        r_f = 0.044 if fi % 3 != 0 else 0.036
        add_uv_sphere(bm, uv, (fx, fy, fz), (r_f, r_f, r_f), segs=8, rings=6, mat_idx=m_i, dl=dl, vg_i=vg["Neck"])
        if fi in (1, 3, 17, 19, 0):
            add_uv_sphere(bm, uv, (fx * 1.06, fy + 0.03, fz - 0.065), (0.028, 0.028, 0.034), segs=8, rings=6, mat_idx=mi["bronze"], dl=dl, vg_i=vg["Neck"])

    # Resting curved tail
    add_lofted_tube(bm, uv, [
        ((0.0, -0.78, 0.36), 0.048, 0.048),
        ((-0.14, -0.84, 0.18), 0.036, 0.036),
        ((-0.24, -0.76, 0.05), 0.030, 0.028),
        ((-0.30, -0.64, 0.04), 0.042, 0.034),
    ], segs=10, mat_idx=mi["hide"], weight_fn=lambda _v, _t: {vg["Tail"]: 1.0}, dl=dl, clamp_z=0.0)

    min_z = min(v.co.z for v in bm.verts)
    for v in bm.verts:
        v.co.z -= min_z
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    # Tri-planar UVs for hide (skip jhul & gold border!)
    for f in bm.faces:
        if f.material_index in (mi["jhul"], mi["gold"]):
            continue
        fn = f.normal
        ax, ay, az = abs(fn.x), abs(fn.y), abs(fn.z)
        for lp in f.loops:
            co = lp.vert.co
            if ax >= ay and ax >= az:
                lp[uv].uv = ((co.y * 0.85) % 1.0, (co.z * 0.85) % 1.0)
            elif ay >= ax and ay >= az:
                lp[uv].uv = ((co.x * 0.85) % 1.0, (co.z * 0.85) % 1.0)
            else:
                lp[uv].uv = ((co.x * 0.85) % 1.0, (co.y * 0.85) % 1.0)

    bm.to_mesh(mesh)
    bm.free()
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.shade_smooth()
    return obj


def build_armature_and_bind(obj):
    arm_data = bpy.data.armatures.new("NandiArmature_Data")
    arm_obj = bpy.data.objects.new("NandiArmature", arm_data)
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

    ab("Root", (0, 0, 0.0), (0, 0, 0.18))
    ab("Body", (0, -0.45, 0.36), (0, 0.38, 0.42), "Root")
    ab("Neck", (0, 0.42, 0.50), (0, 0.72, 0.79), "Body")
    ab("Head", (0, 0.72, 0.79), (0, 1.08, 0.76), "Neck", True)
    ab("Ear_L", (-0.17, 0.74, 0.92), (-0.38, 0.70, 0.87), "Head")
    ab("Ear_R", ( 0.17, 0.74, 0.92), ( 0.38, 0.70, 0.87), "Head")
    ab("Tail", (0, -0.78, 0.36), (-0.28, -0.68, 0.05), "Body")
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
    def build_idle(ao, fe):
        p = ao.pose.bones
        steps = 12
        for i in range(steps + 1):
            f = 1 + int(round((i / steps) * (fe - 1)))
            ph = (i / steps) * math.tau
            set_bone_world_rot(p["Neck"],  f, pitch_deg=math.sin(ph * 2.0) * 1.8, yaw_deg=math.sin(ph) * 5.0)
            set_bone_world_rot(p["Head"],  f, pitch_deg=math.cos(ph * 2.0) * 2.4, yaw_deg=math.sin(ph + 0.5) * 11.0)
            set_bone_world_rot(p["Ear_L"], f, yaw_deg=math.sin(ph * 3.0) * 9.0)
            set_bone_world_rot(p["Ear_R"], f, yaw_deg=math.cos(ph * 3.0 + 0.8) * 9.0)
            set_bone_world_rot(p["Tail"],  f, yaw_deg=math.sin(ph * 2.0) * 8.0)

    def build_look(ao, fe):
        p = ao.pose.bones
        for (f, ny, hy, hp, el, er) in (
            (1,    0,   0,  0,   0,   0),
            (32,  14,  24, -3, -12,  10),
            (52,  12,  20, -2,   8,  -8),
            (78, -14, -24, -3,  10, -12),
            (105,  0,   0,  0,   0,   0),
        ):
            set_bone_world_rot(p["Neck"],  f, yaw_deg=ny)
            set_bone_world_rot(p["Head"],  f, yaw_deg=hy, pitch_deg=hp)
            set_bone_world_rot(p["Ear_L"], f, yaw_deg=el)
            set_bone_world_rot(p["Ear_R"], f, yaw_deg=er)

    make_pose_action(arm_obj, "idle_recline", 120, build_idle)
    make_pose_action(arm_obj, "look_180", 105, build_look)


def main():
    mats = make_materials()
    obj = build_nandi_mesh(mats)
    arm_obj = build_armature_and_bind(obj)
    author_animations(arm_obj)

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
    print(f"=== NANDI BULL GLB COMPLETE ===")
    print(f"Path: {OUT_GLB} | Size: {os.path.getsize(OUT_GLB)/1024:.1f} KB | Tris: {len(me.loop_triangles)} | Unweighted: {unweighted} | Clips: {[a.name for a in bpy.data.actions]}")


if __name__ == "__main__":
    main()
