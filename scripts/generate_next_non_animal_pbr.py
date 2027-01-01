r"""
Paramdham 3D Atlas — Next Non-Animal Procedural Stand-In PBR Texture Batch
Zero Nano Banana quota required; zero fauna/animal files touched.
Generates 12 seamless 1024x1024 architectural, mandala & water PBR textures
(+ tangent-space normal maps where relief matters), archiving PNG masters in
assets-hq/ and mobile-optimized JPGs in paramdham-tex/ and kshar-tex/:

  Paramdham Hero Palace Floors & Facades (paramdham-tex/):
    - rm_exterior_facade.jpg   + rm_exterior_facade_nrm.jpg   (PD-A0 · 201-faceted ivory-ruby-gold Rangmahal facade)
    - rm_bhom02_bhulavani.jpg  + rm_bhom02_bhulavani_nrm.jpg  (PD-A2 · 12,000-mirror crystalline Bhulavani mosaic)

  Kshar Purush Saptadweepa & Palaces (kshar-tex/):
    - k7_pruthvi_earth.jpg                                    (K7-HEAD · Saptadweepa 7 concentric islands & Meru)
    - k2_tap_ashram.jpg        + k2_tap_ashram_nrm.jpg        (K2-BLDG · Sandstone Tapasvi ashram masonry)
    - k3_jan_pavilions.jpg     + k3_jan_pavilions_nrm.jpg     (K3-BLDG · Pearl-white Sanakadi wisdom marble)
    - k4_mahar_city.jpg        + k4_mahar_city_nrm.jpg        (K4-BLDG · Dharmaraj golden court colonnade)
    - k5_amaravati.jpg         + k5_amaravati_nrm.jpg         (K5-BLDG · Indrapuri Amaravati golden palace)
    - k10_sutal_palace.jpg     + k10_sutal_palace_nrm.jpg     (K10-BLDG · King Bali emerald-gold palace)
    - k11_maya_sabha.jpg       + k11_maya_sabha_nrm.jpg       (K11-BLDG · Mayasura 3-metal Tripura citadel)
    - k12_mahatal_cavern.jpg   + k12_mahatal_cavern_nrm.jpg   (K12-BLDG · Subterranean emerald cavern arches)
    - k14_patal_palace.jpg     + k14_patal_palace_nrm.jpg     (K14-BLDG · Bioluminescent diamond-gem Naga palace)
    - k15_ksheera_sagar.jpg                                   (K15-RIVER · Luminous Ksheera-Sagar milk-ocean waves)

Run via TripoSR venv:
  C:\Users\patel.000\tools\TripoSR\.venv\Scripts\python.exe scripts/generate_next_non_animal_pbr.py
"""
import math
import os
import numpy as np
from PIL import Image

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIZE = 1024


def tileable_fbm(res=SIZE, octaves=5, seed=42, base_freq=4):
    rng = np.random.default_rng(seed)
    acc = np.zeros((res, res), dtype=np.float32)
    amp = 0.5
    norm = 0.0
    for o in range(octaves):
        freq = base_freq * (2 ** o)
        grid = rng.random((freq, freq), dtype=np.float32)
        ys = np.linspace(0, freq, res, endpoint=False, dtype=np.float32)
        xs = np.linspace(0, freq, res, endpoint=False, dtype=np.float32)
        yi = np.floor(ys).astype(np.int32) % freq
        xi = np.floor(xs).astype(np.int32) % freq
        yf = ys - np.floor(ys)
        xf = xs - np.floor(xs)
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


def height_to_tangent_normal(height, strength=6.0):
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * strength
    nx, ny, nz = -dx, -dy, np.ones_like(height, dtype=np.float32)
    nlen = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    return np.stack([
        (nx / nlen) * 0.5 + 0.5,
        (ny / nlen) * 0.5 + 0.5,
        (nz / nlen) * 0.5 + 0.5,
    ], axis=-1).astype(np.float32)


def save_dual(subdir, name_base, rgb_float, quality=92):
    out_dir = os.path.join(REPO_ROOT, subdir)
    hq_dir = os.path.join(REPO_ROOT, "assets-hq", subdir)
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(hq_dir, exist_ok=True)
    u8 = np.clip(rgb_float * 255.0, 0, 255).astype(np.uint8)
    img = Image.fromarray(u8, mode="RGB")
    hq_path = os.path.join(hq_dir, f"{name_base}.png")
    mob_path = os.path.join(out_dir, f"{name_base}.jpg")
    img.save(hq_path, format="PNG")
    img.save(mob_path, format="JPEG", quality=quality, optimize=True)
    print(f"Saved {subdir}/{name_base}.jpg ({os.path.getsize(mob_path)/1024:.1f} KB)")


