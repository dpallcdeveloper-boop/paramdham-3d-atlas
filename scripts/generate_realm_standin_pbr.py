r"""
Paramdham 3D Atlas — Procedural Stand-In Realm PBR Texture Generator
Zero Nano Banana quota required. Produces 9 seamless 1024x1024 stand-in PBR texture sets
(+ tangent-space normal maps where relief matters), archiving untouched PNG masters in
assets-hq/ and mobile-optimized JPGs in kshar-tex/ and paramdham-tex/:

  Kshar Purush (kshar-tex/):
    - k13_war_chariot.jpg   + k13_war_chariot_nrm.jpg   (ARCH-05 · Rasatal bronze/sandstone armor, ZERO lava)
    - k13_rasatal_fort.jpg  + k13_rasatal_fort_nrm.jpg  (K13-BLDG · Rasatal red-sandstone ashlar fort, ZERO lava)
    - k8_atal_citadel.jpg   + k8_atal_citadel_nrm.jpg   (K8-BLDG · Atal ruby-obsidian Maya citadel, ZERO volcanoes)
    - k9_hataki_river.jpg                               (K9-RIVER · Vital liquid-gold Hataki River ripples)
    - k7_volcano_caldera.jpg + k7_volcano_caldera_nrm.jpg (ARCH-08 · Pruthvi-ONLY Kilauea basalt/magma caldera)

  Paramdham (paramdham-tex/):
    - pd_manek_chowk.jpg                                (PD-B3 · Inlaid ruby-marble Manek Chowk courtyard)
    - pd_pukhraj_pahar.jpg  + pd_pukhraj_pahar_nrm.jpg  (PD-B4 · Golden-topaz Pukhraj Pahar faceted cliffs)
    - pd_manik_pahar.jpg    + pd_manik_pahar_nrm.jpg    (PD-C1 · Glowing ruby Manik Pahar cliffs, ZERO lava)
    - pd_8_sagars_water.jpg                             (PD-C7 · Opalescent 8 Sagars concentric water ripples)

Run via TripoSR venv (numpy + Pillow):
  C:\Users\patel.000\tools\TripoSR\.venv\Scripts\python.exe scripts/generate_realm_standin_pbr.py
"""
import math
import os
import numpy as np
from PIL import Image

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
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


def ridged_fbm(res=SIZE, octaves=5, seed=99, base_freq=4):
    """Periodic ridged multifractal noise on [0, 1] for crystalline cliffs & magma cracks."""
    n = tileable_fbm(res, octaves=octaves, seed=seed, base_freq=base_freq)
    r = 1.0 - np.abs(n * 2.0 - 1.0)
    return np.clip(r * r, 0.0, 1.0)


def height_to_tangent_normal(height, strength=5.0):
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
    print(f"Saved {subdir}/{name_base}.jpg ({os.path.getsize(mob_path)/1024:.1f} KB) + HQ PNG")


