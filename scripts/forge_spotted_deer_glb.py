r"""
Paramdham 3D Atlas — Headless Blender Chital Spotted Deer (.glb) Forge
Built per `glb-3d-asset-forge/SKILL.md` (10-15 ft viewing-distance standard).

Coordinate convention in Blender:
  - Z-up, +Y forward, meters
  - Hooves flush at Z = 0.0
  - Exported with `export_yup=True` -> Three.js Y-up (glTF maps Blender +Y -> -Z; sandbox wraps forward to +Z)

Outputs:
  - models/spotted_deer.glb (rigged & animated with 4 NLA looping clips:
    `graze_cycle`, `look_180`, `walk`, `idle` matching assets-hq/fauna-flora/Gemini_Generated_Gif.gif)

Run headless:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python scripts/forge_spotted_deer_glb.py
"""

import math
import os
import sys

import bpy
import bmesh
import numpy as np
from mathutils import Vector, Matrix, Euler


# ---------------------------------------------------------------------------
# 1. Clean Scene & Output Path Setup
# ---------------------------------------------------------------------------
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO_ROOT = os.path.dirname(SCRIPT_DIR)
MODELS_DIR = os.path.join(REPO_ROOT, "models")
OUT_GLB = os.path.join(MODELS_DIR, "spotted_deer.glb")
os.makedirs(MODELS_DIR, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 30
scene.frame_start = 1
scene.frame_end = 120


# ---------------------------------------------------------------------------
# 2. Self-Contained Procedural Chital PBR Texture Synthesis (numpy -> packed)
#    (Distilled from cunicode/texture-matters & aaf6aa/PBRnxt principles)
# ---------------------------------------------------------------------------
def build_chital_pbr_textures(size=1024):
    """
    Analytic UV convention for the deer coat:
      U = longitudinal coordinate mapped from rump/tail (-0.75m -> 0.0) to nose (+1.10m -> 1.0)
      V = vertical coordinate mapped from hooves (0.0m -> 0.0) to ear/crown top (1.30m -> 1.0)
    Because side-projection maps BOTH left and right flanks cleanly onto the exact
    same golden-fawn spotted profile, spots, belly fade, dark dorsal stripe, and
    muzzle mask line up organically with ZERO seam artifacts at 10-15 ft!
    """
    u = np.linspace(0.0, 1.0, size, dtype=np.float32)[None, :]   # shape (1, W)
    v = np.linspace(0.0, 1.0, size, dtype=np.float32)[:, None]   # shape (H, 1)

    # Soft organic velvet fur micro-variation (ZERO sine-wave zebra/checkerboard moiré!)
    rng_tex = np.random.default_rng(7)
    fine_coat = rng_tex.normal(0.0, 1.0, (size, size)).astype(np.float32)
    # Smooth 3x3 box pass twice for soft velvety coat texture without harsh pixel sparkle
    for _ in range(2):
        fine_coat = (
            fine_coat
            + np.roll(fine_coat, 1, axis=0) + np.roll(fine_coat, -1, axis=0)
            + np.roll(fine_coat, 1, axis=1) + np.roll(fine_coat, -1, axis=1)
        ) / 5.0
    low_mottle = (np.sin(u * 14.0 + v * 9.0) * 0.5 + np.cos(u * 7.0 - v * 11.0) * 0.5).astype(np.float32)
    fur_noise = np.clip(fine_coat * 0.45 + low_mottle * 0.35, -1.0, 1.0)

    # Base coat colors (linear-friendly values in sRGB 0..1)
    fawn = np.array([0.74, 0.44, 0.21], dtype=np.float32)         # warm golden-fawn
    chestnut = np.array([0.48, 0.25, 0.11], dtype=np.float32)     # richer back/neck shade
    dark_spine = np.array([0.24, 0.13, 0.06], dtype=np.float32)   # dorsal spine ridge
    cream = np.array([0.92, 0.85, 0.72], dtype=np.float32)        # belly / throat / lower legs
    leg_tan = np.array([0.62, 0.42, 0.25], dtype=np.float32)      # slender lower legs
    muzzle_dark = np.array([0.16, 0.11, 0.08], dtype=np.float32)  # dark nose bridge / chin

    # Vertical gradient: fawn mid-body -> deeper chestnut upper back -> cream belly
    back_t = np.clip((v - 0.50) / 0.24, 0.0, 1.0)
    belly_t = np.clip((0.52 - v) / 0.16, 0.0, 1.0)
    col = fawn[None, None, :] * (1.0 - back_t[:, :, None]) + chestnut[None, None, :] * back_t[:, :, None]

    # Soft cream belly underside & inner throat (restricted to torso + upper chest zone)
    torso_mask = np.clip(1.0 - np.abs(u - 0.42) / 0.34, 0.0, 1.0)
    throat_mask = np.clip(1.0 - np.abs(u - 0.68) / 0.12, 0.0, 1.0) * np.clip((v - 0.48) / 0.18, 0.0, 1.0) * np.clip((0.86 - v) / 0.18, 0.0, 1.0)
    belly_blend = np.clip(belly_t * torso_mask * 1.15 + throat_mask * 0.65, 0.0, 1.0)
    col = col * (1.0 - belly_blend[:, :, None]) + cream[None, None, :] * belly_blend[:, :, None]

    # Lower legs fade to pale fawn-tan (below V ~ 0.44)
    leg_mask = np.clip((0.46 - v) / 0.14, 0.0, 1.0)
    col = col * (1.0 - leg_mask[:, :, None]) + leg_tan[None, None, :] * leg_mask[:, :, None]
    # Cream fetlock highlight just above hooves
    fetlock = np.exp(-((v - 0.08) / 0.05) ** 2) * 0.45
    col = col * (1.0 - fetlock[:, :, None]) + cream[None, None, :] * fetlock[:, :, None]

    # Subtle dark chestnut dorsal stripe along torso top (U 0.12..0.60, V near 0.72..0.77)
    spine_u = np.clip(1.0 - np.abs(u - 0.36) / 0.28, 0.0, 1.0)
    spine_v = np.exp(-((v - 0.73) / 0.036) ** 2)
    spine_m = np.clip(spine_u * spine_v * 0.75, 0.0, 0.75)
    col = col * (1.0 - spine_m[:, :, None]) + dark_spine[None, None, :] * spine_m[:, :, None]

    # Head/muzzle subtle dark bridge & warm face shading (U > 0.78)
    muzzle_m = np.clip((u - 0.88) / 0.09, 0.0, 1.0) * np.clip((v - 0.66) / 0.14, 0.0, 1.0)
    col = col * (1.0 - muzzle_m[:, :, None] * 0.58) + muzzle_dark[None, None, :] * (muzzle_m[:, :, None] * 0.58)

    # Authentic Chital White Spot Rows (matching Gemini_Generated_Gif.gif!)
    rng = np.random.default_rng(42)
    spot_mask = np.zeros((size, size), dtype=np.float32)

    # Organized flowing rows across flank, haunch, and shoulder
    row_specs = [
        (0.685, 0.14, 0.58, 12, 0.0115),
        (0.640, 0.11, 0.62, 13, 0.0135),
        (0.592, 0.10, 0.64, 14, 0.0145),
        (0.545, 0.12, 0.60, 13, 0.0130),
        (0.502, 0.16, 0.54, 10, 0.0110),
    ]
    spot_color = np.array([0.97, 0.94, 0.86], dtype=np.float32)

    for v_center, u_min, u_max, count, rad in row_specs:
        us = np.linspace(u_min, u_max, count)
        for idx, uc in enumerate(us):
            uc_j = float(uc + rng.uniform(-0.011, 0.011))
            vc_j = float(v_center + rng.uniform(-0.011, 0.011))
            rx = float(rad * rng.uniform(0.95, 1.38))
            ry = float(rad * rng.uniform(0.68, 0.98))
            # Tight bounding slice for speed
            x0 = max(0, int((uc_j - rx * 2.2) * size))
            x1 = min(size, int((uc_j + rx * 2.2) * size) + 1)
            y0 = max(0, int((vc_j - ry * 2.2) * size))
            y1 = min(size, int((vc_j + ry * 2.2) * size) + 1)
            du = (u[0, x0:x1] - uc_j) / rx
            dv = (v[y0:y1, 0] - vc_j) / ry
            d2 = du[None, :] ** 2 + dv[:, None] ** 2
            s_val = np.clip(1.0 - np.maximum(0.0, d2 - 0.35) / 0.85, 0.0, 1.0)
            spot_mask[y0:y1, x0:x1] = np.maximum(spot_mask[y0:y1, x0:x1], s_val)

    # Extra scatter of crisp smaller spots across neck shoulder transition (U 0.58..0.72, V 0.56..0.78)
    for _ in range(22):
        uc_j = float(rng.uniform(0.57, 0.72))
        vc_j = float(rng.uniform(0.55, 0.74))
        rx = float(rng.uniform(0.008, 0.013))
        ry = float(rng.uniform(0.007, 0.011))
        x0 = max(0, int((uc_j - rx * 2.2) * size))
        x1 = min(size, int((uc_j + rx * 2.2) * size) + 1)
        y0 = max(0, int((vc_j - ry * 2.2) * size))
        y1 = min(size, int((vc_j + ry * 2.2) * size) + 1)
        du = (u[0, x0:x1] - uc_j) / rx
        dv = (v[y0:y1, 0] - vc_j) / ry
        d2 = du[None, :] ** 2 + dv[:, None] ** 2
        s_val = np.clip(1.0 - np.maximum(0.0, d2 - 0.32) / 0.88, 0.0, 1.0)
        spot_mask[y0:y1, x0:x1] = np.maximum(spot_mask[y0:y1, x0:x1], s_val * 0.92)

    col = col * (1.0 - spot_mask[:, :, None]) + spot_color[None, None, :] * spot_mask[:, :, None]

    # Blend REAL photographic Chital fur & spotted coat from assets-hq/fauna-flora/spotted_deer.jpg!
    photo_path = os.path.join(REPO_ROOT, "assets-hq", "fauna-flora", "spotted_deer.jpg")
    photo_fur_detail = None
    if os.path.exists(photo_path):
        src_img = bpy.data.images.load(photo_path, check_existing=True)
        sw, sh = src_img.size[0], src_img.size[1]
        arr = np.array(src_img.pixels[:], dtype=np.float32).reshape((sh, sw, 4))[:, :, :3]
        # Crop strictly inside the sunlit spotted Chital flank (Blender bottom-up rows: y_bl 0.39..0.56, x 0.24..0.52)
        y0, y1 = int(sh * 0.39), int(sh * 0.56)
        x0, x1 = int(sw * 0.24), int(sw * 0.52)
        flank = arr[y0:y1, x0:x1, :].copy()
        # Dilate any stray dark background pixels outward so zero black ever bleeds onto the deer
        lum_f = flank.mean(axis=2)
        valid = lum_f > 0.09
        if not np.all(valid) and np.any(valid):
            mean_rgb = flank[valid].mean(axis=0)
            flank[~valid] = mean_rgb
        # Seamless mirror-tile the flank patch into (size, size) using fast nearest/bilinear numpy index map
        fh, fw = flank.shape[0], flank.shape[1]
        tile_y = np.abs(((np.linspace(0, 2.0, size, endpoint=False) + 0.0) % 2.0) - 1.0)
        tile_x = np.abs(((np.linspace(0, 2.0, size, endpoint=False) + 0.0) % 2.0) - 1.0)
        iy = np.clip((tile_y * (fh - 1)).astype(np.int32), 0, fh - 1)
        ix = np.clip((tile_x * (fw - 1)).astype(np.int32), 0, fw - 1)
        flank_tile = flank[iy[:, None], ix[None, :], :]

        # Extract unspotted golden-fawn fur grain from neck/shoulder (y_bl 0.45..0.56, x 0.56..0.64)
        ny0, ny1 = int(sh * 0.45), int(sh * 0.56)
        nx0, nx1 = int(sw * 0.56), int(sw * 0.64)
        smooth_fur = arr[ny0:ny1, nx0:nx1, :].copy()
        sf_lum = smooth_fur.mean(axis=2)
        sf_valid = sf_lum > 0.12
        if np.any(sf_valid):
            if not np.all(sf_valid):
                smooth_fur[~sf_valid] = smooth_fur[sf_valid].mean(axis=0)
            sfh, sfw = smooth_fur.shape[0], smooth_fur.shape[1]
            siy = np.clip((tile_y * (sfh - 1)).astype(np.int32), 0, sfh - 1)
            six = np.clip((tile_x * (sfw - 1)).astype(np.int32), 0, sfw - 1)
            fur_tile = smooth_fur[siy[:, None], six[None, :], :]
        else:
            fur_tile = col.copy()

        # Blend real photographic spotted flank over upper torso/haunches/shoulders (U 0.05..0.64, V 0.46..0.77)
        flank_u = np.clip(1.0 - np.abs(u - 0.34) / 0.31, 0.0, 1.0)
        flank_v = np.clip((v - 0.45) / 0.09, 0.0, 1.0) * np.clip((0.79 - v) / 0.07, 0.0, 1.0)
        flank_mask = np.clip(flank_u * flank_v * 1.15, 0.0, 1.0)

        # Warm the photographic fur slightly to match sunlit sRGB balance & blend onto coat
        photo_warm = np.clip(flank_tile * 1.08, 0.0, 1.0)
        fur_warm = np.clip(fur_tile * 1.06, 0.0, 1.0)
        # Keep cream belly & dark hooves/muzzle clean while injecting authentic fur texture everywhere else
        fur_body_mask = np.clip(1.0 - belly_blend * 0.68 - muzzle_m * 0.5, 0.25, 0.72)
        col = col * (1.0 - fur_body_mask[:, :, None] * 0.48) + fur_warm * (fur_body_mask[:, :, None] * 0.48)
        col = col * (1.0 - flank_mask[:, :, None] * 0.85) + photo_warm * (flank_mask[:, :, None] * 0.85)

        # Derive fine photographic fur relief height from luminance for real tangent-space normal map!
        photo_fur_detail = (0.299 * col[:, :, 0] + 0.587 * col[:, :, 1] + 0.114 * col[:, :, 2]).astype(np.float32)
        bpy.data.images.remove(src_img)

    # Subtle velvety fur variation so the golden-fawn coat reads smooth & lifelike at 10-15 ft
    col = np.clip(col + fur_noise[:, :, None] * 0.015, 0.0, 1.0)

    # Roughness map (smooth matte-satin coat 0.62..0.82, slightly smoother across spots)
    rough = np.clip(0.74 + fur_noise * 0.04 - spot_mask * 0.05, 0.60, 0.84)

    # Real Tangent-Space Normal Map derived from photographic fur luminance + smooth coat variation!
    # Neutral flat = (0.5, 0.5, 1.0) lavender-blue — 100% compatible with Khronos glTF-Blender-IO normalTexture!
    if photo_fur_detail is not None:
        height = np.clip(photo_fur_detail * 0.55 + 0.22 + fur_noise * 0.04, 0.0, 1.0).astype(np.float32)
    else:
        height = np.clip(0.5 + fur_noise * 0.08 + spot_mask * 0.03, 0.0, 1.0).astype(np.float32)
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 1.15
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 1.15
    nx = -dx
    ny = -dy
    nz = np.ones_like(height)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    normal_rgb = np.stack([(nx / nlen) * 0.5 + 0.5, (ny / nlen) * 0.5 + 0.5, (nz / nlen) * 0.5 + 0.5], axis=-1).astype(np.float32)

    def make_packed_image(name, rgb_or_gray, is_srgb):
        img = bpy.data.images.new(name=name, width=size, height=size, alpha=False, float_buffer=False)
        rgba = np.ones((size, size, 4), dtype=np.float32)
        if rgb_or_gray.ndim == 2:
            rgba[:, :, 0] = rgb_or_gray
            rgba[:, :, 1] = rgb_or_gray
            rgba[:, :, 2] = rgb_or_gray
        else:
            rgba[:, :, :3] = rgb_or_gray
        img.colorspace_settings.name = 'sRGB' if is_srgb else 'Non-Color'
        img.pixels.foreach_set(rgba.ravel())
        img.pack()
        return img

    albedo_img = make_packed_image("Chital_Albedo", col, is_srgb=True)
    rough_img = make_packed_image("Chital_Roughness", rough, is_srgb=False)
    normal_img = make_packed_image("Chital_Normal", normal_rgb, is_srgb=False)
    return albedo_img, rough_img, normal_img


def make_materials():
    albedo_img, rough_img, normal_img = build_chital_pbr_textures(1024)

    # Main Chital coat PBR material (direct glTF-native Tangent Normal Map!)
    coat_mat = bpy.data.materials.new("Chital_Coat")
    if not coat_mat.use_nodes:
        coat_mat.use_nodes = True
    nt = coat_mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex_coord = nt.nodes.new("ShaderNodeTexCoord")

    tex_alb = nt.nodes.new("ShaderNodeTexImage")
    tex_alb.image = albedo_img
    nt.links.new(tex_coord.outputs["UV"], tex_alb.inputs["Vector"])
    nt.links.new(tex_alb.outputs["Color"], bsdf.inputs["Base Color"])

    tex_rgh = nt.nodes.new("ShaderNodeTexImage")
    tex_rgh.image = rough_img
    nt.links.new(tex_coord.outputs["UV"], tex_rgh.inputs["Vector"])
    nt.links.new(tex_rgh.outputs["Color"], bsdf.inputs["Roughness"])

    tex_nrm = nt.nodes.new("ShaderNodeTexImage")
    tex_nrm.image = normal_img
    nrm_node = nt.nodes.new("ShaderNodeNormalMap")
    nrm_node.inputs["Strength"].default_value = 0.65
    nt.links.new(tex_coord.outputs["UV"], tex_nrm.inputs["Vector"])
    nt.links.new(tex_nrm.outputs["Color"], nrm_node.inputs["Color"])
    nt.links.new(nrm_node.outputs["Normal"], bsdf.inputs["Normal"])

    bsdf.inputs["Metallic"].default_value = 0.0
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.28

    def simple_mat(name, rgba, roughness, metallic=0.0):
        m = bpy.data.materials.new(name)
        if not m.use_nodes:
            m.use_nodes = True
        b = m.node_tree.nodes.get("Principled BSDF")
        b.inputs["Base Color"].default_value = rgba
        b.inputs["Roughness"].default_value = roughness
        b.inputs["Metallic"].default_value = metallic
        return m

    antler_mat = simple_mat("Chital_Antler", (0.58, 0.49, 0.36, 1.0), 0.72)
    hoof_mat = simple_mat("Chital_Hoof", (0.11, 0.09, 0.08, 1.0), 0.30)
    nose_mat = simple_mat("Chital_Nose", (0.09, 0.07, 0.06, 1.0), 0.22)
    eye_mat = simple_mat("Chital_Eye", (0.03, 0.02, 0.02, 1.0), 0.05)
    inner_ear_mat = simple_mat("Chital_InnerEar", (0.86, 0.72, 0.62, 1.0), 0.68)
    tail_white_mat = simple_mat("Chital_TailWhite", (0.95, 0.92, 0.85, 1.0), 0.76)

    return {
        "coat": coat_mat,
        "antler": antler_mat,
        "hoof": hoof_mat,
        "nose": nose_mat,
        "eye": eye_mat,
        "inner_ear": inner_ear_mat,
        "tail_white": tail_white_mat,
    }


# ---------------------------------------------------------------------------
# 3. Clean Organic BMesh Lofting Helpers (NO boxy/cylindrical primitive look)
# ---------------------------------------------------------------------------
def add_lofted_tube(bm, stations, segs=12, mat_idx=0, cap_start=True, cap_end=True,
                    weight_fn=None, deform_layer=None, uv_layer=None):
    """
    Lofts a smooth elliptical cross-section sequence into `bm`.
    Each station = (center_vec3, rx, rz_or_ry, rot_euler_or_None)
    Uses parallel-transport-like local axes derived from tangent direction for
    seamless organic flow across torso, neck, head, legs, tail, and antlers!
    """
    rings = []
    n = len(stations)
    world_up = Vector((0.0, 0.0, 1.0))
    world_fwd = Vector((0.0, 1.0, 0.0))

    for i, st in enumerate(stations):
        pos = Vector(st[0])
        rx, rz = st[1], st[2]
        if i == 0:
            tan = (Vector(stations[1][0]) - pos).normalized()
        elif i == n - 1:
            tan = (pos - Vector(stations[n - 2][0])).normalized()
        else:
            tan = (Vector(stations[i + 1][0]) - Vector(stations[i - 1][0])).normalized()

        if tan.length < 1e-6:
            tan = Vector((0.0, 1.0, 0.0))

        # Choose perpendicular right/up frame consistently without twisting
        ref = world_up if abs(tan.dot(world_up)) < 0.90 else world_fwd
        right = tan.cross(ref).normalized()
        up = right.cross(tan).normalized()
        # Keep right axis aligned positively with world +X when possible
        if right.x < -0.5:
            right = -right
            up = -up

        # Optional local twist/roll override or flatten
        ring_verts = []
        for j in range(segs):
            ang = (j / segs) * math.tau
            ca, sa = math.cos(ang), math.sin(ang)
            v_pos = pos + right * (ca * rx) + up * (sa * rz)
            v = bm.verts.new(v_pos)
            if deform_layer is not None and weight_fn is not None:
                ws = weight_fn(v_pos, i / max(1, n - 1))
                for g_idx, w in ws.items():
                    if w > 1e-4:
                        v[deform_layer][g_idx] = w
            ring_verts.append(v)
        rings.append(ring_verts)

    for i in range(n - 1):
        r0, r1 = rings[i], rings[i + 1]
        for j in range(segs):
            jn = (j + 1) % segs
            f = bm.faces.new((r0[j], r0[jn], r1[jn], r1[j]))
            f.material_index = mat_idx
            f.smooth = True

    if cap_start:
        c_pos = Vector(stations[0][0]) - (Vector(stations[1][0]) - Vector(stations[0][0])).normalized() * (stations[0][1] * 0.25)
        vc = bm.verts.new(c_pos)
        if deform_layer is not None and weight_fn is not None:
            for g_idx, w in weight_fn(c_pos, 0.0).items():
                if w > 1e-4:
                    vc[deform_layer][g_idx] = w
        for j in range(segs):
            jn = (j + 1) % segs
            f = bm.faces.new((rings[0][jn], rings[0][j], vc))
            f.material_index = mat_idx
            f.smooth = True

    if cap_end:
        c_pos = Vector(stations[-1][0]) + (Vector(stations[-1][0]) - Vector(stations[-2][0])).normalized() * (stations[-1][1] * 0.25)
        vc = bm.verts.new(c_pos)
        if deform_layer is not None and weight_fn is not None:
            for g_idx, w in weight_fn(c_pos, 1.0).items():
                if w > 1e-4:
                    vc[deform_layer][g_idx] = w
        for j in range(segs):
            jn = (j + 1) % segs
            f = bm.faces.new((rings[-1][j], rings[-1][jn], vc))
            f.material_index = mat_idx
            f.smooth = True


def add_uv_sphere(bm, center, radii, segs=12, rings=8, mat_idx=0, deform_layer=None, vgroup_idx=None):
    mat = Matrix.Translation(Vector(center)) @ Matrix.Diagonal((radii[0], radii[1], radii[2], 1.0))
    ret = bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=rings, radius=1.0, matrix=mat)
    verts = ret["verts"]
    vert_set = set(verts)
    for f in bm.faces:
        if all(v in vert_set for v in f.verts):
            f.material_index = mat_idx
            f.smooth = True
    if deform_layer is not None and vgroup_idx is not None:
        for v in verts:
            v[deform_layer][vgroup_idx] = 1.0