def build_palace_facade(subdir, name_base, seed, cols, rows, wall_a, wall_b, arch_fill, trim_col, nrm_strength=6.8):
    """Reusable Indian palace arcade elevation (pointed Mughal/Rajasthani jharokha arches + cornice)."""
    u = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[None, :]
    v = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[:, None]
    vein = tileable_fbm(SIZE, octaves=5, seed=seed, base_freq=6)

    cu = (u * cols) % 1.0
    cv = 1.0 - ((v * rows) % 1.0)

    # Pointed arch alcove centered in each bay
    dx = np.abs(cu - 0.5) * 2.0
    arch_top = 0.78 - 0.34 * (dx ** 1.35)
    in_arch = ((cv > 0.16) & (cv < arch_top) & (dx < 0.62)).astype(np.float32)
    arch_rim = np.exp(-((np.abs(cv - arch_top)) / 0.032) ** 2) * (dx < 0.66).astype(np.float32)
    pillar = np.exp(-((np.minimum(cu, 1.0 - cu)) / 0.055) ** 2)
    cornice = np.exp(-((cv - 0.94) / 0.035) ** 2) + np.exp(-((cv - 0.06) / 0.035) ** 2)
    trim = np.clip(arch_rim + cornice * 0.9 + pillar * 0.55, 0.0, 1.0)

    height = np.clip(0.56 - 0.38 * in_arch + 0.24 * trim + 0.08 * vein, 0.0, 1.0)
    wall = (wall_a * (1.0 - vein[:, :, None]) + wall_b * vein[:, :, None])
    rgb = wall * (1.0 - in_arch[:, :, None] * 0.85) + arch_fill * (in_arch[:, :, None] * 0.85)
    rgb = np.clip(rgb * (1.0 - trim[:, :, None] * 0.82) + trim_col * (trim[:, :, None] * 0.82), 0.0, 1.0)

    nrm = height_to_tangent_normal(height, strength=nrm_strength)
    save_dual(subdir, name_base, rgb)
    save_dual(subdir, f"{name_base}_nrm", nrm, quality=94)


def build_rm_exterior_facade():
    """PD-A0: Shri Rangmahal 201-faceted ivory-ruby-gold palace arcade facade."""
    build_palace_facade(
        "paramdham-tex", "rm_exterior_facade", seed=401, cols=6.0, rows=2.0,
        wall_a=np.array([0.93, 0.90, 0.84], dtype=np.float32),
        wall_b=np.array([0.84, 0.77, 0.70], dtype=np.float32),
        arch_fill=np.array([0.56, 0.11, 0.18], dtype=np.float32),
        trim_col=np.array([0.88, 0.69, 0.24], dtype=np.float32),
    )


def build_rm_bhom02_bhulavani():
    """PD-A2: Bhom 2 Bhulavani 12,000-mirror crystalline labyrinth mosaic."""
    u = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[None, :]
    v = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[:, None]
    shimmer = tileable_fbm(SIZE, octaves=5, seed=402, base_freq=8)

    cu = (u * 8.0) % 1.0
    cv = (v * 8.0) % 1.0
    d = np.abs(cu - 0.5) + np.abs(cv - 0.5)
    bevel = np.exp(-((d - 0.42) / 0.032) ** 2) + np.exp(-((np.minimum(np.minimum(cu, 1.0 - cu), np.minimum(cv, 1.0 - cv))) / 0.025) ** 2)
    bevel = np.clip(bevel, 0.0, 1.0)
    mirror_facet = np.clip(1.0 - d * 1.6, 0.0, 1.0)

    ice = np.array([0.74, 0.90, 0.98], dtype=np.float32)
    diamond = np.array([0.96, 0.98, 1.00], dtype=np.float32)
    sapphire = np.array([0.16, 0.42, 0.74], dtype=np.float32)
    gold = np.array([0.88, 0.72, 0.28], dtype=np.float32)

    base = sapphire * (1.0 - mirror_facet[:, :, None]) + ice * mirror_facet[:, :, None]
    base = base * (1.0 - shimmer[:, :, None] * 0.45) + diamond * (shimmer[:, :, None] * 0.45)
    rgb = np.clip(base * (1.0 - bevel[:, :, None] * 0.75) + gold * (bevel[:, :, None] * 0.75), 0.0, 1.0)

    height = np.clip(0.35 + 0.35 * mirror_facet + 0.28 * bevel, 0.0, 1.0)
    nrm = height_to_tangent_normal(height, strength=6.5)
    save_dual("paramdham-tex", "rm_bhom02_bhulavani", rgb)
    save_dual("paramdham-tex", "rm_bhom02_bhulavani_nrm", nrm, quality=94)


