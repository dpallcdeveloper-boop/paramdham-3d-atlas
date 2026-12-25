/* ============================================================================
 * Paramdham 2D Architectural Vector Atlas & 10-Bhom Elevation Engine
 * Grounded in Paramdham Patdarshan (Naksha 1–108) & paramdham_spec.md
 * Authentic Orientation:
 *   Top = पश्चिम (West), Bottom = पूर्व (East),
 *   Left = दक्षिण (South), Right = उत्तर (North)
 * ============================================================================ */
(function (global) {
  'use strict';

  function lbl(lang, hi, en) {
    if (lang === 'hi') return hi;
    if (lang === 'en') return en;
    return `${hi} · ${en}`;
  }

  function shortLbl2D(lang, hi, en) {
    if (lang === 'hi') return hi;
    if (lang === 'en') return en;
    return `${hi} (${en})`;
  }

  function getPalette(printLight) {
    if (printLight) {
      return {
        bg: '#f8fafc',
        bgInner: '#ffffff',
        ink: '#0f172a',
        inkMuted: '#475569',
        inkSubtle: '#64748b',
        accent: '#1d4ed8',
        accentSoft: 'rgba(29, 78, 216, 0.14)',
        grid: 'rgba(15, 23, 42, 0.10)',
        ringStroke: 'rgba(30, 41, 59, 0.45)',
        panelFill: '#f1f5f9',
        panelStroke: '#cbd5e1',
        highlight: '#0284c7',
        badgeBg: 'rgba(255, 255, 255, 0.92)',
        badgeBorder: '#94a3b8',
        water: '#0284c7',
        waterLight: '#7dd3fc',
        gold: '#b45309',
        goldFill: '#fef3c7',
        ruby: '#be123c',
        rubyFill: '#ffe4e6',
        forest: '#15803d',
        forestFill: '#dcfce7',
        gardenFill: '#ecfdf5',
        pukhrajFill: '#fef08a',
        pukhrajStroke: '#a16207',
        rangFill: '#fff7ed',
        rangStroke: '#9a3412'
      };
    }
    return {
      bg: '#05080f',
      bgInner: '#0a101c',
      ink: '#f1f5f9',
      inkMuted: '#cbd5e1',
      inkSubtle: '#94a3b8',
      accent: '#38bdf8',
      accentSoft: 'rgba(56, 189, 248, 0.18)',
      grid: 'rgba(148, 163, 184, 0.12)',
      ringStroke: 'rgba(148, 163, 184, 0.36)',
      panelFill: '#0f1728',
      panelStroke: '#334155',
      highlight: '#38bdf8',
      badgeBg: 'rgba(10, 16, 28, 0.88)',
      badgeBorder: '#334155',
      water: '#0284c7',
      waterLight: '#38bdf8',
      gold: '#f59e0b',
      goldFill: 'rgba(245, 158, 11, 0.20)',
      ruby: '#e11d48',
      rubyFill: 'rgba(225, 29, 72, 0.24)',
      forest: '#16a34a',
      forestFill: 'rgba(22, 163, 74, 0.22)',
      gardenFill: 'rgba(34, 197, 94, 0.16)',
      pukhrajFill: 'rgba(234, 179, 8, 0.26)',
      pukhrajStroke: '#fbbf24',
      rangFill: 'rgba(239, 68, 68, 0.20)',
      rangStroke: '#f87171'
    };
  }

  function drawPill(ctx, x, y, text, pal, opts) {
    const o = opts || {};
    ctx.save();
    ctx.font = o.font || '600 10.5px Inter, Noto Sans Devanagari, sans-serif';
    const padX = o.padX || 6;
    const h = o.height || 18;
    const w = ctx.measureText(text).width + padX * 2;
    const rx = x - w / 2;
    const ry = y - h / 2;
    ctx.fillStyle = o.bg || pal.badgeBg;
    ctx.strokeStyle = o.border || pal.badgeBorder;
    ctx.lineWidth = o.lineWidth || 1;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(rx, ry, w, h, 5);
    else ctx.rect(rx, ry, w, h);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = o.color || pal.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawCompassRose(ctx, cx, cy, radius, pal, lang) {
    ctx.save();
    ctx.translate(cx, cy);

    // Outer circle
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = pal.badgeBg;
    ctx.fill();
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Inner crosshairs
    ctx.strokeStyle = pal.ringStroke;
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -radius * 0.72, Math.sin(a) * -radius * 0.72);
      ctx.lineTo(Math.cos(a) * radius * 0.72, Math.sin(a) * radius * 0.72);
      ctx.stroke();
    }

    // Cardinal pointers (Top = West, Bottom = East, Left = South, Right = North)
    const dirs = [
      { a: -Math.PI / 2, hi: 'प', en: 'W', primary: true },
      { a: Math.PI / 2, hi: 'पू', en: 'E', primary: false },
      { a: Math.PI, hi: 'द', en: 'S', primary: false },
      { a: 0, hi: 'उ', en: 'N', primary: false }
    ];
    dirs.forEach((d) => {
      ctx.save();
      ctx.rotate(d.a);
      ctx.beginPath();
      ctx.moveTo(radius * 0.68, 0);
      ctx.lineTo(0, -radius * 0.14);
      ctx.lineTo(0, radius * 0.14);
      ctx.closePath();
      ctx.fillStyle = d.primary ? pal.accent : pal.inkSubtle;
      ctx.fill();
      ctx.restore();

      const lx = Math.cos(d.a) * (radius + 11);
      const ly = Math.sin(d.a) * (radius + 11);
      ctx.fillStyle = d.primary ? pal.accent : pal.ink;
      ctx.font = '700 9.5px Inter, Noto Sans Devanagari, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const txt = lang === 'hi' ? d.hi : lang === 'en' ? d.en : `${d.hi}/${d.en}`;
      ctx.fillText(txt, lx, ly);
    });

    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = pal.accent;
    ctx.fill();
    ctx.restore();
  }

  function drawGridAxes(ctx, halfSpan, pal) {
    ctx.save();
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    // Cardinal & Intercardinal axes
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.setLineDash(i % 2 === 0 ? [] : [5, 5]);
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * halfSpan, Math.sin(a) * halfSpan);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // Subtle reference grid
    const step = 100;
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 0.6;
    for (let v = -halfSpan; v <= halfSpan; v += step) {
      if (v === 0) continue;
      ctx.beginPath();
      ctx.moveTo(v, -halfSpan);
      ctx.lineTo(v, halfSpan);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-halfSpan, v);
      ctx.lineTo(halfSpan, v);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ==========================================================================
  // VIEW 1: 25 PAKSH & 7 PARIKRAMA RADIAL MAP (Naksha 1 & 108)
  // Authentic compass: Top = West (-Y), Bottom = East (+Y), Left = South (-X), Right = North (+X)
  // ==========================================================================
  function renderFullMap(ctx, opts) {
    const { pal, layers, lang, selectedId, sagars, hitRegions } = opts;
    const R = {
      ring7Out: 430,
      ring7Zam: 365,
      ring6: 332,
      ring5: 300,
      ring4Out: 274,
      ring4Manik: 242,
      ring3: 204,
      ring2: 146,
      ring1: 62
    };

    if (layers.grid) drawGridAxes(ctx, 480, pal);

    // RING 7: 8 Sagars & 8 Zameens (Badi Raang — 14,40,00,000 Bhom)
    // Angle mapping in canvas 2D (0 = Right/North, 90 = Bottom/East, 180 = Left/South, 270 = Top/West)
    // Note: matches SAGARS a0/a1 verbatim!
    sagars.forEach((s) => {
      const a0 = (s.a0 * Math.PI) / 180;
      const a1 = (s.a1 * Math.PI) / 180;
      const mid = (a0 + a1) / 2;
      const hexStr = '#' + s.hex.toString(16).padStart(6, '0');
      const isSel = selectedId === s.id || selectedId === 'parikrama-7';

      // Ocean Sector
      ctx.beginPath();
      ctx.arc(0, 0, R.ring7Out, a0, a1);
      ctx.arc(0, 0, R.ring7Zam, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = hexStr;
      ctx.globalAlpha = opts.printLight ? 0.34 : 0.42;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = isSel ? pal.highlight : pal.ringStroke;
      ctx.lineWidth = isSel ? 2.4 : 1.1;
      ctx.stroke();

      // Paired Zameen Shelf
      ctx.beginPath();
      ctx.arc(0, 0, R.ring7Zam, a0, a1);
      ctx.arc(0, 0, R.ring6, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = hexStr;
      ctx.globalAlpha = opts.printLight ? 0.16 : 0.22;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = pal.ringStroke;
      ctx.lineWidth = 0.85;
      ctx.stroke();

      // 8 Mahabiland Havelis per sector
      const span = a1 - a0;
      for (let h = 1; h <= 8; h++) {
        const ha = a0 + (span * h) / 9;
        const hx = Math.cos(ha) * ((R.ring7Zam + R.ring6) / 2);
        const hy = Math.sin(ha) * ((R.ring7Zam + R.ring6) / 2);
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(ha);
        ctx.fillStyle = pal.gold;
        ctx.fillRect(-3, -3, 6, 6);
        ctx.restore();
      }

      // Sagar Label
      const lx = Math.cos(mid) * 398;
      const ly = Math.sin(mid) * 398;
      drawPill(ctx, lx, ly, `${s.num}. ${lbl(lang, s.hi, s.en)}`, pal, {
        font: '600 9.5px Inter, Noto Sans Devanagari, sans-serif',
        border: isSel ? pal.highlight : hexStr,
        lineWidth: isSel ? 2 : 1.2
      });

      hitRegions.push({
        type: 'sector',
        id: s.id,
        rMin: R.ring6,
        rMax: R.ring7Out,
        a0,
        a1,
        cx: lx,
        cy: ly,
        radius: 50
      });
    });

    // RING 6: Chhoti Raang (4 rows x 32 = 128 Havelis, 60,000 Bhom)
    ctx.beginPath();
    ctx.arc(0, 0, R.ring6, 0, Math.PI * 2);
    ctx.arc(0, 0, R.ring5, 0, Math.PI * 2, true);
    ctx.fillStyle = opts.printLight ? '#e2e8f0' : '#131d31';
    ctx.fill();
    if (layers.parikramaRings) {
      ctx.strokeStyle = selectedId === 'parikrama-6' ? pal.highlight : pal.ringStroke;
      ctx.lineWidth = selectedId === 'parikrama-6' ? 2.5 : 1.1;
      ctx.stroke();
    }
    // 4 concentric rows of 32 havelis
    ctx.fillStyle = opts.printLight ? '#475569' : '#94a3b8';
    for (let row = 0; row < 4; row++) {
      const rr = R.ring5 + 5 + row * 7;
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    hitRegions.push({ type: 'ring', id: 'parikrama-6', rMin: R.ring5, rMax: R.ring6, cx: 0, cy: -316, radius: 140 });

    // RING 5: Van ki Nahar (60,000 Bhom)
    ctx.beginPath();
    ctx.arc(0, 0, R.ring5, 0, Math.PI * 2);
    ctx.arc(0, 0, R.ring4Out, 0, Math.PI * 2, true);
    ctx.fillStyle = opts.printLight ? 'rgba(2, 132, 199, 0.22)' : 'rgba(14, 165, 233, 0.25)';
    ctx.fill();
    if (layers.parikramaRings) {
      ctx.strokeStyle = selectedId === 'parikrama-5' ? pal.highlight : pal.water;
      ctx.lineWidth = selectedId === 'parikrama-5' ? 2.5 : 1.2;
      ctx.stroke();
    }
    hitRegions.push({ type: 'ring', id: 'parikrama-5', rMin: R.ring4Out, rMax: R.ring5, cx: 0, cy: -287, radius: 120 });

    // RING 4: Outer Forests (Mahavan/Madhuvan/Badovan) + Manik Pahad (12,000 x 12,000)
    ctx.beginPath();
    ctx.arc(0, 0, R.ring4Out, 0, Math.PI * 2);
    ctx.arc(0, 0, R.ring4Manik, 0, Math.PI * 2, true);
    ctx.fillStyle = pal.forestFill;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, R.ring4Manik, 0, Math.PI * 2);
    ctx.arc(0, 0, R.ring3, 0, Math.PI * 2, true);
    ctx.fillStyle = pal.rubyFill;
    ctx.fill();
    if (layers.parikramaRings) {
      ctx.strokeStyle = selectedId === 'parikrama-4' ? pal.highlight : pal.ruby;
      ctx.lineWidth = selectedId === 'parikrama-4' ? 2.8 : 1.5;
      ctx.stroke();
    }
    // Alternating Square & Round Manik Pahad Havelis
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      const mx = Math.cos(a) * 223;
      const my = Math.sin(a) * 223;
      ctx.fillStyle = i % 2 === 0 ? pal.ruby : pal.gold;
      if (i % 2 === 0) ctx.fillRect(mx - 2.4, my - 2.4, 4.8, 4.8);
      else {
        ctx.beginPath();
        ctx.arc(mx, my, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    hitRegions.push({ type: 'ring', id: 'parikrama-4', rMin: R.ring3, rMax: R.ring4Out, cx: 0, cy: -223, radius: 110 });

    // RING 3: Javeron ki Nahar — 10 Mahanad Canals + 9 Firave (4,8,16,32,64,32,16,8,4)
    ctx.beginPath();
    ctx.arc(0, 0, R.ring3, 0, Math.PI * 2);
    ctx.arc(0, 0, R.ring2, 0, Math.PI * 2, true);
    ctx.fillStyle = opts.printLight ? 'rgba(56, 189, 248, 0.14)' : 'rgba(3, 105, 161, 0.24)';
    ctx.fill();
    const sym = [4, 8, 16, 32, 64, 32, 16, 8, 4];
    sym.forEach((v, idx) => {
      const rr = R.ring2 + 6 + idx * ((R.ring3 - R.ring2 - 12) / 8);
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 4 ? pal.gold : pal.waterLight;
      ctx.lineWidth = idx === 4 ? 2.1 : 0.85;
      ctx.stroke();
    });
    if (layers.parikramaRings) {
      ctx.beginPath();
      ctx.arc(0, 0, R.ring3, 0, Math.PI * 2);
      ctx.strokeStyle = selectedId === 'parikrama-3' ? pal.highlight : pal.water;
      ctx.lineWidth = selectedId === 'parikrama-3' ? 2.6 : 1.2;
      ctx.stroke();
    }
    hitRegions.push({ type: 'ring', id: 'parikrama-3', rMin: R.ring2, rMax: R.ring3, cx: 0, cy: -175, radius: 95 });

    // RING 2: Inner Continental Zone (Hauz Kausar, Pukhraj, Yamuna, Pashchim Chaugan)
    ctx.beginPath();
    ctx.arc(0, 0, R.ring2, 0, Math.PI * 2);
    ctx.fillStyle = opts.printLight ? '#f1f5f9' : '#0b1424';
    ctx.fill();
    if (layers.parikramaRings) {
      ctx.strokeStyle = selectedId === 'parikrama-2' ? pal.highlight : pal.ringStroke;
      ctx.lineWidth = selectedId === 'parikrama-2' ? 2.5 : 1.2;
      ctx.stroke();
    }

    // Mini landmarks inside Ring 2 (Authentic Compass: Top=W, Bottom=E, Left=S, Right=N)
    // West (Top): Pashchim Chaugan & Noorbagh/Phoolbagh
    ctx.fillStyle = pal.gardenFill;
    ctx.strokeStyle = pal.forest;
    ctx.lineWidth = 1;
    ctx.fillRect(-38, -126, 76, 52);
    ctx.strokeRect(-38, -126, 76, 52);
    hitRegions.push({ type: 'circle', id: 'inner-west-gardens', cx: 0, cy: -100, radius: 34 });

    // North (Right): Pukhraj Pahad
    ctx.beginPath();
    ctx.arc(102, 0, 28, 0, Math.PI * 2);
    ctx.fillStyle = pal.pukhrajFill;
    ctx.fill();
    ctx.strokeStyle = pal.pukhrajStroke;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    hitRegions.push({ type: 'circle', id: 'inner-pukhraj', cx: 102, cy: 0, radius: 30 });

    // South (Left): Hauz Kausar + 64-Pahal Tapu Mahal
    ctx.fillStyle = opts.printLight ? 'rgba(2, 132, 199, 0.25)' : 'rgba(14, 165, 233, 0.35)';
    ctx.strokeStyle = pal.water;
    ctx.lineWidth = 1.5;
    ctx.fillRect(-126, -26, 52, 52);
    ctx.strokeRect(-126, -26, 52, 52);
    ctx.beginPath();
    ctx.arc(-100, 0, 11, 0, Math.PI * 2);
    ctx.fillStyle = pal.goldFill;
    ctx.fill();
    ctx.strokeStyle = pal.gold;
    ctx.stroke();
    hitRegions.push({ type: 'circle', id: 'inner-hauz-kausar', cx: -100, cy: 0, radius: 30 });

    // East (Bottom): 7 Vans + Yamuna Ji + Akshardham
    ctx.beginPath();
    ctx.arc(0, 0, 112, 0.25 * Math.PI, 0.75 * Math.PI);
    ctx.strokeStyle = pal.waterLight;
    ctx.lineWidth = 9;
    ctx.stroke();
    hitRegions.push({ type: 'circle', id: 'inner-yamuna', cx: 0, cy: 112, radius: 28 });

    // RING 1 (Core): Shri Rangmahal
    ctx.beginPath();
    ctx.arc(0, 0, R.ring1, 0, Math.PI * 2);
    ctx.fillStyle = opts.printLight ? '#fff7ed' : '#17152b';
    ctx.fill();
    if (layers.parikramaRings) {
      ctx.strokeStyle = selectedId === 'inner-rangmahal' || selectedId === 'parikrama-1' ? pal.highlight : pal.rangStroke;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fillStyle = pal.rangFill;
    ctx.fill();
    ctx.strokeStyle = pal.rangStroke;
    ctx.lineWidth = 2;
    ctx.stroke();
    hitRegions.push({ type: 'circle', id: 'inner-rangmahal', cx: 0, cy: 0, radius: 34 });

    // Ring & Core Labels (staggered cleanly so zero horizontal overlap)
    const ringLabels = [
      { x: 0, y: 0, id: 'inner-rangmahal', hi: 'रंगमहल', en: 'Rangmahal', dim: '10B', naksha: 'N.2–29', compact: true },
      { x: 102, y: 38, id: 'inner-pukhraj', hi: 'पुखराज', en: 'Pukhraj', dim: '4.5L Kos', naksha: 'N.43–59', compact: true },
      { x: -100, y: -38, id: 'inner-hauz-kausar', hi: 'हौज कौसर', en: 'Hauz Kausar', dim: '128H', naksha: 'N.64–70', compact: true },
      { x: 0, y: 116, id: 'inner-yamuna', hi: 'यमुना जी', en: 'Yamuna Ji', dim: '9L Kos', naksha: 'N.60–63' },
      { x: 0, y: -102, id: 'inner-west-gardens', hi: 'पश्चिम चौगान', en: 'West Chaugan', dim: '9L×4.5L', naksha: 'N.32–38' },
      { x: 0, y: -175, id: 'parikrama-3', hi: 'जवेरों की नहर (9 फिरावे)', en: '9 Firave', dim: '4-8-16-32-64-32-16-8-4', naksha: 'N.76–83' },
      { x: 0, y: -223, id: 'parikrama-4', hi: 'माणिक पहाड़ व महावन', en: 'Manik Pahad', dim: '12k×12k', naksha: 'N.84–96b' },
      { x: 0, y: -287, id: 'parikrama-5', hi: 'वन की नहरें', en: 'Van ki Nahar', dim: '60k Bhom', naksha: 'N.96a–b' },
      { x: 0, y: -316, id: 'parikrama-6', hi: 'छोटी रांग (128 हवेली)', en: 'Chhoti Raang', dim: '60k Bhom', naksha: 'N.97–99' }
    ];
    ringLabels.forEach((rl) => {
      let text = rl.compact ? (lang === 'en' ? rl.en : rl.hi) : lbl(lang, rl.hi, rl.en);
      if (layers.dimensions && !rl.compact) text += ` · ${rl.dim}`;
      if (layers.naksha && !rl.compact) text += ` [${rl.naksha}]`;
      drawPill(ctx, rl.x, rl.y, text, pal, {
        font: rl.compact ? '700 9px Inter, Noto Sans Devanagari, sans-serif' : '600 9px Inter, Noto Sans Devanagari, sans-serif',
        height: rl.compact ? 16 : 17,
        border: selectedId === rl.id ? pal.highlight : pal.badgeBorder,
        lineWidth: selectedId === rl.id ? 2 : 1
      });
    });

    // Authentic 8-Direction Compass Labels well outside outer ocean rim
    if (layers.compass) {
      const rim = 486;
      const dirs = [
        { a: -90, hi: 'पश्चिम (West · Top)', en: 'WEST (Top)' },
        { a: 90, hi: 'पूर्व (East · Bottom)', en: 'EAST (Bottom)' },
        { a: 180, hi: 'दक्षिण (South)', en: 'SOUTH (Left)' },
        { a: 0, hi: 'उत्तर (North)', en: 'NORTH (Right)' },
        { a: 45, hi: 'ईशान (NE)', en: 'ISHAAN (NE)' },
        { a: 135, hi: 'आग्नेय (SE)', en: 'AGNEYA (SE)' },
        { a: 225, hi: 'नैऋत्य (SW)', en: 'NAIRITYA (SW)' },
        { a: 315, hi: 'वायव्य (NW)', en: 'VAYAVYA (NW)' }
      ];
      dirs.forEach((d) => {
        const rad = (d.a * Math.PI) / 180;
        const rOut = (d.a === 0 || d.a === 180) ? 524 : rim;
        drawPill(ctx, Math.cos(rad) * rOut, Math.sin(rad) * rOut, lang === 'en' ? d.en : d.hi, pal, {
          font: d.a % 90 === 0 ? '700 10px Inter, Noto Sans Devanagari, sans-serif' : '600 8.5px Inter, Noto Sans Devanagari, sans-serif',
          color: d.a % 90 === 0 ? pal.accent : pal.inkSubtle,
          border: d.a % 90 === 0 ? pal.accent : pal.badgeBorder
        });
      });
    }
  }

  // ==========================================================================
  // VIEW 2: RANGMAHAL & 4-DIRECTION INNER PARIKRAMA PLAN (Naksha 28–75)
  // Top = West, Bottom = East, Left = South, Right = North
  // ==========================================================================
  function renderInnerMap(ctx, opts) {
    const { pal, layers, lang, selectedId, hitRegions } = opts;

    if (layers.grid) drawGridAxes(ctx, 470, pal);

    // Outer inner-continent boundary
    if (layers.parikramaRings) {
      ctx.beginPath();
      ctx.arc(0, 0, 435, 0, Math.PI * 2);
      ctx.strokeStyle = pal.ringStroke;
      ctx.setLineDash([8, 6]);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    function boxZone(id, x, y, w, h, fill, stroke, hi, en, dim, naksha) {
      const isSel = selectedId === id;
      ctx.save();
      ctx.fillStyle = fill;
      ctx.strokeStyle = isSel ? pal.highlight : stroke;
      ctx.lineWidth = isSel ? 2.6 : 1.3;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, y, w, h, 8);
      else ctx.rect(x, y, w, h);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      const cx = x + w / 2;
      const cy = y + h / 2;
      ctx.save();
      ctx.fillStyle = pal.ink;
      ctx.font = '700 10.5px Inter, Noto Sans Devanagari, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(lbl(lang, hi, en), cx, cy - (layers.dimensions || layers.naksha ? 7 : 0), w - 10);
      if (layers.dimensions || layers.naksha) {
        const sub = [layers.dimensions ? dim : '', layers.naksha ? naksha : ''].filter(Boolean).join(' · ');
        ctx.fillStyle = pal.inkSubtle;
        ctx.font = '500 9px JetBrains Mono, monospace';
        ctx.fillText(sub, cx, cy + 8, w - 10);
      }
      ctx.restore();
      hitRegions.push({ type: 'rect', id, x, y, w, h, cx, cy, radius: Math.max(w, h) * 0.65 });
    }

    // CENTER: Shri Rangmahal + 4 corner 16-Haans Chehbacchas & Chauras Gurj (66x66 Haath)
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fillStyle = pal.rangFill;
    ctx.fill();
    ctx.strokeStyle = selectedId === 'inner-rangmahal' ? pal.highlight : pal.rangStroke;
    ctx.lineWidth = selectedId === 'inner-rangmahal' ? 3 : 2;
    ctx.stroke();
    // Inner rings of Rangmahal
    ctx.beginPath();
    ctx.arc(0, 0, 50, 0, Math.PI * 2);
    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 1;
    ctx.stroke();
    // 4 Corner 16-Haans Chehbacchas & Chauras Gurj (66x66 Haath)
    [[-64, -64], [64, -64], [-64, 64], [64, 64]].forEach(([gx, gy]) => {
      ctx.fillStyle = pal.water;
      ctx.beginPath();
      ctx.arc(gx, gy, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = pal.gold;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(gx - 13, gy - 13, 26, 26);
    });
    ctx.restore();
    drawPill(ctx, 0, -6, lang === 'en' ? 'Shri Rangmahal' : 'श्री रंगमहल', pal, {
      font: '700 10.5px Inter, Noto Sans Devanagari, sans-serif',
      border: pal.rangStroke
    });
    if (layers.dimensions) {
      drawPill(ctx, 0, 16, '201 Facets · 10B', pal, {
        font: '500 8px JetBrains Mono, monospace',
        height: 15
      });
    }
    hitRegions.push({ type: 'circle', id: 'inner-rangmahal', cx: 0, cy: 0, radius: 78 });

    // WEST (TOP): Noorbagh (10x10) -> Phoolbagh (100) -> Annavan -> Doob-Dulicha -> Pashchim Chaugan
    boxZone('inner-west-gardens', -120, -162, 240, 56, pal.gardenFill, pal.forest,
      'नूरबाग (100 बगीचे)', 'Noorbagh', '10×10 · 150×150 M · 66,000 Pillars', 'N.32–34');
    boxZone('inner-west-gardens', -135, -228, 270, 56, pal.gardenFill, '#ec4899',
      'फूलबाग व अन्नवन', 'Phoolbagh & Annavan', '100 Gardens · 1,500×1,500 M', 'N.35–36');
    boxZone('inner-west-gardens', -170, -304, 340, 64, pal.accentSoft, pal.accent,
      'दूब-दुलीचा व पश्चिम की चौगान', 'Doob-Dulicha & Pashchim Chaugan', '9 Lakh × 4.5 Lakh Kos', 'N.37–38');

    // EAST (BOTTOM): 7 Vans -> Yamuna Ji -> Kel/Bat Pul & Patghat/Batghat -> Akshardham
    const vans = ['बट', 'नारंगी', 'जाम्बू', 'अमृत', 'अनार', 'लिबोई', 'केल'];
    const vanW = 42;
    const startX = -((vans.length * vanW) / 2);
    vans.forEach((v, i) => {
      const vx = startX + i * vanW;
      ctx.fillStyle = i === 3 ? pal.goldFill : pal.forestFill;
      ctx.strokeStyle = i === 3 ? pal.gold : pal.forest;
      ctx.lineWidth = 1.1;
      ctx.fillRect(vx + 2, 108, vanW - 4, 68);
      ctx.strokeRect(vx + 2, 108, vanW - 4, 68);
      ctx.fillStyle = pal.ink;
      ctx.font = '600 9.5px Inter, Noto Sans Devanagari, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(v, vx + vanW / 2, 138);
      if (i === 3) {
        ctx.strokeStyle = pal.rangStroke;
        ctx.strokeRect(vx + 9, 148, vanW - 18, 18);
      }
    });
    drawPill(ctx, 0, 190,
      `${lbl(lang, 'सात वन व चांदनी चौक', '7 Vans & Chandni Chowk')}${layers.dimensions ? ' · Amrit 2000×500 M · Chowk 166×166' : ''}${layers.naksha ? ' [N.30a–b]' : ''}`,
      pal, { border: selectedId === 'inner-east-7vans' ? pal.highlight : pal.forest });
    hitRegions.push({ type: 'rect', id: 'inner-east-7vans', x: startX, y: 108, w: vans.length * vanW, h: 92, cx: 0, cy: 152, radius: 130 });

    // Yamuna Ji Band (East) + Bridges + Ghats
    ctx.save();
    ctx.fillStyle = opts.printLight ? 'rgba(2, 132, 199, 0.28)' : 'rgba(14, 165, 233, 0.34)';
    ctx.strokeStyle = selectedId === 'inner-yamuna' ? pal.highlight : pal.waterLight;
    ctx.lineWidth = selectedId === 'inner-yamuna' ? 2.6 : 1.6;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-245, 222, 490, 56, 22);
    else ctx.rect(-245, 222, 490, 56);
    ctx.fill();
    ctx.stroke();
    // Kel Pul & Bat Pul (500x500, 5B, 11x11 pillars)
    [-95, 95].forEach((bx) => {
      ctx.fillStyle = pal.goldFill;
      ctx.strokeStyle = pal.gold;
      ctx.fillRect(bx - 20, 218, 40, 64);
      ctx.strokeRect(bx - 20, 218, 40, 64);
    });
    ctx.restore();
    drawPill(ctx, 0, 250,
      `${lbl(lang, 'श्री यमुना जी · केल/बट पुल · पाटघाट/बटघाट', 'Yamuna Ji · Bridges & 7 Ghats')}${layers.dimensions ? ' · 9L Kos · 500 M wide' : ''}${layers.naksha ? ' [N.60–63]' : ''}`,
      pal, { border: pal.waterLight });
    hitRegions.push({ type: 'rect', id: 'inner-yamuna', x: -245, y: 218, w: 490, h: 64, cx: 0, cy: 250, radius: 180 });

    // Akshardham across East Bank
    boxZone('inner-akshardham', -105, 300, 210, 58, pal.goldFill, pal.gold,
      'श्री अक्षरधाम', 'Shri Akshardham', 'East Bank of Yamuna Ji', 'N.60–63');

    // SOUTH (LEFT): Bat-Peepal ki Chauki -> Hauz Kausar (128-Haans, 64-Pahal Tapu Mahal) -> Kunj-Nikunj & 24 Haans
    boxZone('inner-bat-peepal', -194, -54, 84, 108, pal.forestFill, pal.forest,
      'बट-पीपल चौकी', 'Bat-Peepal', '15×5 = 75 Gardens', 'N.64');

    // Hauz Kausar Square Pond + 64-Pahal Island
    ctx.save();
    ctx.fillStyle = opts.printLight ? 'rgba(2, 132, 199, 0.26)' : 'rgba(14, 165, 233, 0.32)';
    ctx.strokeStyle = selectedId === 'inner-hauz-kausar' ? pal.highlight : pal.waterLight;
    ctx.lineWidth = selectedId === 'inner-hauz-kausar' ? 2.8 : 1.8;
    ctx.fillRect(-356, -68, 136, 136);
    ctx.strokeRect(-356, -68, 136, 136);
    // 64-Pahal Tapu Mahal center
    ctx.beginPath();
    ctx.arc(-288, 0, 32, 0, Math.PI * 2);
    ctx.fillStyle = pal.goldFill;
    ctx.fill();
    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    drawPill(ctx, -288, -10, lang === 'en' ? 'Hauz Kausar' : 'हौज कौसर', pal, { border: pal.waterLight });
    if (layers.dimensions) {
      drawPill(ctx, -288, 14, '128H · 64-Pahal Tapu', pal, { font: '500 8px JetBrains Mono, monospace', height: 15 });
    }
    hitRegions.push({ type: 'rect', id: 'inner-hauz-kausar', x: -356, y: -68, w: 136, h: 136, cx: -288, cy: 0, radius: 85 });

    // Kunj-Nikunj (SW) & 24 Haans Mahal (SE)
    boxZone('inner-kunj-nikunj', -342, -168, 136, 74, pal.gardenFill, '#8b5cf6',
      'कुंज-निकुंज वन', 'Kunj-Nikunj Van', 'Kunj Sq · Nikunj Round', 'N.71–73');
    boxZone('inner-kunj-nikunj', -342, 96, 136, 74, pal.accentSoft, pal.waterLight,
      '24 हांस का महल', '24 Haans Mahal', '24 Canals · 25 Fountains', 'N.74–75');

    // NORTH (RIGHT): Lal Chabutara -> Tadvan (Khadokali) -> Badovan/Madhuvan/Mahavan -> Pukhraj Pahad
    boxZone('inner-north-vans', 108, -68, 98, 136, pal.rangFill, pal.ruby,
      'लाल चबूतरा व ताड़वन', 'Lal Chabutara & Tadvan', '170 Gardens · Khadokali 30×30', 'N.39–42');
    boxZone('inner-north-vans', 218, -76, 62, 152, pal.forestFill, pal.forest,
      'बड़ो/मधु/महावन', 'North Vans', '1600 Akhades · 1k B', 'N.42');

    // Pukhraj Pahad (North Peak)
    ctx.save();
    ctx.beginPath();
    ctx.arc(356, 0, 66, 0, Math.PI * 2);
    ctx.fillStyle = pal.pukhrajFill;
    ctx.fill();
    ctx.strokeStyle = selectedId === 'inner-pukhraj' ? pal.highlight : pal.pukhrajStroke;
    ctx.lineWidth = selectedId === 'inner-pukhraj' ? 3 : 2;
    ctx.stroke();
    // Concentric tiers: Mool Kund -> Adhbeech -> Bangla Ji -> Akashi Mahal
    [46, 28, 14].forEach((r) => {
      ctx.beginPath();
      ctx.arc(356, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = pal.pukhrajStroke;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    });
    ctx.restore();
    drawPill(ctx, 356, -10, lang === 'en' ? 'Pukhraj Pahad' : 'पुखराज पहाड़', pal, { border: pal.pukhrajStroke });
    if (layers.dimensions) {
      drawPill(ctx, 356, 14, '1000H · 13×13 · 48×48', pal, { font: '500 8px JetBrains Mono, monospace', height: 15 });
    }
    hitRegions.push({ type: 'circle', id: 'inner-pukhraj', cx: 356, cy: 0, radius: 70 });

    if (layers.compass) {
      drawPill(ctx, 0, -395, lang === 'en' ? 'WEST (Top)' : 'पश्चिम दिशा (West · Top)', pal, { color: pal.accent, border: pal.accent });
      drawPill(ctx, 0, 395, lang === 'en' ? 'EAST (Bottom)' : 'पूर्व दिशा (East · Bottom)', pal, { color: pal.accent, border: pal.accent });
      drawPill(ctx, -432, 0, lang === 'en' ? 'SOUTH (Left)' : 'दक्षिण (South)', pal, { color: pal.accent, border: pal.accent });
      drawPill(ctx, 448, -96, lang === 'en' ? 'NORTH (Right)' : 'उत्तर (North)', pal, { color: pal.accent, border: pal.accent });
    }
  }

  // ==========================================================================
  // VIEW 3: RANGMAHAL 9-BHOM + 10TH AKASHI ARCHITECTURAL FLOORPLAN (Naksha 2–27)
  // ==========================================================================
  const BHOM_SPECS = {
    1: { hi: 'पहली भोम — मूल मिलावा व 28 थंभ चौक', en: '1st Bhom — Mool Milava & 8 Havelis', naksha: 'Naksha 2–13', sub: '6,000 Outer + 6,000 Inner Mandirs · Dham Darwaza 88×88 Haath · 64+12 Gem Pillars' },
    2: { hi: 'दूसरी भोम — भुलवनी व खड़ोकली', en: '2nd Bhom — Bhulavani Mirror Maze', naksha: 'Naksha 14', sub: '12,000 Mandirs · 110×110 Rows · Central 8×8 Platform · Khadokali 30×30 (3B deep)' },
    3: { hi: 'तीसरी भोम — पड़साल व छज्जा', en: '3rd Bhom — Padsal Balcony', naksha: 'Naksha 15', sub: '10×2 Mandir Padsal · Asmani & Neela-Peela Mandirs · Darshan Chhajja' },
    4: { hi: 'चौथी भोम — नृत्य की हवेली', en: '4th Bhom — Nritya ki Haveli', naksha: 'Naksha 16', sub: '4th Chauras Haveli · Directional Red / White / Yellow / Green Pillars' },
    5: { hi: 'पांचवीं भोम — 9 चौक महाहवेली', en: '5th Bhom — 9 Chowks Mahahaveli', naksha: 'Naksha 17–18', sub: '12,000 Mandirs · 64 Havelis/Chowk · 49 Chaupade · 28 Tripude · Rang Paravali 2×2' },
    6: { hi: 'छठी भोम — सुखपाल व तख्तरावा', en: '6th Bhom — Sukhpal & Takhtarava', naksha: 'Naksha 19', sub: 'Open Colonnaded Aerial Verandahs for Sukhpal, Takhtarava & Viman' },
    7: { hi: 'सातवीं भोम — दो हिंडोले की ताली', en: '7th Bhom — Do Hindolon ki Taali', naksha: 'Naksha 20', sub: '12,000 Opposing Ornate Swings around Circular Galleries' },
    8: { hi: 'आठवीं भोम — चार हिंडोले की ताली', en: '8th Bhom — Char Hindolon ki Taali', naksha: 'Naksha 21', sub: '18,000 Criss-Crossing Swings (4 Swings per Chowk)' },
    9: { hi: 'नौमी भोम — दूरदर्शिका', en: '9th Bhom — Doordarshika Observatory', naksha: 'Naksha 22–23', sub: '201 Panoramic Jharokha Balconies overlooking all 25 Paksh' },
    10: { hi: 'दशमी आकाश — चांदनी चौक व बाग', en: '10th Akashi — Rooftop Gardens & Canals', naksha: 'Naksha 24–27', sub: '6,000 Dehlan · 12,000 Gumtiyan · Gardens, Canals & Central 200-Haans Platform' }
  };

  function renderBhomPlan(ctx, opts) {
    const { pal, layers, lang, activeBhom } = opts;
    const b = Math.max(1, Math.min(10, Number(activeBhom) || 1));
    const meta = BHOM_SPECS[b];

    if (layers.grid) drawGridAxes(ctx, 380, pal);

    // Outer 201-faceted circular palace wall (10-Bhom shell)
    const R = 300;
    ctx.save();
    ctx.beginPath();
    const facets = 48;
    for (let i = 0; i <= facets; i++) {
      const a = (i / facets) * Math.PI * 2;
      const rr = R + (i % 2 === 0 ? 3 : -2);
      if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = pal.panelFill;
    ctx.fill();
    ctx.strokeStyle = pal.rangStroke;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Outer 6,000 Mandirs ring & Inner 6,000 Mandirs ring
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.86, 0, Math.PI * 2);
    ctx.strokeStyle = pal.gold;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, R * 0.72, 0, Math.PI * 2);
    ctx.strokeStyle = pal.ringStroke;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Floor-specific architectural geometry
    if (b === 1) {
      // Dham Darwaza (East/Bottom) + 28-Thambh Chowk
      ctx.fillStyle = pal.goldFill;
      ctx.strokeStyle = pal.gold;
      ctx.lineWidth = 2;
      ctx.fillRect(-38, R - 34, 76, 48);
      ctx.strokeRect(-38, R - 34, 76, 48);
      drawPill(ctx, 0, R + 22, lbl(lang, 'धाम दरवाजा (88×88 हाथ)', 'Dham Darwaza'), pal, { border: pal.gold });

      // 4 Chauras Havelis + 4 Gol Havelis (5th = Mool Milava!)
      const haveliAngles = [
        { a: 45, round: false, hi: 'रसोई की हवेली (23×23)', en: '1st Rasoi Haveli' },
        { a: 135, round: false, hi: 'चौरस हवेली 2', en: 'Chauras Haveli 2' },
        { a: 225, round: false, hi: 'चौरस हवेली 3', en: 'Chauras Haveli 3' },
        { a: 315, round: false, hi: 'चौरस हवेली 4', en: 'Chauras Haveli 4' },
        { a: 0, round: true, hi: 'मूल मिलावा (64+12 थंभ)', en: 'Mool Milava (5th)', primary: true },
        { a: 90, round: true, hi: '28-थंभ चौक', en: '28-Thambh Chowk' },
        { a: 180, round: true, hi: 'गोल हवेली 7', en: 'Gol Haveli 7' },
        { a: 270, round: true, hi: 'गोल हवेली 8', en: 'Gol Haveli 8' }
      ];
      haveliAngles.forEach((hv) => {
        const rad = (hv.a * Math.PI) / 180;
        const hx = Math.cos(rad) * 146;
        const hy = Math.sin(rad) * 146;
        ctx.fillStyle = hv.primary ? pal.goldFill : pal.accentSoft;
        ctx.strokeStyle = hv.primary ? pal.gold : pal.accent;
        ctx.lineWidth = hv.primary ? 2.4 : 1.3;
        if (hv.round) {
          ctx.beginPath();
          ctx.arc(hx, hy, 38, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          if (hv.primary) {
            // 12 named gem pillars inside Mool Milava
            for (let p = 0; p < 12; p++) {
              const pa = (p / 12) * Math.PI * 2;
              ctx.fillStyle = pal.ruby;
              ctx.beginPath();
              ctx.arc(hx + Math.cos(pa) * 20, hy + Math.sin(pa) * 20, 2.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        } else {
          ctx.fillRect(hx - 32, hy - 32, 64, 64);
          ctx.strokeRect(hx - 32, hy - 32, 64, 64);
        }
        drawPill(ctx, hx, hy, lbl(lang, hv.hi, hv.en), pal, { font: '600 8.5px Inter, Noto Sans Devanagari, sans-serif' });
      });

      // Center 9 Chowks / 28-Mandir Phulwari
      ctx.fillStyle = pal.gardenFill;
      ctx.strokeStyle = pal.forest;
      ctx.lineWidth = 1.6;
      ctx.fillRect(-52, -52, 104, 104);
      ctx.strokeRect(-52, -52, 104, 104);
      drawPill(ctx, 0, -9, lang === 'en' ? 'Center 9 Chowks' : 'मध्य 9 चौक', pal, { border: pal.forest, font: '700 8.5px Inter, Noto Sans Devanagari, sans-serif', height: 15 });
      drawPill(ctx, 0, 11, '28-M Phulwari', pal, { border: pal.forest, font: '500 8px JetBrains Mono, monospace', height: 14 });
    } else if (b === 2) {
      // Bhulavani: 110x110 mirrored labyrinth grid + center 8x8 platform + Khadokali
      ctx.strokeStyle = pal.waterLight;
      ctx.lineWidth = 0.85;
      const n = 12;
      const span = 186;
      for (let i = -n; i <= n; i++) {
        const pos = (i / n) * span;
        const maxLen = Math.sqrt(Math.max(0, span * span - pos * pos));
        ctx.beginPath();
        ctx.moveTo(pos, -maxLen);
        ctx.lineTo(pos, maxLen);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-maxLen, pos);
        ctx.lineTo(maxLen, pos);
        ctx.stroke();
      }
      ctx.fillStyle = pal.goldFill;
      ctx.strokeStyle = pal.gold;
      ctx.lineWidth = 2;
      ctx.fillRect(-44, -44, 88, 88);
      ctx.strokeRect(-44, -44, 88, 88);
      drawPill(ctx, 0, 0, lbl(lang, 'मध्य 8×8 मंदिर चबूतरा', 'Center 8×8 Platform'), pal, { border: pal.gold });
      // Khadokali indicator (North/Right)
      ctx.fillStyle = pal.accentSoft;
      ctx.strokeStyle = pal.water;
      ctx.fillRect(190, -34, 56, 68);
      ctx.strokeRect(190, -34, 56, 68);
      drawPill(ctx, 218, 0, lbl(lang, 'खड़ोकली 30×30', 'Khadokali'), pal, { font: '600 8.5px Inter, Noto Sans Devanagari, sans-serif' });
    } else if (b === 3) {
      // 3rd Bhom Padsal (10x2 Mandir) + Asmani & Neela-Peela Mandirs
      ctx.fillStyle = opts.printLight ? 'rgba(56, 189, 248, 0.25)' : 'rgba(56, 189, 248, 0.28)';
      ctx.strokeStyle = pal.waterLight;
      ctx.lineWidth = 2;
      ctx.fillRect(-170, 118, 340, 68);
      ctx.strokeRect(-170, 118, 340, 68);
      drawPill(ctx, 0, 152, lbl(lang, 'पड़साल व छज्जा (10×2 मंदिर · आसमानी)', 'Padsal Balcony (10×2 · Asmani)'), pal, { border: pal.waterLight });
      ctx.fillStyle = pal.goldFill;
      ctx.strokeStyle = pal.gold;
      ctx.beginPath();
      ctx.arc(0, -20, 96, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawPill(ctx, 0, -20, lbl(lang, 'नीले-पीले मंदिर मंडप', 'Neela-Peela Mandirs'), pal, { border: pal.gold });
    } else if (b === 4) {
      // Nritya ki Haveli: 4 directional colored pillars (Red, White, Yellow, Green)
      ctx.fillStyle = pal.accentSoft;
      ctx.strokeStyle = pal.gold;
      ctx.lineWidth = 2;
      ctx.fillRect(-130, -130, 260, 260);
      ctx.strokeRect(-130, -130, 260, 260);
      const colDirs = [
        { x: 0, y: -102, c: '#eab308', hi: 'पीले थंभ (पश्चिम)', en: 'Yellow Pillars (W)' },
        { x: 0, y: 102, c: '#dc2626', hi: 'लाल थंभ (पूर्व)', en: 'Red Pillars (E)' },
        { x: -102, y: 0, c: '#e2e8f0', hi: 'सफेद थंभ (दक्षिण)', en: 'White Pillars (S)' },
        { x: 102, y: 0, c: '#16a34a', hi: 'हरे थंभ (उत्तर)', en: 'Green Pillars (N)' }
      ];
      colDirs.forEach((cd) => {
        for (let k = -2; k <= 2; k++) {
          ctx.beginPath();
          ctx.arc(cd.x === 0 ? k * 34 : cd.x, cd.y === 0 ? k * 34 : cd.y, 7, 0, Math.PI * 2);
          ctx.fillStyle = cd.c;
          ctx.fill();
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        drawPill(ctx, cd.x * 1.48, cd.y * 1.48, lbl(lang, cd.hi, cd.en), pal, { font: '600 8.5px Inter, Noto Sans Devanagari, sans-serif' });
      });
      drawPill(ctx, 0, 0, lbl(lang, 'नृत्य की हवेली (4th चौरस)', 'Nritya ki Haveli Stage'), pal, { border: pal.gold });
    } else if (b === 5) {
      // 9 Chowks Mahahaveli (3x3 grid of chowks) + Center Rang Paravali Mandir (2x2)
      const cell = 104;
      for (let gx = -1; gx <= 1; gx++) {
        for (let gy = -1; gy <= 1; gy++) {
          const isCenter = gx === 0 && gy === 0;
          ctx.fillStyle = isCenter ? pal.rubyFill : pal.accentSoft;
          ctx.strokeStyle = isCenter ? pal.ruby : pal.accent;
          ctx.lineWidth = isCenter ? 2.4 : 1.3;
          ctx.fillRect(gx * cell - 46, gy * cell - 46, 92, 92);
          ctx.strokeRect(gx * cell - 46, gy * cell - 46, 92, 92);
        }
      }
      drawPill(ctx, 0, 0, lbl(lang, 'रंग परवाली मंदिर (2×2)', 'Rang Paravali (2×2)'), pal, { border: pal.ruby });
      drawPill(ctx, 0, -142, lbl(lang, '9 चौक महाहवेली · 49 चौपड़े · 28 त्रिपुड़े', '9 Chowks · 64 Havelis/Chowk'), pal);
    } else if (b === 6) {
      // Sukhpal & Takhtarava open verandahs
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        ctx.save();
        ctx.translate(Math.cos(a) * 195, Math.sin(a) * 195);
        ctx.rotate(a);
        ctx.fillStyle = pal.goldFill;
        ctx.strokeStyle = pal.gold;
        ctx.fillRect(-16, -9, 32, 18);
        ctx.strokeRect(-16, -9, 32, 18);
        ctx.restore();
      }
      drawPill(ctx, 0, 0, lbl(lang, 'सुखपाल, तख्तरावा व विमान बरामदे', 'Sukhpal & Takhtarava Verandahs'), pal, { border: pal.gold });
    } else if (b === 7 || b === 8) {
      // 7th (Do Hindola 12k) or 8th (Char Hindola 18k)
      const cross = b === 8;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const x = Math.cos(a) * 165;
        const y = Math.sin(a) * 165;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a);
        ctx.strokeStyle = pal.gold;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14, -10); ctx.lineTo(14, -10);
        ctx.moveTo(-14, 10); ctx.lineTo(14, 10);
        if (cross) {
          ctx.moveTo(-10, -14); ctx.lineTo(-10, 14);
          ctx.moveTo(10, -14); ctx.lineTo(10, 14);
        }
        ctx.stroke();
        ctx.restore();
      }
      drawPill(ctx, 0, 0,
        b === 7 ? lbl(lang, 'दो हिंडोले की ताली (12,000 हिंडोले)', 'Do Hindola (12,000 Swings)') : lbl(lang, 'चार हिंडोले की ताली (18,000 हिंडोले)', 'Char Hindola (18,000 Swings)'),
        pal, { border: pal.gold });
    } else if (b === 9) {
      // Doordarshika 201 Jharokhas panoramic ring
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 215, Math.sin(a) * 215);
        ctx.lineTo(Math.cos(a) * 270, Math.sin(a) * 270);
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      drawPill(ctx, 0, 0, lbl(lang, 'दूरदर्शिका · 201 झरोखे (25 पक्ष दर्शन)', 'Doordarshika · 201 Jharokhas'), pal, { border: pal.accent });
    } else {
      // 10th Akashi: Concentric Gardens, Canals, 6,000 Dehlan, 12,000 Gumtiyan, 200-Haans Platform
      ctx.beginPath();
      ctx.arc(0, 0, 210, 0, Math.PI * 2);
      ctx.fillStyle = pal.gardenFill;
      ctx.fill();
      ctx.strokeStyle = pal.waterLight;
      ctx.lineWidth = 8;
      ctx.stroke();

      // Radial canals
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 62, Math.sin(a) * 62);
        ctx.lineTo(Math.cos(a) * 210, Math.sin(a) * 210);
        ctx.strokeStyle = pal.waterLight;
        ctx.lineWidth = 5;
        ctx.stroke();
      }
      // 12,000 Gumtiyan dots around rim
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 278, Math.sin(a) * 278, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = pal.gold;
        ctx.fill();
      }
      // Central 200-Haans Platform
      ctx.beginPath();
      ctx.arc(0, 0, 62, 0, Math.PI * 2);
      ctx.fillStyle = pal.goldFill;
      ctx.fill();
      ctx.strokeStyle = pal.gold;
      ctx.lineWidth = 2.4;
      ctx.stroke();
      drawPill(ctx, 0, 0, lbl(lang, '200 हांस चांदनी चबूतरा', '200-Haans Platform'), pal, { border: pal.gold });
      drawPill(ctx, 0, -145, lbl(lang, '6,000 देहलान · 12,000 गुमटियां', '6,000 Dehlan · 12,000 Gumtiyan'), pal);
    }

    ctx.restore();

    // Header badge inside floorplan
    drawPill(ctx, 0, -342, `${lbl(lang, meta.hi, meta.en)}${layers.naksha ? ` [${meta.naksha}]` : ''}`, pal, {
      font: '700 11.5px Inter, Noto Sans Devanagari, sans-serif',
      border: pal.accent,
      lineWidth: 1.5
    });
    if (layers.dimensions) {
      drawPill(ctx, 0, -318, meta.sub, pal, { font: '500 9.5px JetBrains Mono, monospace' });
    }
  }

  // ==========================================================================
  // PUBLIC RENDER ENTRYPOINT (Works for live canvas AND offscreen print export!)
  // ==========================================================================
  function renderVectorView(ctx, width, height, opts) {
    const pal = getPalette(!!opts.printLight);
    const cam = opts.cam || { x: 0, y: 0, zoom: 1 };
    const hitRegions = opts.hitRegions || [];
    hitRegions.length = 0;

    ctx.save();
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, width, height);

    // Base responsive scale with comfortable breathing room for top toolbar & compass labels
    const baseFit = Math.min(width, height) / 1140;
    const totalScale = baseFit * cam.zoom;

    ctx.save();
    ctx.translate(width / 2 + cam.x, height / 2 + 18 + cam.y);
    ctx.scale(totalScale, totalScale);

    const drawOpts = {
      pal,
      printLight: !!opts.printLight,
      layers: opts.layers,
      lang: opts.lang,
      selectedId: opts.selectedId,
      sagars: opts.sagars,
      activeBhom: opts.activeBhom,
      hitRegions
    };

    if (opts.view === 'full-map') renderFullMap(ctx, drawOpts);
    else if (opts.view === 'inner-map') renderInnerMap(ctx, drawOpts);
    else if (opts.view === 'rangmahal-bhom') renderBhomPlan(ctx, drawOpts);

    ctx.restore();

    // Corner Compass Rose overlay (when compass layer enabled)
    if (opts.layers && opts.layers.compass && width > 280 && height > 240) {
      drawCompassRose(ctx, width - 52, height - 92, 24, pal, opts.lang);
    }

    // Scale Bar overlay (when dimensions layer enabled)
    if (opts.layers && opts.layers.dimensions && width > 320) {
      drawPill(ctx, width / 2, height - 22, 'Scale: 1 मंदिर = 100 कोस · 1 हांस = 30 मंदिर (रंगमहल) / 400 कोस (माणिक पहाड़)', pal, {
        font: '500 9.5px JetBrains Mono, monospace',
        height: 20
      });
    }

    ctx.restore();
    return { baseFit, totalScale };
  }

  function hitTestVector(cssX, cssY, width, height, cam, hitRegions) {
    const baseFit = Math.min(width, height) / 1140;
    const totalScale = baseFit * cam.zoom;
    const wx = (cssX - (width / 2 + cam.x)) / totalScale;
    const wy = (cssY - (height / 2 + 18 + cam.y)) / totalScale;
    const dist = Math.hypot(wx, wy);
    let ang = Math.atan2(wy, wx);
    if (ang < 0) ang += Math.PI * 2;

    // Check top-most items first (reverse order of draw)
    for (let i = hitRegions.length - 1; i >= 0; i--) {
      const hr = hitRegions[i];
      if (hr.type === 'circle') {
        if (Math.hypot(wx - hr.cx, wy - hr.cy) <= hr.radius) return hr;
      } else if (hr.type === 'rect') {
        if (wx >= hr.x && wx <= hr.x + hr.w && wy >= hr.y && wy <= hr.y + hr.h) return hr;
      } else if (hr.type === 'sector') {
        if (dist >= hr.rMin && dist <= hr.rMax) {
          let a = ang;
          if (a < hr.a0) a += Math.PI * 2;
          if (a >= hr.a0 && a <= hr.a1) return hr;
        }
      } else if (hr.type === 'ring') {
        if (dist >= hr.rMin && dist <= hr.rMax) return hr;
      }
    }
    return null;
  }

  global.ParamdhamVectorAtlas = {
    renderVectorView,
    hitTestVector,
    drawCompassRose,
    getPalette,
    BHOM_SPECS
  };
})(window);