def clamp01(x):
    return max(0.0, min(1.0, x))


def build_deer_mesh(mats):
    mesh = bpy.data.meshes.new("SpottedDeer_Mesh")
    obj = bpy.data.objects.new("SpottedDeer", mesh)
    scene.collection.objects.link(obj)

    mat_order = ["coat", "antler", "hoof", "nose", "eye", "inner_ear", "tail_white"]
    mat_idx = {k: i for i, k in enumerate(mat_order)}
    for k in mat_order:
        obj.data.materials.append(mats[k])

    # Pre-register exact bone vertex groups for crisp deterministic rigging!
    bone_names = [
        "Root", "Pelvis", "Spine", "Chest",
        "Neck_Base", "Neck_Mid", "Head",
        "Ear_L", "Ear_R", "Tail",
        "FL_Upper", "FL_Lower", "FL_Hoof",
        "FR_Upper", "FR_Lower", "FR_Hoof",
        "BL_Upper", "BL_Lower", "BL_Hoof",
        "BR_Upper", "BR_Lower", "BR_Hoof",
    ]
    vg_idx = {}
    for bn in bone_names:
        vg = obj.vertex_groups.new(name=bn)
        vg_idx[bn] = vg.index

    bm = bmesh.new()
    dl = bm.verts.layers.deform.verify()

    def normalize_weights(wdict):
        total = sum(w for w in wdict.values() if w > 0)
        if total <= 1e-6:
            return {vg_idx["Spine"]: 1.0}
        return {k: v / total for k, v in wdict.items() if v > 1e-4}

    # --- 3A. Weighting functions by anatomical chain ---
    def body_weight(v_pos, t):
        y, z = v_pos.y, v_pos.z
        w = {}
        # Rump / Pelvis -> Spine -> Chest -> Neck_Base -> Neck_Mid -> Head
        # Along longitudinal axis: t in [0..1]
        if t < 0.16:
            w[vg_idx["Pelvis"]] = 1.0
        elif t < 0.30:
            a = (t - 0.16) / 0.14
            w[vg_idx["Pelvis"]] = 1.0 - a
            w[vg_idx["Spine"]] = a
        elif t < 0.44:
            a = (t - 0.30) / 0.14
            w[vg_idx["Spine"]] = 1.0 - a
            w[vg_idx["Chest"]] = a
        elif t < 0.56:
            a = (t - 0.44) / 0.12
            w[vg_idx["Chest"]] = 1.0 - a
            w[vg_idx["Neck_Base"]] = a
        elif t < 0.72:
            a = (t - 0.56) / 0.16
            w[vg_idx["Neck_Base"]] = 1.0 - a
            w[vg_idx["Neck_Mid"]] = a
        elif t < 0.80:
            a = (t - 0.72) / 0.08
            w[vg_idx["Neck_Mid"]] = 1.0 - a
            w[vg_idx["Head"]] = a
        else:
            w[vg_idx["Head"]] = 1.0
        return normalize_weights(w)

    def make_leg_weight(prefix, is_front):
        parent_body = vg_idx["Chest"] if is_front else vg_idx["Pelvis"]
        u_id = vg_idx[f"{prefix}_Upper"]
        l_id = vg_idx[f"{prefix}_Lower"]
        h_id = vg_idx[f"{prefix}_Hoof"]

        def lw(v_pos, t):
            # t = 0 top socket inside torso -> t = 1 hoof bottom at Z=0
            z = v_pos.z
            if z > 0.72:
                a = clamp01((z - 0.72) / 0.16)
                return normalize_weights({parent_body: a * 0.65, u_id: 1.0 - a * 0.65})
            elif z > 0.46:
                return {u_id: 1.0}
            elif z > 0.38:
                a = (z - 0.38) / 0.08
                return normalize_weights({u_id: a, l_id: 1.0 - a})
            elif z > 0.09:
                return {l_id: 1.0}
            elif z > 0.05:
                a = (z - 0.05) / 0.04
                return normalize_weights({l_id: a, h_id: 1.0 - a})
            return {h_id: 1.0}
        return lw

    # --- 3B. Continuous Torso + Neck + Sculpted Chital Head (tail base -> nose tip) ---
    # Coordinates (meters, Z-up, +Y forward, shoulder height ~0.88m, crown ~1.10m)
    torso_neck_head = [
        # Rounded rump
        ((0.0, -0.58, 0.79), 0.105, 0.105),
        ((0.0, -0.49, 0.80), 0.175, 0.165),
        ((0.0, -0.36, 0.78), 0.210, 0.205),   # muscular haunches
        # Tucked waist / abdomen
        ((0.0, -0.20, 0.76), 0.185, 0.195),
        ((0.0, -0.02, 0.75), 0.192, 0.215),   # ribcage mid
        ((0.0,  0.16, 0.75), 0.205, 0.232),   # deeper barrel chest
        ((0.0,  0.30, 0.79), 0.188, 0.220),   # shoulders / withers
        # Graceful sweeping deer neck (elongated slightly so muzzle reaches ground Z ≈ 0.03m naturally!)
        ((0.0,  0.39, 0.87), 0.132, 0.155),   # neck base
        ((0.0,  0.47, 0.99), 0.104, 0.125),   # mid neck
        ((0.0,  0.54, 1.13), 0.088, 0.102),   # upper neck
        ((0.0,  0.58, 1.24), 0.084, 0.095),   # throat latch / skull base
        # Sculpted head & elongated tapered muzzle
        ((0.0,  0.63, 1.27), 0.096, 0.102),   # cranium / brow
        ((0.0,  0.71, 1.24), 0.078, 0.086),   # cheek / eye plane
        ((0.0,  0.79, 1.19), 0.056, 0.062),   # nose bridge
        ((0.0,  0.86, 1.16), 0.043, 0.048),   # muzzle taper
        ((0.0,  0.90, 1.15), 0.033, 0.035),   # nose pad base
    ]
    add_lofted_tube(bm, torso_neck_head, segs=14, mat_idx=mat_idx["coat"],
                    cap_start=True, cap_end=True, weight_fn=body_weight, deform_layer=dl)

    # Dark wet nose tip
    add_uv_sphere(bm, (0.0, 0.912, 1.152), (0.032, 0.025, 0.028), segs=10, rings=7,
                  mat_idx=mat_idx["nose"], deform_layer=dl, vgroup_idx=vg_idx["Head"])

    # Glossy dark deer eyes (placed cleanly on outer skull cheeks)
    for side in (-1.0, 1.0):
        add_uv_sphere(bm, (side * 0.076, 0.690, 1.258), (0.021, 0.024, 0.021), segs=10, rings=7,
                      mat_idx=mat_idx["eye"], deform_layer=dl, vgroup_idx=vg_idx["Head"])

    # --- 3C. Large Cupped Pointed Chital Ears ---
    for side, bn in ((-1.0, "Ear_L"), (1.0, "Ear_R")):
        def ear_w(_vp, _t, b=vg_idx[bn]):
            return {b: 1.0}
        ear_stations = [
            ((side * 0.062, 0.592, 1.315), 0.024, 0.030),
            ((side * 0.118, 0.576, 1.370), 0.042, 0.022),
            ((side * 0.162, 0.562, 1.425), 0.034, 0.016),
            ((side * 0.188, 0.554, 1.462), 0.014, 0.008),
        ]
        add_lofted_tube(bm, ear_stations, segs=10, mat_idx=mat_idx["coat"],
                        cap_start=True, cap_end=True, weight_fn=ear_w, deform_layer=dl)
        # Warm cream-pink inner ear cup accent
        inner_stations = [
            ((side * 0.072, 0.606, 1.326), 0.016, 0.016),
            ((side * 0.120, 0.592, 1.374), 0.026, 0.010),
            ((side * 0.156, 0.578, 1.416), 0.016, 0.007),
        ]
        add_lofted_tube(bm, inner_stations, segs=8, mat_idx=mat_idx["inner_ear"],
                        cap_start=True, cap_end=True, weight_fn=ear_w, deform_layer=dl)

    # --- 3D. Symmetrical 3-Tine Lyre-Curved Chital Stag Antlers (rigid to Head) ---
    def antler_w(_vp, _t):
        return {vg_idx["Head"]: 1.0}

    for side in (-1.0, 1.0):
        # Main sweeping lyre beam
        main_beam = [
            ((side * 0.042, 0.615, 1.340), 0.022, 0.022),
            ((side * 0.088, 0.575, 1.430), 0.018, 0.018),
            ((side * 0.148, 0.525, 1.535), 0.016, 0.016),
            ((side * 0.188, 0.500, 1.655), 0.013, 0.013),
            ((side * 0.195, 0.525, 1.765), 0.009, 0.009),
            ((side * 0.175, 0.565, 1.835), 0.004, 0.004),
        ]
        add_lofted_tube(bm, main_beam, segs=8, mat_idx=mat_idx["antler"],
                        cap_start=True, cap_end=True, weight_fn=antler_w, deform_layer=dl)
        # Brow tine (sweeps gracefully forward above eyes)
        brow_tine = [
            ((side * 0.068, 0.592, 1.390), 0.014, 0.014),
            ((side * 0.105, 0.655, 1.445), 0.011, 0.011),
            ((side * 0.120, 0.718, 1.492), 0.006, 0.006),
            ((side * 0.116, 0.750, 1.520), 0.003, 0.003),
        ]
        add_lofted_tube(bm, brow_tine, segs=7, mat_idx=mat_idx["antler"],
                        cap_start=True, cap_end=True, weight_fn=antler_w, deform_layer=dl)
        # Upper inner royal tine (classic Chital 3-tine crown fork)
        upper_tine = [
            ((side * 0.175, 0.512, 1.615), 0.012, 0.012),
            ((side * 0.145, 0.455, 1.685), 0.008, 0.008),
            ((side * 0.118, 0.420, 1.738), 0.0035, 0.0035),
        ]
        add_lofted_tube(bm, upper_tine, segs=6, mat_idx=mat_idx["antler"],
                        cap_start=True, cap_end=True, weight_fn=antler_w, deform_layer=dl)

    # --- 3E. Short Tapered Chital Tail (fawn top + bright white underside) ---
    def tail_w(_vp, _t):
        return {vg_idx["Tail"]: 1.0}
    tail_top = [
        ((0.0, -0.565, 0.805), 0.046, 0.036),
        ((0.0, -0.618, 0.745), 0.040, 0.032),
        ((0.0, -0.642, 0.660), 0.028, 0.022),
        ((0.0, -0.638, 0.578), 0.012, 0.010),
    ]
    add_lofted_tube(bm, tail_top, segs=8, mat_idx=mat_idx["coat"],
                    cap_start=True, cap_end=True, weight_fn=tail_w, deform_layer=dl)
    tail_under = [
        ((0.0, -0.558, 0.785), 0.038, 0.024),
        ((0.0, -0.606, 0.728), 0.034, 0.022),
        ((0.0, -0.630, 0.652), 0.024, 0.016),
    ]
    add_lofted_tube(bm, tail_under, segs=8, mat_idx=mat_idx["tail_white"],
                    cap_start=True, cap_end=True, weight_fn=tail_w, deform_layer=dl)

    # --- 3F. 4 Slender Anatomically Sculpted Quadruped Legs (hooves flush at Z = 0.0!) ---
    # Front legs: FL (left = -X), FR (right = +X)
    for side, prefix in ((-1.0, "FL"), (1.0, "FR")):
        lw = make_leg_weight(prefix, True)
        sx = side * 0.132
        leg_stations = [
            ((sx * 0.90, 0.240, 0.800), 0.088, 0.112),  # shoulder muscle inside chest
            ((sx * 0.98, 0.255, 0.660), 0.068, 0.084),  # upper foreleg
            ((sx * 1.00, 0.250, 0.500), 0.048, 0.056),  # elbow taper
            ((sx * 1.00, 0.268, 0.395), 0.043, 0.046),  # carpus (front knee)
            ((sx * 1.00, 0.255, 0.245), 0.031, 0.033),  # slender cannon bone
            ((sx * 1.00, 0.265, 0.105), 0.034, 0.037),  # fetlock joint
            ((sx * 1.00, 0.285, 0.052), 0.029, 0.032),  # pastern
        ]
        add_lofted_tube(bm, leg_stations, segs=10, mat_idx=mat_idx["coat"],
                        cap_start=True, cap_end=False, weight_fn=lw, deform_layer=dl)
        # Dark cloven hoof resting flush at Z = 0.00
        hoof_stations = [
            ((sx * 1.00, 0.288, 0.056), 0.032, 0.035),
            ((sx * 1.00, 0.305, 0.018), 0.037, 0.044),
            ((sx * 1.00, 0.308, 0.000), 0.035, 0.042),
        ]
        add_lofted_tube(bm, hoof_stations, segs=10, mat_idx=mat_idx["hoof"],
                        cap_start=False, cap_end=True, weight_fn=lw, deform_layer=dl)

    # Hind legs: BL (left = -X), BR (right = +X) with classic deer hock angle!
    for side, prefix in ((-1.0, "BL"), (1.0, "BR")):
        lw = make_leg_weight(prefix, False)
        sx = side * 0.138
        leg_stations = [
            ((sx * 0.90, -0.355, 0.815), 0.098, 0.128),  # muscular rump/thigh inside pelvis
            ((sx * 0.98, -0.365, 0.650), 0.080, 0.102),  # thigh
            ((sx * 1.00, -0.315, 0.510), 0.056, 0.068),  # stifle forward curve
            ((sx * 1.00, -0.455, 0.390), 0.044, 0.052),  # classic backward hock point
            ((sx * 1.00, -0.425, 0.220), 0.032, 0.035),  # slender hind cannon
            ((sx * 1.00, -0.405, 0.105), 0.035, 0.038),  # fetlock
            ((sx * 1.00, -0.382, 0.052), 0.029, 0.032),  # pastern
        ]
        add_lofted_tube(bm, leg_stations, segs=10, mat_idx=mat_idx["coat"],
                        cap_start=True, cap_end=False, weight_fn=lw, deform_layer=dl)
        hoof_stations = [
            ((sx * 1.00, -0.378, 0.056), 0.032, 0.035),
            ((sx * 1.00, -0.360, 0.018), 0.037, 0.044),
            ((sx * 1.00, -0.356, 0.000), 0.035, 0.042),
        ]
        add_lofted_tube(bm, hoof_stations, segs=10, mat_idx=mat_idx["hoof"],
                        cap_start=False, cap_end=True, weight_fn=lw, deform_layer=dl)

    # --- 3G. Analytic Side-Body UV Projection (crisp Chital spot rows, ZERO seam!) ---
    uv_layer = bm.loops.layers.uv.verify()
    y_min, y_max = -0.68, 0.94
    z_min, z_max = 0.00, 1.48
    for f in bm.faces:
        for loop in f.loops:
            co = loop.vert.co
            u = clamp01((co.y - y_min) / (y_max - y_min))
            v = clamp01((co.z - z_min) / (z_max - z_min))
            loop[uv_layer].uv = (u, v)

    # Guarantee exact grounding at Z = 0.0
    min_z = min(v.co.z for v in bm.verts)
    if abs(min_z) > 1e-4:
        for v in bm.verts:
            v.co.z -= min_z

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    # Smooth subdivision (level 1 keeps crisp anatomy at ~4.5k-6.5k tris!)
    sub = obj.modifiers.new("Subsurf", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.modifier_apply(modifier=sub.name)
    bpy.ops.object.shade_smooth()
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

    return obj


# ---------------------------------------------------------------------------
# 4. Hierarchical Armature (`DeerArmature`) + 3 Smooth Looping Clips
#    Matching assets-hq/fauna-flora/Gemini_Generated_Gif.gif!
# ---------------------------------------------------------------------------
def build_armature_and_bind(deer_obj):
    arm_data = bpy.data.armatures.new("DeerArmature_Data")
    arm_obj = bpy.data.objects.new("DeerArmature", arm_data)
    scene.collection.objects.link(arm_obj)
    bpy.context.view_layer.objects.active = arm_obj
    arm_obj.select_set(True)

    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_data.edit_bones

    def add_bone(name, head, tail, parent=None, connected=False):
        b = eb.new(name)
        b.head = Vector(head)
        b.tail = Vector(tail)
        b.use_connect = connected
        if parent is not None:
            b.parent = eb[parent]
        return b

    add_bone("Root",      (0.0,  0.00, 0.00), (0.0,  0.00, 0.25))
    add_bone("Pelvis",    (0.0, -0.34, 0.78), (0.0, -0.14, 0.77), "Root")
    add_bone("Spine",     (0.0, -0.14, 0.77), (0.0,  0.12, 0.77), "Pelvis", connected=True)
    add_bone("Chest",     (0.0,  0.12, 0.77), (0.0,  0.34, 0.81), "Spine", connected=True)
    add_bone("Neck_Base", (0.0,  0.34, 0.81), (0.0,  0.47, 0.99), "Chest", connected=True)
    add_bone("Neck_Mid",  (0.0,  0.47, 0.99), (0.0,  0.58, 1.24), "Neck_Base", connected=True)
    add_bone("Head",      (0.0,  0.58, 1.24), (0.0,  0.88, 1.16), "Neck_Mid", connected=True)
    add_bone("Ear_L",     (-0.06, 0.59, 1.31), (-0.18, 0.55, 1.45), "Head")
    add_bone("Ear_R",     ( 0.06, 0.59, 1.31), ( 0.18, 0.55, 1.45), "Head")
    add_bone("Tail",      (0.0, -0.56, 0.80), (0.0, -0.64, 0.58), "Pelvis")

    # 4 Leg Chains
    for side, prefix in ((-1.0, "FL"), (1.0, "FR")):
        sx = side * 0.132
        add_bone(f"{prefix}_Upper", (sx, 0.25, 0.76), (sx, 0.268, 0.395), "Chest")
        add_bone(f"{prefix}_Lower", (sx, 0.268, 0.395), (sx, 0.265, 0.095), f"{prefix}_Upper", connected=True)
        add_bone(f"{prefix}_Hoof",  (sx, 0.265, 0.095), (sx, 0.305, 0.005), f"{prefix}_Lower", connected=True)

    for side, prefix in ((-1.0, "BL"), (1.0, "BR")):
        sx = side * 0.138
        add_bone(f"{prefix}_Upper", (sx, -0.355, 0.78), (sx, -0.455, 0.390), "Pelvis")
        add_bone(f"{prefix}_Lower", (sx, -0.455, 0.390), (sx, -0.405, 0.095), f"{prefix}_Upper", connected=True)
        add_bone(f"{prefix}_Hoof",  (sx, -0.405, 0.095), (sx, -0.358, 0.005), f"{prefix}_Lower", connected=True)

    bpy.ops.object.mode_set(mode='OBJECT')

    # Parent deer mesh to armature using existing deterministic vertex groups!
    deer_obj.parent = arm_obj
    arm_mod = deer_obj.modifiers.new("Armature", "ARMATURE")
    arm_mod.object = arm_obj
    arm_mod.use_vertex_groups = True

    return arm_obj


def make_pose_action(arm_obj, name, frame_end, keyframe_fn):
    """Creates a named Action, keyframes pose bones across frames, pushes to NLA track."""
    act = bpy.data.actions.new(name=name)
    act.use_fake_user = True
    if not arm_obj.animation_data:
        arm_obj.animation_data_create()
    arm_obj.animation_data.action = act

    # Reset all pose bones to identity & XYZ Euler
    for pb in arm_obj.pose.bones:
        pb.rotation_mode = 'XYZ'
        pb.rotation_euler = (0.0, 0.0, 0.0)
        pb.location = (0.0, 0.0, 0.0)

    keyframe_fn(arm_obj, frame_end)

    # Set smooth BEZIER interpolation when supported on this Blender version
    try:
        for fc in getattr(act, "fcurves", []):
            for kp in fc.keyframe_points:
                kp.interpolation = 'BEZIER'
    except Exception:
        pass

    # Push Action onto its own NLA track for Khronos glTF-Blender-IO multi-clip export
    track = arm_obj.animation_data.nla_tracks.new()
    track.name = name
    strip = track.strips.new(name, 1, act)
    strip.frame_start = 1
    strip.frame_end = frame_end
    arm_obj.animation_data.action = None
    return act


def set_bone_world_rot(pb, frame, pitch_deg=0.0, yaw_deg=0.0, roll_deg=0.0):
    """
    Axis-safe world-to-bone-local rotation helper (zero guessing on Blender bone roll!).
    In Blender Z-up, +Y forward:
      - pitch_deg > 0 tilts FORWARD/DOWN toward the ground (-Z) for forward-pointing bones,
        and swings downward-hanging legs FORWARD (+Y)!
        (Implemented as R_X(-pitch) so pitch_deg > 0 ALWAYS means pitch nose DOWN.)
      - yaw_deg > 0 turns nose LEFT (-X) around world +Z.
      - roll_deg > 0 tilts right shoulder down around world +Y.
    """
    rx = math.radians(-pitch_deg)
    ry = math.radians(roll_deg)
    rz = math.radians(yaw_deg)
    r_world = Euler((rx, ry, rz), 'ZXY').to_matrix()
    m_rest = pb.bone.matrix_local.to_3x3()
    r_local = m_rest.transposed() @ r_world @ m_rest
    pb.rotation_euler = r_local.to_euler('XYZ')
    pb.keyframe_insert(data_path="rotation_euler", frame=frame)


def set_bone_leg_rot(pb, frame, swing_deg=0.0):
    """
    For downward-hanging leg bones (-Z), swing_deg > 0 swings the hoof FORWARD (+Y),
    swing_deg < 0 swings the hoof BACKWARD (-Y).
    """
    r_world = Euler((math.radians(swing_deg), 0.0, 0.0), 'XYZ').to_matrix()
    m_rest = pb.bone.matrix_local.to_3x3()
    r_local = m_rest.transposed() @ r_world @ m_rest
    pb.rotation_euler = r_local.to_euler('XYZ')
    pb.keyframe_insert(data_path="rotation_euler", frame=frame)


def set_bone_world_loc(pb, frame, dx=0.0, dy=0.0, dz=0.0):
    m_rest = pb.bone.matrix_local.to_3x3()
    pb.location = m_rest.transposed() @ Vector((dx, dy, dz))
    pb.keyframe_insert(data_path="location", frame=frame)


def author_animations(arm_obj):
    # 1. `graze_cycle` (135f / 4.5s) — Ground-touching Chital grass graze -> nibble -> foreleg step -> return!
    #    Axis-verified: pitch_deg > 0 dips nose straight DOWN toward Z = 0.0!
    def build_graze(ao, fe):
        p = ao.pose.bones
        frames = [
            # f,   sp_p, ch_p, nb_p, nm_p, hd_p, hd_y, earL, earR, flU, frU, frL, blU, brU, tail, pz
            (1,     0,    0,    4,    0,    0,    0,    0,    0,   0,   0,   0,   0,   0,    0,  0.000),
            (28,    0,    0,  102,   20,  -46,   -4,   12,  -10,  -6,   6,   0,   0,   0,   10,  0.000), # deep graze: hooves LOCKED at Z=0, nose on grass!
            (42,    0,    0,  100,   22,  -42,    7,  -10,   14,  -6,   6,   0,   0,   0,   -8,  0.000), # grass nibble 1
            (56,    0,    0,  104,   20,  -50,   -7,   10,   -8,  -6,   6,   0,   0,   0,   10,  0.000), # grass nibble 2
            (72,    0,    0,   98,   20,  -44,    4,   -8,   10,  -6,   6,   0,   0,   0,   -6,  0.000), # grass nibble 3
            (92,    0,    0,   32,   10,   -6,    8,   14,  -12,  -4,  28, -44,   0,   0,    8,  0.000), # bent-knee foreleg step
            (114,   0,    0,   -2,   -2,   -4,   12,  -14,   14,   0,   4,  -6,   0,   0,   -8,  0.000), # calm upright lift
            (135,   0,    0,    4,    0,    0,    0,    0,    0,   0,   0,   0,   0,   0,    0,  0.000), # seamless loop
        ]
        for (f, sp, ch, nb, nm, hd, hy, el, er, flu, fru, frl, blu, bru, tz, pz) in frames:
            set_bone_world_rot(p["Spine"],     f, pitch_deg=sp)
            set_bone_world_rot(p["Chest"],     f, pitch_deg=ch)
            set_bone_world_rot(p["Neck_Base"], f, pitch_deg=nb)
            set_bone_world_rot(p["Neck_Mid"],  f, pitch_deg=nm)
            set_bone_world_rot(p["Head"],      f, pitch_deg=hd, yaw_deg=hy)
            set_bone_world_rot(p["Ear_L"],     f, yaw_deg=el)
            set_bone_world_rot(p["Ear_R"],     f, yaw_deg=er)
            set_bone_leg_rot(p["FL_Upper"],    f, swing_deg=flu)
            set_bone_leg_rot(p["FR_Upper"],    f, swing_deg=fru)
            set_bone_leg_rot(p["FR_Lower"],    f, swing_deg=frl)
            set_bone_leg_rot(p["BL_Upper"],    f, swing_deg=blu)
            set_bone_leg_rot(p["BR_Upper"],    f, swing_deg=bru)
            set_bone_world_rot(p["Tail"],      f, yaw_deg=tz)
            set_bone_world_loc(p["Pelvis"],    f, dz=pz)

    # 2. `look_180` (105f / 3.5s) — Full 180° panoramic look-around (+90° left -> -90° right -> center!)
    def build_look_180(ao, fe):
        p = ao.pose.bones
        frames = [
            # f,   ch_y, nb_y, nm_y, hd_y, hd_p, earL, earR, tail
            (1,      0,    0,    0,    0,    0,    0,    0,    0),
            (32,    12,   24,   26,   28,   -4,  -18,   16,  -10),  # +90° LEFT look
            (46,    10,   20,   22,   24,   -2,   14,  -12,    6),  # hold & ear listen left
            (72,   -12,  -24,  -26,  -28,   -4,   16,  -18,   12),  # -90° RIGHT look (180° sweep!)
            (86,   -10,  -20,  -22,  -24,   -2,  -12,   14,   -6),  # hold & ear listen right
            (105,    0,    0,    0,    0,    0,    0,    0,    0),  # smooth return to center
        ]
        for (f, cy, nby, nmy, hdy, hdp, el, er, tz) in frames:
            set_bone_world_rot(p["Chest"],     f, yaw_deg=cy)
            set_bone_world_rot(p["Neck_Base"], f, yaw_deg=nby)
            set_bone_world_rot(p["Neck_Mid"],  f, yaw_deg=nmy)
            set_bone_world_rot(p["Head"],      f, pitch_deg=hdp, yaw_deg=hdy)
            set_bone_world_rot(p["Ear_L"],     f, yaw_deg=el)
            set_bone_world_rot(p["Ear_R"],     f, yaw_deg=er)
            set_bone_world_rot(p["Tail"],      f, yaw_deg=tz)

    # 3. `walk` (36f / 1.2s) — Crisp diagonal 4-beat quadruped walk (world-axis clean!)
    def build_walk(ao, fe):
        p = ao.pose.bones
        steps = 12
        for i in range(steps + 1):
            f = 1 + int(round((i / steps) * (fe - 1)))
            ph = (i / steps) * math.tau
            swing = 22.0
            lift = 28.0
            fl_s = math.sin(ph) * swing
            fl_l = max(0.0, math.cos(ph)) * lift
            fr_s = math.sin(ph + math.pi) * swing
            fr_l = max(0.0, math.cos(ph + math.pi)) * lift
            bl_s = math.sin(ph + math.pi + 0.35) * swing * 0.92
            bl_l = max(0.0, math.cos(ph + math.pi + 0.35)) * lift * 0.85
            br_s = math.sin(ph + 0.35) * swing * 0.92
            br_l = max(0.0, math.cos(ph + 0.35)) * lift * 0.85

            set_bone_leg_rot(p["FL_Upper"], f, swing_deg=fl_s)
            set_bone_leg_rot(p["FL_Lower"], f, swing_deg=-fl_l)
            set_bone_leg_rot(p["FR_Upper"], f, swing_deg=fr_s)
            set_bone_leg_rot(p["FR_Lower"], f, swing_deg=-fr_l)
            set_bone_leg_rot(p["BL_Upper"], f, swing_deg=bl_s)
            set_bone_leg_rot(p["BL_Lower"], f, swing_deg=bl_l * 0.78)
            set_bone_leg_rot(p["BR_Upper"], f, swing_deg=br_s)
            set_bone_leg_rot(p["BR_Lower"], f, swing_deg=br_l * 0.78)

            bob = abs(math.sin(ph)) * 0.032
            set_bone_world_loc(p["Pelvis"],    f, dz=bob)
            set_bone_world_rot(p["Spine"],     f, pitch_deg=math.sin(ph * 2.0) * 2.0)
            set_bone_world_rot(p["Neck_Base"], f, pitch_deg=6.0 + math.sin(ph * 2.0 + 0.6) * 4.5)
            set_bone_world_rot(p["Neck_Mid"],  f, pitch_deg=math.sin(ph * 2.0 - 0.5) * 3.0)
            set_bone_world_rot(p["Head"],      f, pitch_deg=-math.sin(ph * 2.0) * 3.0)
            set_bone_world_rot(p["Tail"],      f, yaw_deg=math.sin(ph) * 14.0)

    # 4. `idle` (90f / 3.0s) — Calm breathing, alert scan, ear flicks, gentle tail swish
    def build_idle(ao, fe):
        p = ao.pose.bones
        steps = 9
        for i in range(steps + 1):
            f = 1 + int(round((i / steps) * (fe - 1)))
            ph = (i / steps) * math.tau
            set_bone_world_loc(p["Pelvis"],    f, dz=math.sin(ph * 2.0) * 0.012)
            set_bone_world_rot(p["Chest"],     f, pitch_deg=math.sin(ph * 2.0) * 1.4)
            set_bone_world_rot(p["Neck_Base"], f, pitch_deg=math.sin(ph) * 3.0, yaw_deg=math.sin(ph) * 6.0)
            set_bone_world_rot(p["Neck_Mid"],  f, yaw_deg=math.sin(ph + 0.5) * 8.0)
            set_bone_world_rot(p["Head"],      f, pitch_deg=math.cos(ph) * 3.5, yaw_deg=math.sin(ph + 0.9) * 12.0)
            set_bone_world_rot(p["Ear_L"],     f, yaw_deg=math.sin(ph * 2.0) * 12.0)
            set_bone_world_rot(p["Ear_R"],     f, yaw_deg=math.cos(ph * 2.0 + 0.7) * 12.0)
            set_bone_world_rot(p["Tail"],      f, yaw_deg=math.sin(ph * 2.0) * 16.0)

    make_pose_action(arm_obj, "graze_cycle", 135, build_graze)
    make_pose_action(arm_obj, "look_180", 105, build_look_180)
    make_pose_action(arm_obj, "walk", 36, build_walk)
    make_pose_action(arm_obj, "idle", 90, build_idle)


def verify_evaluated_poses(deer_obj, arm_obj):
    """Evaluate actual deformed mesh via Blender depsgraph to prove graze touches ground & look_180 sweeps 180°."""
    depsgraph = bpy.context.evaluated_depsgraph_get()
    nose_mat_idx = [i for i, m in enumerate(deer_obj.data.materials) if m and m.name == "Chital_Nose"][0]
    hoof_mat_idx = [i for i, m in enumerate(deer_obj.data.materials) if m and m.name == "Chital_Hoof"][0]

    def sample_action(action_name, frame):
        arm_obj.animation_data.action = bpy.data.actions[action_name]
        scene.frame_set(frame)
        depsgraph.update()
        eval_obj = deer_obj.evaluated_get(depsgraph)
        me = eval_obj.to_mesh()
        nose_pts = []
        hoof_zs = []
        for poly in me.polygons:
            if poly.material_index == nose_mat_idx:
                for vi in poly.vertices:
                    nose_pts.append(eval_obj.matrix_world @ me.vertices[vi].co)
            elif poly.material_index == hoof_mat_idx:
                for vi in poly.vertices:
                    hoof_zs.append((eval_obj.matrix_world @ me.vertices[vi].co).z)
        eval_obj.to_mesh_clear()
        nose_z = min(p.z for p in nose_pts) if nose_pts else 9.9
        nose_x = sum(p.x for p in nose_pts) / len(nose_pts) if nose_pts else 0.0
        nose_y = sum(p.y for p in nose_pts) / len(nose_pts) if nose_pts else 0.0
        hoof_min_z = min(hoof_zs) if hoof_zs else 9.9
        return nose_x, nose_y, nose_z, hoof_min_z

    gx, gy, gz, h_min = sample_action("graze_cycle", 42)
    lx, ly, lz, _ = sample_action("look_180", 32)
    rx, ry, rz, _ = sample_action("look_180", 72)
    nx, ny, nz, _ = sample_action("idle", 1)

    # Restore clean NLA state for export!
    arm_obj.animation_data.action = None
    scene.frame_set(1)
    depsgraph.update()

    print(f"=== EVALUATED POSE CHECK ===")
    print(f"Neutral nose    : x={nx:.3f}, y={ny:.3f}, z={nz:.3f} m")
    print(f"Graze peak (f42): x={gx:.3f}, y={gy:.3f}, z={gz:.3f} m | hoof min_z={h_min:.3f} m")
    print(f"Look180 L  (f32): x={lx:.3f}, y={ly:.3f}, z={lz:.3f} m")
    print(f"Look180 R  (f72): x={rx:.3f}, y={ry:.3f}, z={rz:.3f} m")
    return gz, h_min, lx, rx


# ---------------------------------------------------------------------------
# 5. Export Validated glTF 2.0 Binary (.glb) — Blender 4.x/5.x Safe!
# ---------------------------------------------------------------------------
def export_glb(out_path):
    supported = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
    desired = {
        "filepath": out_path,
        "export_format": "GLB",
        "export_yup": True,
        "export_apply": False,          # CRITICAL: keep armature skinning intact!
        "export_animations": True,
        "export_nla_strips": True,
        "export_def_bones": True,
        "export_texcoords": True,
        "export_normals": True,
        "export_materials": "EXPORT",
        "export_image_format": "JPEG",
        "export_jpeg_quality": 85,
        "export_optimize_animation_size": True,
    }
    kwargs = {k: v for k, v in desired.items() if k in supported}
    bpy.ops.export_scene.gltf(**kwargs)


def main():
    mats = make_materials()
    deer_obj = build_deer_mesh(mats)
    arm_obj = build_armature_and_bind(deer_obj)
    author_animations(arm_obj)
    verify_evaluated_poses(deer_obj, arm_obj)

    # Stats check before export
    mesh_data = deer_obj.data
    mesh_data.calc_loop_triangles()
    tri_count = len(mesh_data.loop_triangles)
    zs = [v.co.z for v in mesh_data.vertices]
    ys = [v.co.y for v in mesh_data.vertices]
    xs = [v.co.x for v in mesh_data.vertices]
    clip_names = [a.name for a in bpy.data.actions]

    export_glb(OUT_GLB)
    size_kb = os.path.getsize(OUT_GLB) / 1024.0

    print("=== SPOTTED DEER GLB FORGE COMPLETE ===")
    print(f"Blender version : {bpy.app.version_string}")
    print(f"Output path     : {OUT_GLB}")
    print(f"File size       : {size_kb:.1f} KB")
    print(f"Triangles       : {tri_count}")
    print(f"Bounds X (m)    : {min(xs):.3f} .. {max(xs):.3f}")
    print(f"Bounds Y (m)    : {min(ys):.3f} .. {max(ys):.3f}")
    print(f"Bounds Z (m)    : {min(zs):.3f} .. {max(zs):.3f}  (height = {max(zs)-min(zs):.3f} m)")
    print(f"Animation clips : {clip_names}")
    print(f"Unweighted verts: {sum(1 for v in mesh_data.vertices if len(v.groups) == 0)}")


if __name__ == "__main__":
    main()