def build_k13_war_chariot():
    """ARCH-05: Rasatal bronze & crimson-sandstone war-chariot armor plating (ZERO lava)."""
    u = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[None, :]
    v = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[:, None]

    hammer = tileable_fbm(SIZE, octaves=5, seed=1301, base_freq=8)
    patina = tileable_fbm(SIZE, octaves=4, seed=1302, base_freq=4)

    # 4 vertical armored plates with beveled seams + horizontal trim bands
    pu = (u * 4.0) % 1.0
    seam_v = np.exp(-((np.minimum(pu, 1.0 - pu)) / 0.024) ** 2)
    top_trim = np.exp(-((v - 0.10) / 0.045) ** 2)
    bot_trim = np.exp(-((v - 0.90) / 0.045) ** 2)
    mid_band = np.exp(-((v - 0.50) / 0.032) ** 2)

    # Embossed central chakra/shield medallion per panel
    dx = (pu - 0.5) * 2.0
    dy = (v - 0.5) * 2.2
    rad = np.sqrt(dx * dx + dy * dy)
    ang = np.arctan2(dy, dx)
    ring1 = np.exp(-((rad - 0.42) / 0.045) ** 2)
    ring2 = np.exp(-((rad - 0.24) / 0.035) ** 2)
    spokes = np.exp(-((rad - 0.33) / 0.09) ** 2) * (np.maximum(0.0, np.cos(ang * 8.0)) ** 3.0)
    boss = np.exp(-(rad / 0.12) ** 2)

    # Rivets along top/bottom trim edges
    rivets = (
        (np.exp(-((v - 0.14) / 0.012) ** 2) + np.exp(-((v - 0.86) / 0.012) ** 2))
        * (np.maximum(0.0, np.cos(u * math.tau * 32.0)) ** 4.0)
    )

    emboss = np.clip(ring1 + ring2 + spokes * 0.75 + boss + rivets, 0.0, 1.0)
    trim = np.clip(top_trim + bot_trim + mid_band * 0.65, 0.0, 1.0)
    height = np.clip(0.45 + 0.12 * hammer - 0.28 * seam_v + 0.26 * emboss + 0.18 * trim, 0.0, 1.0)

    bronze_dark = np.array([0.24, 0.14, 0.08], dtype=np.float32)
    bronze_warm = np.array([0.48, 0.28, 0.14], dtype=np.float32)
    crimson_trim = np.array([0.52, 0.16, 0.12], dtype=np.float32)
    gold_relief = np.array([0.86, 0.65, 0.22], dtype=np.float32)

    base = bronze_dark * (1.0 - patina[:, :, None]) + bronze_warm * patina[:, :, None]
    base *= (0.86 + 0.22 * hammer[:, :, None]) * (1.0 - 0.55 * seam_v[:, :, None])
    rgb = base * (1.0 - trim[:, :, None] * 0.65) + crimson_trim * (trim[:, :, None] * 0.65)
    rgb = np.clip(rgb * (1.0 - emboss[:, :, None] * 0.78) + gold_relief * (emboss[:, :, None] * 0.78), 0.0, 1.0)

    nrm = height_to_tangent_normal(height, strength=7.0)
    save_dual("kshar-tex", "k13_war_chariot", rgb)
    save_dual("kshar-tex", "k13_war_chariot_nrm", nrm, quality=94)


def build_k13_rasatal_fort():
    """K13-BLDG: Rasatal carved warm red-sandstone ashlar fort walls with bronze bands (ZERO lava)."""
    u = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[None, :]
    v = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[:, None]

    grain = tileable_fbm(SIZE, octaves=5, seed=1310, base_freq=8)
    strata = tileable_fbm(SIZE, octaves=4, seed=1311, base_freq=4)

    rows = 8.0
    cols = 4.0
    row_idx = np.floor(v * rows)
    rv = (v * rows) % 1.0
    ru = (u * cols + (row_idx % 2.0) * 0.5) % 1.0

    # Beveled ashlar mortar grooves
    m_h = np.minimum(rv, 1.0 - rv)
    m_v = np.minimum(ru, 1.0 - ru)
    mortar = np.clip(1.0 - np.minimum(m_h * 18.0, m_v * 22.0), 0.0, 1.0) ** 2.0

    # Structural dark-bronze band across course 4
    bronze_band = np.exp(-((v - 0.50) / 0.028) ** 2)
    studs = bronze_band * (np.maximum(0.0, np.cos(u * math.tau * 24.0)) ** 3.5)

    # Subtle per-block shade variation (periodic hash)
    block_id = np.sin(row_idx * 12.9898 + np.floor(u * cols + (row_idx % 2.0) * 0.5) % cols * 78.233) * 43758.5453
    block_var = (block_id - np.floor(block_id)).astype(np.float32)

    height = np.clip(0.62 - 0.42 * mortar + 0.14 * grain + 0.16 * bronze_band + 0.12 * studs, 0.0, 1.0)

    sand_deep = np.array([0.46, 0.19, 0.12], dtype=np.float32)
    sand_warm = np.array([0.70, 0.34, 0.21], dtype=np.float32)
    mortar_col = np.array([0.20, 0.10, 0.07], dtype=np.float32)
    bronze_col = np.array([0.34, 0.22, 0.12], dtype=np.float32)
    gold_stud = np.array([0.82, 0.62, 0.24], dtype=np.float32)

    t = np.clip(0.35 + 0.35 * block_var + 0.30 * strata, 0.0, 1.0)[:, :, None]
    stone = (sand_deep * (1.0 - t) + sand_warm * t) * (0.88 + 0.22 * grain[:, :, None])
    rgb = stone * (1.0 - mortar[:, :, None] * 0.78) + mortar_col * (mortar[:, :, None] * 0.78)
    rgb = rgb * (1.0 - bronze_band[:, :, None] * 0.85) + bronze_col * (bronze_band[:, :, None] * 0.85)
    rgb = np.clip(rgb * (1.0 - studs[:, :, None] * 0.75) + gold_stud * (studs[:, :, None] * 0.75), 0.0, 1.0)

    nrm = height_to_tangent_normal(height, strength=7.2)
    save_dual("kshar-tex", "k13_rasatal_fort", rgb)
    save_dual("kshar-tex", "k13_rasatal_fort_nrm", nrm, quality=94)