def build_k7_pruthvi_earth():
    """K7-HEAD: Top-down circular mandala of Saptadweepa (7 concentric islands & oceans) + Golden Mount Meru."""
    y, x = np.mgrid[0:SIZE, 0:SIZE].astype(np.float32)
    cx = (x / SIZE) * 2.0 - 1.0
    cy = (y / SIZE) * 2.0 - 1.0
    r = np.sqrt(cx * cx + cy * cy)
    ang = np.arctan2(cy, cx)
    noise = tileable_fbm(SIZE, octaves=5, seed=707, base_freq=6)

    # Deep obsidian-indigo cosmos outside r=0.95
    rgb = np.zeros((SIZE, SIZE, 3), dtype=np.float32)
    rgb[:] = np.array([0.02, 0.03, 0.07], dtype=np.float32)

    # 7 alternating emerald-gold islands & sapphire/milk/jewel oceans inside r <= 0.94
    ring_r = r + (noise - 0.5) * 0.025
    wave = np.sin(ring_r * math.pi * 14.0)
    is_land = (wave >= 0.0) & (r <= 0.94)
    is_ocean = (wave < 0.0) & (r <= 0.94)

    land_col = np.array([0.16, 0.52, 0.28], dtype=np.float32) * (0.75 + 0.45 * noise[:, :, None])
    gold_coast = np.array([0.85, 0.68, 0.24], dtype=np.float32)
    coast = np.exp(-((wave) / 0.14) ** 2)[:, :, None] * (r <= 0.94)[:, :, None]
    ocean_col = np.array([0.07, 0.34, 0.64], dtype=np.float32) * (0.78 + 0.35 * noise[:, :, None])

    rgb = np.where(is_ocean[:, :, None], ocean_col, rgb)
    rgb = np.where(is_land[:, :, None], land_col, rgb)
    rgb = np.clip(rgb * (1.0 - coast * 0.65) + gold_coast * (coast * 0.65), 0.0, 1.0)

    # Golden Mount Meru lotus-summit at center (r < 0.14)
    meru = np.exp(-(r / 0.11) ** 2) * (0.85 + 0.15 * np.cos(ang * 8.0))
    meru_col = np.array([0.99, 0.84, 0.34], dtype=np.float32)
    rgb = np.clip(rgb * (1.0 - meru[:, :, None]) + meru_col * meru[:, :, None], 0.0, 1.0)

    # Outer golden mandala border ring
    rim = np.exp(-((r - 0.94) / 0.014) ** 2)[:, :, None]
    rgb = np.clip(rgb * (1.0 - rim) + gold_coast * rim, 0.0, 1.0)
    save_dual("kshar-tex", "k7_pruthvi_earth", rgb)


