r"""
Paramdham 3D Atlas — Seamless Procedural Shared Architecture PBR Generator
Zero Nano Banana quota required. Produces 5 seamless 1024x1024 PBR textures:
  - shared-arch/golden_dome.jpg        + golden_dome_nrm.jpg       (SH-13 / ARCH-01)
  - shared-arch/lotus_pedestal.jpg     + lotus_pedestal_nrm.jpg    (SH-14 / ARCH-02)
  - shared-arch/sacred_water.jpg                                   (SH-15 / ARCH-03)
Archives untouched 1024x1024 PNG masters in assets-hq/shared-arch/.

Run via TripoSR venv (has numpy + Pillow):
  C:\Users\patel.000\tools\TripoSR\.venv\Scripts\python.exe scripts/generate_shared_arch_pbr.py
"""
import math
import os
import numpy as np
from PIL import Image

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(REPO_ROOT, "shared-arch")
HQ_DIR = os.path.join(REPO_ROOT, "assets-hq", "shared-arch")
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(HQ_DIR, exist_ok=True)

SIZE = 1024


def tileable_fbm(res=SIZE, octaves=5, seed=42, base_freq=4):
    """Exact periodic (seamless) 2D value-noise FBM on [0, 1]."""
    rng = np.random.default_rng(seed)
    acc = np.zeros((res, res), dtype=np.float32)
    amp = 0.5
    norm = 0.0
    for o in range(octaves):
        freq = base_freq * (2 ** o)
        grid = rng.random((freq, freq), dtype=np.float32)
        # Upsample periodically with cosine/smoothstep interpolation
        ys = np.linspace(0, freq, res, endpoint=False, dtype=np.float32)
        xs = np.linspace(0, freq, res, endpoint=False, dtype=np.float32)
        yi = np.floor(ys).astype(np.int32) % freq
        xi = np.floor(xs).astype(np.int32) % freq
        yf = ys - np.floor(ys)
        xf = xs - np.floor(xs)
        # Smoothstep
        uy = yf * yf * (3.0 - 2.0 * yf)
        ux = xf * xf * (3.0 - 2.0 * xf)
        y1 = (yi + 1) % freq
        x1 = (xi + 1) % freq

        g00 = grid[np.ix_(yi, xi)]
        g10 = grid[np.ix_(yi, x1)]
        g01 = grid[np.ix_(y1, xi)]
        g11 = grid[np.ix_(y1, x1)]
        top = g00 + (g10 - g00) * ux[None, :]
        bot = g01 + (g11 - g01) * ux[None, :]
        acc += (top + (bot - top) * uy[:, None]) * amp
        norm += amp
        amp *= 0.5
    return acc / (norm + 1e-6)


def height_to_tangent_normal(height, strength=4.2):
    """Periodic finite-difference tangent-space normal map centered at (0.5, 0.5, 1.0)."""
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * strength
    nx, ny, nz = -dx, -dy, np.ones_like(height, dtype=np.float32)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    return np.stack([
        (nx / nlen) * 0.5 + 0.5,
        (ny / nlen) * 0.5 + 0.5,
        (nz / nlen) * 0.5 + 0.5,
    ], axis=-1).astype(np.float32)


def save_dual(name_base, rgb_float, quality=92):
    u8 = np.clip(rgb_float * 255.0, 0, 255).astype(np.uint8)
    img = Image.fromarray(u8, mode="RGB")
    hq_path = os.path.join(HQ_DIR, f"{name_base}.png")
    mob_path = os.path.join(OUT_DIR, f"{name_base}.jpg")
    img.save(hq_path, format="PNG")
    img.save(mob_path, format="JPEG", quality=quality, optimize=True)
    print(f"Saved {mob_path} ({os.path.getsize(mob_path)/1024:.1f} KB) + HQ PNG")