def build_k8_atal_citadel():
    """K8-BLDG: Atal Lok opulent ruby-obsidian & gold filigree Maya citadel (ZERO volcanoes/lava)."""
    u = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[None, :]
    v = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[:, None]

    vein = tileable_fbm(SIZE, octaves=5, seed=801, base_freq=5)
    cu = (u * 4.0) % 1.0
    cv = (v * 4.0) % 1.0

    # Inlaid geometric diamond & cusped palace arch filigree
    d_dia = np.abs(cu - 0.5) + np.abs(cv - 0.5)
    filigree_dia = np.exp(-((d_dia - 0.34) / 0.026) ** 2)
    filigree_inner = np.exp(-((d_dia - 0.17) / 0.022) ** 2)
    border = np.exp(-((np.minimum(np.minimum(cu, 1.0 - cu), np.minimum(cv, 1.0 - cv))) / 0.025) ** 2)
    gem_center = np.exp(-(d_dia / 0.11) ** 2)

    gold_mask = np.clip(filigree_dia + filigree_inner * 0.85 + border * 0.9, 0.0, 1.0)
    height = np.clip(0.32 + 0.14 * vein + 0.36 * gold_mask + 0.28 * gem_center, 0.0, 1.0)

    obsidian = np.array([0.14, 0.04, 0.09], dtype=np.float32)
    ruby_stone = np.array([0.44, 0.07, 0.20], dtype=np.float32)
    amethyst_gem = np.array([0.66, 0.22, 0.68], dtype=np.float32)
    gold_inlay = np.array([0.88, 0.69, 0.24], dtype=np.float32)

    base = obsidian * (1.0 - vein[:, :, None]) + ruby_stone * vein[:, :, None]
    rgb = base * (1.0 - gem_center[:, :, None] * 0.72) + amethyst_gem * (gem_center[:, :, None] * 0.72)
    rgb = np.clip(rgb * (1.0 - gold_mask[:, :, None] * 0.85) + gold_inlay * (gold_mask[:, :, None] * 0.85), 0.0, 1.0)

    nrm = height_to_tangent_normal(height, strength=6.5)
    save_dual("kshar-tex", "k8_atal_citadel", rgb)
    save_dual("kshar-tex", "k8_atal_citadel_nrm", nrm, quality=94)


def build_k9_hataki_river():
    """K9-RIVER: Vital Lok sacred liquid-gold Hataki River shimmering ripples."""
    n1 = tileable_fbm(SIZE, octaves=5, seed=901, base_freq=4)
    n2 = tileable_fbm(SIZE, octaves=5, seed=902, base_freq=7)
    u = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[None, :]
    v = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[:, None]

    flow1 = 0.5 + 0.5 * np.sin((u * 3.0 + v * 6.0 + n1 * 0.55) * math.tau)
    flow2 = 0.5 + 0.5 * np.sin((u * -4.0 + v * 5.0 + n2 * 0.50) * math.tau)
    caustic = np.clip(1.0 - np.abs(n1 - 0.50) * 8.5, 0.0, 1.0) ** 2.0
    shimmer = np.clip(flow1 * flow2 * 0.65 + caustic * 0.55, 0.0, 1.0)

    deep_amber = np.array([0.48, 0.21, 0.04], dtype=np.float32)
    molten_gold = np.array([0.88, 0.58, 0.10], dtype=np.float32)
    bright_gold = np.array([0.99, 0.88, 0.42], dtype=np.float32)

    base = deep_amber * (1.0 - n2[:, :, None]) + molten_gold * n2[:, :, None]
    rgb = np.clip(base * (1.0 - shimmer[:, :, None] * 0.72) + bright_gold * (shimmer[:, :, None] * 0.72), 0.0, 1.0)
    save_dual("kshar-tex", "k9_hataki_river", rgb)