def build_kshar_palaces():
    """K2, K3, K4, K5, K10, K11, K12, K14 palace/cavern facades + K15 Ksheera-Sagar."""
    # K2 Tap Lok — warm sandstone hermitage ashram
    build_palace_facade(
        "kshar-tex", "k2_tap_ashram", seed=201, cols=4.0, rows=2.0,
        wall_a=np.array([0.74, 0.56, 0.36], dtype=np.float32),
        wall_b=np.array([0.58, 0.41, 0.24], dtype=np.float32),
        arch_fill=np.array([0.28, 0.17, 0.09], dtype=np.float32),
        trim_col=np.array([0.86, 0.68, 0.30], dtype=np.float32),
    )
    # K3 Jan Lok — pearl-white Sanakadi wisdom marble pavilions
    build_palace_facade(
        "kshar-tex", "k3_jan_pavilions", seed=301, cols=5.0, rows=2.0,
        wall_a=np.array([0.93, 0.94, 0.96], dtype=np.float32),
        wall_b=np.array([0.80, 0.84, 0.90], dtype=np.float32),
        arch_fill=np.array([0.22, 0.36, 0.56], dtype=np.float32),
        trim_col=np.array([0.84, 0.74, 0.42], dtype=np.float32),
    )
    # K4 Mahar Lok — Dharmaraj's golden dharma court
    build_palace_facade(
        "kshar-tex", "k4_mahar_city", seed=404, cols=5.0, rows=2.0,
        wall_a=np.array([0.84, 0.66, 0.24], dtype=np.float32),
        wall_b=np.array([0.66, 0.46, 0.14], dtype=np.float32),
        arch_fill=np.array([0.36, 0.20, 0.06], dtype=np.float32),
        trim_col=np.array([0.97, 0.86, 0.48], dtype=np.float32),
    )
    # K5 Svar Lok — Amaravati celestial golden-ivory palace
    build_palace_facade(
        "kshar-tex", "k5_amaravati", seed=505, cols=6.0, rows=2.0,
        wall_a=np.array([0.92, 0.80, 0.44], dtype=np.float32),
        wall_b=np.array([0.78, 0.62, 0.24], dtype=np.float32),
        arch_fill=np.array([0.14, 0.40, 0.52], dtype=np.float32),
        trim_col=np.array([0.98, 0.88, 0.56], dtype=np.float32),
    )
    # K10 Sutal Lok — King Bali emerald-gold garden palace
    build_palace_facade(
        "kshar-tex", "k10_sutal_palace", seed=1010, cols=5.0, rows=2.0,
        wall_a=np.array([0.14, 0.46, 0.34], dtype=np.float32),
        wall_b=np.array([0.08, 0.32, 0.24], dtype=np.float32),
        arch_fill=np.array([0.06, 0.20, 0.16], dtype=np.float32),
        trim_col=np.array([0.90, 0.72, 0.24], dtype=np.float32),
    )
    # K11 Talatal Lok — Mayasura 3-metal Tripura citadel (gold, silver, dark iron)
    build_palace_facade(
        "kshar-tex", "k11_maya_sabha", seed=1111, cols=5.0, rows=3.0,
        wall_a=np.array([0.24, 0.30, 0.40], dtype=np.float32),
        wall_b=np.array([0.52, 0.58, 0.66], dtype=np.float32),
        arch_fill=np.array([0.08, 0.18, 0.32], dtype=np.float32),
        trim_col=np.array([0.86, 0.68, 0.24], dtype=np.float32),
    )
    # K12 Mahatal Lok — subterranean emerald-jade serpent cavern arches
    build_palace_facade(
        "kshar-tex", "k12_mahatal_cavern", seed=1212, cols=4.0, rows=2.0,
        wall_a=np.array([0.08, 0.36, 0.32], dtype=np.float32),
        wall_b=np.array([0.04, 0.20, 0.22], dtype=np.float32),
        arch_fill=np.array([0.03, 0.14, 0.16], dtype=np.float32),
        trim_col=np.array([0.22, 0.80, 0.70], dtype=np.float32),
    )
    # K14 Patal Lok — bioluminescent diamond-amethyst-sapphire Nagalok palace
    build_palace_facade(
        "kshar-tex", "k14_patal_palace", seed=1414, cols=6.0, rows=2.0,
        wall_a=np.array([0.20, 0.14, 0.44], dtype=np.float32),
        wall_b=np.array([0.38, 0.18, 0.56], dtype=np.float32),
        arch_fill=np.array([0.10, 0.26, 0.58], dtype=np.float32),
        trim_col=np.array([0.62, 0.86, 0.98], dtype=np.float32),
    )

    # K15 Ksheera-Sagar — luminous cosmic milk-ocean waves
    n1 = tileable_fbm(SIZE, octaves=5, seed=1515, base_freq=4)
    n2 = tileable_fbm(SIZE, octaves=5, seed=1516, base_freq=7)
    u = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[None, :]
    v = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[:, None]
    w1 = 0.5 + 0.5 * np.sin((u * 4.0 + v * 5.0 + n1 * 0.45) * math.tau)
    w2 = 0.5 + 0.5 * np.sin((u * -3.0 + v * 6.0 + n2 * 0.40) * math.tau)
    crest = np.clip((w1 * w2) ** 1.3, 0.0, 1.0)
    milk_deep = np.array([0.42, 0.68, 0.86], dtype=np.float32)
    milk_mid = np.array([0.82, 0.92, 0.98], dtype=np.float32)
    milk_foam = np.array([0.99, 0.99, 1.00], dtype=np.float32)
    base = milk_deep * (1.0 - n1[:, :, None]) + milk_mid * n1[:, :, None]
    rgb = np.clip(base * (1.0 - crest[:, :, None] * 0.72) + milk_foam * (crest[:, :, None] * 0.72), 0.0, 1.0)
    save_dual("kshar-tex", "k15_ksheera_sagar", rgb)


if __name__ == "__main__":
    build_rm_exterior_facade()
    build_rm_bhom02_bhulavani()
    build_k7_pruthvi_earth()
    build_kshar_palaces()
    print("=== ALL 12 NEXT NON-ANIMAL STAND-IN PBR TEXTURE SETS GENERATED ===")