def build_golden_dome():
    """SH-13 / ARCH-01: Fluted 16-rib golden Shikhara dome with Gavaksha scalloped bands."""
    u = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[None, :]  # wraps horizontally
    v = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[:, None]  # base -> apex

    # 16 primary rounded temple ribs + fine secondary fluting
    theta = u * (2.0 * math.pi * 16.0)
    rib_main = np.abs(np.cos(theta * 0.5)) ** 0.55
    rib_bevel = np.clip((np.cos(theta) + 1.0) * 0.5, 0.0, 1.0) ** 2.2
    flute_hi = 0.5 + 0.5 * np.cos(u * (2.0 * math.pi * 48.0))

    # Horizontal embossed Gavaksha / Kirtimukha scalloped temple frieze bands
    gavaksha_wave = np.abs(np.sin(theta * 0.5))
    band1 = np.exp(-((v - 0.14) / 0.032) ** 2) * (0.55 + 0.45 * np.sin(theta))
    band2 = np.exp(-((v - 0.34) / 0.025) ** 2) * (0.5 + 0.5 * gavaksha_wave)
    band3 = np.exp(-((v - 0.68) / 0.028) ** 2) * (0.5 + 0.5 * np.cos(theta))
    # Pointed lotus collar at the base and crown
    base_collar = np.exp(-((v - 0.04) / 0.038) ** 2) * (0.5 + 0.5 * np.cos(theta))
    crown_collar = np.exp(-((v - 0.90) / 0.042) ** 2) * (0.5 + 0.5 * np.cos(theta * 1.5))

    # Ornate filigree bead-dots along horizontal rings
    beads = (
        np.exp(-((v - 0.19) / 0.011) ** 2) * (np.maximum(0.0, np.cos(u * math.tau * 64.0)) ** 2.0) +
        np.exp(-((v - 0.62) / 0.010) ** 2) * (np.maximum(0.0, np.cos(u * math.tau * 64.0)) ** 2.0)
    )

    micro = tileable_fbm(SIZE, octaves=4, seed=101, base_freq=8)
    height = (
        0.46 * rib_main +
        0.10 * rib_bevel +
        0.04 * flute_hi +
        0.18 * (band1 + band2 + band3) +
        0.16 * (base_collar + crown_collar) +
        0.11 * beads +
        0.05 * micro
    )
    height = np.clip(height, 0.0, 1.0)

    # Rich burnished bronze crevices -> warm temple gold -> gleaming champagne-gold ridges
    bronze = np.array([0.42, 0.25, 0.07], dtype=np.float32)
    gold = np.array([0.84, 0.62, 0.17], dtype=np.float32)
    champagne = np.array([0.98, 0.86, 0.48], dtype=np.float32)

    t1 = np.clip(height * 1.35, 0.0, 1.0)[:, :, None]
    t2 = np.clip((height - 0.56) * 2.1, 0.0, 1.0)[:, :, None]
    rgb = bronze * (1.0 - t1) + gold * t1
    rgb = rgb * (1.0 - t2 * 0.72) + champagne * (t2 * 0.72)

    # Slight darkening inside deep vertical seams for crisp architectural readability at 15 ft
    seam_ao = 0.68 + 0.32 * (rib_main ** 0.7)
    rgb = np.clip(rgb * seam_ao[:, :, None] * (0.94 + 0.10 * micro[:, :, None]), 0.0, 1.0)

    nrm = height_to_tangent_normal(height, strength=7.5)
    save_dual("golden_dome", rgb, quality=92)
    save_dual("golden_dome_nrm", nrm, quality=94)