def build_k7_volcano_caldera():
    """ARCH-08: Pruthvi-ONLY Kilauea jagged basalt caldera with incandescent magma veins."""
    cracks1 = ridged_fbm(SIZE, octaves=5, seed=701, base_freq=5)
    cracks2 = ridged_fbm(SIZE, octaves=4, seed=702, base_freq=9)
    rock = tileable_fbm(SIZE, octaves=5, seed=703, base_freq=8)

    # Sharp incandescent magma fissures nestled deep inside dark basalt crust
    magma = np.clip((cracks1 * 0.7 + cracks2 * 0.3 - 0.62) * 3.8, 0.0, 1.0) ** 1.6
    core_hot = np.clip((magma - 0.55) * 2.4, 0.0, 1.0)
    height = np.clip(0.55 * rock + 0.35 * (1.0 - magma) - 0.20 * cracks2, 0.0, 1.0)

    basalt_dark = np.array([0.08, 0.08, 0.09], dtype=np.float32)
    basalt_mid = np.array([0.22, 0.20, 0.19], dtype=np.float32)
    lava_red = np.array([0.85, 0.22, 0.04], dtype=np.float32)
    lava_gold = np.array([0.99, 0.78, 0.22], dtype=np.float32)

    crust = basalt_dark * (1.0 - rock[:, :, None]) + basalt_mid * rock[:, :, None]
    lava = lava_red * (1.0 - core_hot[:, :, None]) + lava_gold * core_hot[:, :, None]
    rgb = np.clip(crust * (1.0 - magma[:, :, None]) + lava * magma[:, :, None], 0.0, 1.0)

    nrm = height_to_tangent_normal(height, strength=8.0)
    save_dual("kshar-tex", "k7_volcano_caldera", rgb)
    save_dual("kshar-tex", "k7_volcano_caldera_nrm", nrm, quality=94)


def build_pd_manek_chowk():
    """PD-B3: Paramdham inlaid crimson-ruby & white-marble Manek Chowk courtyard pavement."""
    u = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[None, :]
    v = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[:, None]

    vein = tileable_fbm(SIZE, octaves=5, seed=310, base_freq=5)
    tu = (u * 4.0) % 1.0
    tv = (v * 4.0) % 1.0
    ci = (np.floor(u * 4.0) + np.floor(v * 4.0)) % 2.0

    d_center = np.abs(tu - 0.5) + np.abs(tv - 0.5)
    ruby_inlay = np.clip(1.0 - np.maximum(0.0, (d_center - 0.24) * 18.0), 0.0, 1.0)
    gold_trim = np.exp(-((d_center - 0.26) / 0.022) ** 2) + np.exp(-((np.minimum(np.minimum(tu, 1.0 - tu), np.minimum(tv, 1.0 - tv))) / 0.022) ** 2)
    gold_trim = np.clip(gold_trim, 0.0, 1.0)

    ivory = np.array([0.92, 0.89, 0.85], dtype=np.float32)
    rose_marble = np.array([0.84, 0.75, 0.76], dtype=np.float32)
    ruby_tile = np.array([0.62, 0.10, 0.24], dtype=np.float32)
    gold = np.array([0.86, 0.68, 0.24], dtype=np.float32)

    marble = (ivory * (1.0 - ci[:, :, None] * 0.45) + rose_marble * (ci[:, :, None] * 0.45)) * (0.91 + 0.13 * vein[:, :, None])
    rgb = marble * (1.0 - ruby_inlay[:, :, None] * 0.85) + (ruby_tile * (0.85 + 0.25 * vein[:, :, None])) * (ruby_inlay[:, :, None] * 0.85)
    rgb = np.clip(rgb * (1.0 - gold_trim[:, :, None] * 0.88) + gold * (gold_trim[:, :, None] * 0.88), 0.0, 1.0)
    save_dual("paramdham-tex", "pd_manek_chowk", rgb)


def build_pd_pukhraj_pahar():
    """PD-B4: Paramdham luminous golden-topaz faceted Pukhraj Pahar cliff texture."""
    strata = tileable_fbm(SIZE, octaves=5, seed=320, base_freq=5)
    ridges = ridged_fbm(SIZE, octaves=5, seed=321, base_freq=6)
    v = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[:, None]

    band = 0.5 + 0.5 * np.sin((v * 10.0 + strata * 1.4) * math.tau)
    height = np.clip(0.45 * ridges + 0.35 * strata + 0.20 * band, 0.0, 1.0)

    ochre_shadow = np.array([0.46, 0.30, 0.10], dtype=np.float32)
    topaz_mid = np.array([0.84, 0.60, 0.18], dtype=np.float32)
    topaz_glint = np.array([0.98, 0.88, 0.54], dtype=np.float32)

    t1 = np.clip(height * 1.25, 0.0, 1.0)[:, :, None]
    t2 = np.clip((ridges - 0.58) * 2.4, 0.0, 1.0)[:, :, None]
    rgb = ochre_shadow * (1.0 - t1) + topaz_mid * t1
    rgb = np.clip(rgb * (1.0 - t2 * 0.65) + topaz_glint * (t2 * 0.65), 0.0, 1.0)

    nrm = height_to_tangent_normal(height, strength=7.5)
    save_dual("paramdham-tex", "pd_pukhraj_pahar", rgb)
    save_dual("paramdham-tex", "pd_pukhraj_pahar_nrm", nrm, quality=94)