def build_lotus_pedestal():
    """SH-14 / ARCH-02: Carved ivory-marble & burnished-gold double-tier Padma-Peetha relief."""
    u = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[None, :]
    v = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[:, None]

    # 12 repeating sculpted lotus petals across horizontal wrap
    pet_phase1 = (u * 12.0) % 1.0
    pet_phase2 = ((u * 12.0) + 0.5) % 1.0

    def petal_arch(px, pv, tip_v, base_v, width_pow=0.65):
        # Tapered pointed lotus petal shape centered at px=0.5
        t = np.clip((pv - base_v) / (tip_v - base_v + 1e-6), 0.0, 1.0)
        inside_v = (pv >= min(base_v, tip_v)) & (pv <= max(base_v, tip_v))
        half_w = 0.48 * (np.maximum(0.0, np.sin(t * math.pi)) ** width_pow) * (1.0 - 0.18 * t)
        dist = np.abs(px - 0.5) / (half_w + 1e-4)
        mask = np.clip(1.0 - dist ** 2.4, 0.0, 1.0) * inside_v.astype(np.float32)
        vein = np.exp(-((px - 0.5) / 0.06) ** 2) * mask * 0.25
        rim = np.exp(-((dist - 0.88) / 0.10) ** 2) * mask * 0.35
        return mask * 0.72 + vein + rim, mask

    # Lower downward-flaring lotus tier + upper upward-cupped lotus tier
    p_low, m_low = petal_arch(pet_phase1, v, tip_v=0.14, base_v=0.50, width_pow=0.58)
    p_hi, m_hi = petal_arch(pet_phase2, v, tip_v=0.86, base_v=0.46, width_pow=0.62)

    # Central horizontal carved temple molding belt + upper/lower plinth cornices
    belt = np.exp(-((v - 0.49) / 0.036) ** 2) * (0.78 + 0.22 * np.cos(u * math.tau * 36.0))
    cornice_bot = np.exp(-((v - 0.05) / 0.042) ** 2)
    cornice_top = np.exp(-((v - 0.95) / 0.042) ** 2)
    beads = np.exp(-((v - 0.49) / 0.014) ** 2) * (np.maximum(0.0, np.cos(u * math.tau * 48.0)) ** 2.5)

    marble_vein = tileable_fbm(SIZE, octaves=5, seed=202, base_freq=5)
    height = np.clip(
        0.18 +
        0.48 * np.maximum(p_low, p_hi) +
        0.26 * belt +
        0.20 * (cornice_bot + cornice_top) +
        0.14 * beads +
        0.04 * marble_vein,
        0.0, 1.0,
    )

    # Ivory-cream carved marble base + soft warm-stone shadow + burnished gold trim rims & belt
    ivory = np.array([0.93, 0.90, 0.84], dtype=np.float32)
    crevice = np.array([0.60, 0.54, 0.46], dtype=np.float32)
    gold = np.array([0.87, 0.66, 0.20], dtype=np.float32)
    gold_hi = np.array([0.99, 0.88, 0.52], dtype=np.float32)

    marble_shade = crevice * (1.0 - np.clip(height * 1.15, 0.0, 1.0))[:, :, None] + ivory * np.clip(height * 1.15, 0.0, 1.0)[:, :, None]
    marble_shade *= (0.93 + 0.11 * marble_vein[:, :, None])

    # Apply gold trim to petal rims, central beaded belt, and cornices
    petal_rim = np.clip(
        (np.maximum(p_low, p_hi) - np.maximum(m_low, m_hi) * 0.72) * 3.2,
        0.0, 1.0
    )
    gold_mask = np.clip(belt * 1.1 + (cornice_bot + cornice_top) * 0.95 + beads * 1.0 + petal_rim * 0.85, 0.0, 1.0)[:, :, None]
    gold_col = gold * (1.0 - beads[:, :, None] * 0.6) + gold_hi * (beads[:, :, None] * 0.6)
    rgb = np.clip(marble_shade * (1.0 - gold_mask) + gold_col * gold_mask, 0.0, 1.0)

    nrm = height_to_tangent_normal(height, strength=7.2)
    save_dual("lotus_pedestal", rgb, quality=92)
    save_dual("lotus_pedestal_nrm", nrm, quality=94)


def build_sacred_water():
    """SH-15 / ARCH-03: Seamless turquoise-sapphire celestial water with golden caustic shimmer."""
    n1 = tileable_fbm(SIZE, octaves=5, seed=303, base_freq=4)
    n2 = tileable_fbm(SIZE, octaves=5, seed=404, base_freq=6)
    n3 = tileable_fbm(SIZE, octaves=4, seed=505, base_freq=10)

    # Periodic directional ripple waves (integer cycles for exact seamless tiling!)
    u = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[None, :]
    v = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[:, None]
    rip1 = 0.5 + 0.5 * np.sin((u * 5.0 + v * 3.0 + n1 * 0.45) * math.tau)
    rip2 = 0.5 + 0.5 * np.sin((u * -3.0 + v * 6.0 + n2 * 0.45) * math.tau)
    # Sharp bright Voronoi-like caustic ridge lines
    caustic = np.clip(1.0 - np.abs(n1 - 0.50) * 9.0, 0.0, 1.0) ** 2.1
    caustic2 = np.clip(1.0 - np.abs(n2 - 0.48) * 10.5, 0.0, 1.0) ** 2.4
    crest = np.clip((rip1 * rip2) ** 1.45, 0.0, 1.0)
    shimmer = np.clip(caustic * 0.55 + caustic2 * 0.45 + crest * 0.30, 0.0, 1.0)

    deep = np.array([0.04, 0.22, 0.44], dtype=np.float32)
    turq = np.array([0.09, 0.56, 0.72], dtype=np.float32)
    cyan = np.array([0.38, 0.86, 0.96], dtype=np.float32)
    gold_glint = np.array([0.99, 0.90, 0.62], dtype=np.float32)

    base = deep * (1.0 - n3[:, :, None]) + turq * n3[:, :, None]
    water = base * (1.0 - shimmer[:, :, None] * 0.65) + cyan * (shimmer[:, :, None] * 0.65)
    sparkle = np.clip((caustic * caustic2) * 3.4, 0.0, 1.0)[:, :, None]
    rgb = np.clip(water * (1.0 - sparkle * 0.70) + gold_glint * (sparkle * 0.70), 0.0, 1.0)

    save_dual("sacred_water", rgb, quality=92)


if __name__ == "__main__":
    build_golden_dome()
    build_lotus_pedestal()
    build_sacred_water()
    print("=== ALL 5 SHARED ARCH PBR TEXTURES GENERATED ===")