def build_pd_manik_pahar():
    """PD-C1: Paramdham glowing crimson-ruby faceted Manik Pahar cliff texture (jewel radiance, ZERO lava)."""
    strata = tileable_fbm(SIZE, octaves=5, seed=330, base_freq=5)
    ridges = ridged_fbm(SIZE, octaves=5, seed=331, base_freq=6)
    v = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[:, None]

    band = 0.5 + 0.5 * np.sin((v * 9.0 + strata * 1.3) * math.tau)
    height = np.clip(0.48 * ridges + 0.32 * strata + 0.20 * band, 0.0, 1.0)

    garnet_deep = np.array([0.28, 0.06, 0.13], dtype=np.float32)
    ruby_mid = np.array([0.66, 0.14, 0.28], dtype=np.float32)
    ruby_facet = np.array([0.94, 0.54, 0.66], dtype=np.float32)

    t1 = np.clip(height * 1.25, 0.0, 1.0)[:, :, None]
    t2 = np.clip((ridges - 0.60) * 2.5, 0.0, 1.0)[:, :, None]
    rgb = garnet_deep * (1.0 - t1) + ruby_mid * t1
    rgb = np.clip(rgb * (1.0 - t2 * 0.62) + ruby_facet * (t2 * 0.62), 0.0, 1.0)

    nrm = height_to_tangent_normal(height, strength=7.5)
    save_dual("paramdham-tex", "pd_manik_pahar", rgb)
    save_dual("paramdham-tex", "pd_manik_pahar_nrm", nrm, quality=94)


def build_pd_8_sagars_water():
    """PD-C7: Paramdham opalescent pearl-turquoise & golden-noor 8 Sagars concentric water ripples."""
    n1 = tileable_fbm(SIZE, octaves=5, seed=340, base_freq=4)
    n2 = tileable_fbm(SIZE, octaves=5, seed=341, base_freq=7)
    u = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[None, :]
    v = np.linspace(0.0, 1.0, SIZE, endpoint=False, dtype=np.float32)[:, None]

    rip1 = 0.5 + 0.5 * np.sin((u * 6.0 + v * 4.0 + n1 * 0.42) * math.tau)
    rip2 = 0.5 + 0.5 * np.sin((u * -4.0 + v * 6.0 + n2 * 0.42) * math.tau)
    caustic = np.clip(1.0 - np.abs(n1 - 0.50) * 9.5, 0.0, 1.0) ** 2.0
    shimmer = np.clip((rip1 * rip2) ** 1.35 * 0.55 + caustic * 0.55, 0.0, 1.0)

    # Neutral bright opalescent tint so per-Sagar s.hex color multiplies cleanly in Three.js!
    pearl_deep = np.array([0.52, 0.66, 0.78], dtype=np.float32)
    pearl_mid = np.array([0.76, 0.88, 0.95], dtype=np.float32)
    noor_crest = np.array([0.99, 0.97, 0.88], dtype=np.float32)

    base = pearl_deep * (1.0 - n2[:, :, None]) + pearl_mid * n2[:, :, None]
    rgb = np.clip(base * (1.0 - shimmer[:, :, None] * 0.65) + noor_crest * (shimmer[:, :, None] * 0.65), 0.0, 1.0)
    save_dual("paramdham-tex", "pd_8_sagars_water", rgb)


if __name__ == "__main__":
    build_k13_war_chariot()
    build_k13_rasatal_fort()
    build_k8_atal_citadel()
    build_k9_hataki_river()
    build_k7_volcano_caldera()
    build_pd_manek_chowk()
    build_pd_pukhraj_pahar()
    build_pd_manik_pahar()
    build_pd_8_sagars_water()
    print("=== ALL 9 REALM STAND-IN PBR TEXTURE SETS GENERATED ===")
