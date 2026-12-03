(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- 田野影像 ---------- */
  /* 每张图有两档 WebP：640w 缩略图用于影像条，1600w 用于点开看大图。
     原 JPEG 保留为 <picture> 的兜底源，正常浏览器不会下载。 */
  const photos = [
    { slug: "workshop-sign", label: "蓝靛蜡染坊", note: "南丹县瑶寨原生态蓝靛蜡染坊门前的实践记录。工坊仍在用木桶发酵、露天晾晒。" },
    { slug: "back-strap", label: "背扇 · 扇形纹样", note: "晾在竹竿上的背扇，展开呈半圆扇形。同心弧加放射分割，是背扇最典型的组织方式。" },
    { slug: "dress-display-02", label: "服饰陈列", note: "上衣前襟与裙摆的方形纹样块，色块分层清楚，蓝、红、白三色并置。" },
    { slug: "dress-display-01", label: "人台与背扇", note: "展陈中的整套服饰。背扇的扇形纹样在室内光下能看清条带层次。" },
    { slug: "wax-painting-square", label: "画粘膏 · 方巾", note: "用蜡刀在方巾上描纹。方巾是最接近成品的形态，四边留白、中心成组。" },
    { slug: "wax-painting-table", label: "粘膏绘制", note: "蜡刀蘸取加热的粘膏，在棉布上走线。线条的粗细由刀口宽度决定。" },
    { slug: "indigo-paste", label: "蓝靛泥", note: "发酵好的蓝靛泥，铲出来还有温度。染液的深浅靠它和石灰的比例。" },
    { slug: "dye-vat-01", label: "染缸", note: "木桶染缸，缸壁结着层层靛蓝。反复浸染、氧化，颜色才吃得住。" },
    { slug: "dye-vat-02", label: "染坊内景", note: "窗光下的染缸。浸染次数决定深浅，这是粘膏染不能自由调色的原因。" },
    { slug: "dye-dip", label: "入缸", note: "手伸进染液翻动布匹。一缸一次，深浅全凭经验。" },
    { slug: "cloth-dry", label: "晾布", note: "染后晾晒。氧化过程在空气里继续，颜色会再深一档。" },
    { slug: "cloth-sun", label: "稻田边的晾架", note: "布挂在田边晒，风和时间也是工艺的一部分。" },
    { slug: "weave-embroidery", label: "织与绣", note: "织布机旁的老人，膝上是正在做的纹样布。" },
    { slug: "gallery", label: "展厅", note: "研学与展陈空间。纹样在这里被讲解，也被重新组织。" }
  ];

  /* 缩略图实际像素，用于写死宽高比，避免图片加载时页面跳动 */
  const photoSizes = {
    "workshop-sign": [640, 480], "back-strap": [640, 480], "dress-display-02": [640, 853],
    "dress-display-01": [640, 480], "wax-painting-square": [640, 854], "wax-painting-table": [640, 854],
    "indigo-paste": [640, 480], "dye-vat-01": [640, 480], "dye-vat-02": [640, 480],
    "dye-dip": [640, 480], "cloth-dry": [640, 480], "cloth-sun": [640, 853],
    "weave-embroidery": [640, 854], "gallery": [640, 480]
  };

  /* ---------- 纹样 ---------- */
  const motifs = {
    sun: {
      id: "sun", name: "太阳纹", code: "BYK-TY-01", grade: "C", gradeText: "C类 · 可转译",
      source: "back-strap", layoutDefault: "center",
      desc: "背扇面上的放射结构，圆心套菱形。同心圆与放射线交替，是背扇最好认的一组。"
    },
    meander: {
      id: "meander", name: "回形纹", code: "BYK-HX-02", grade: "C", gradeText: "C类 · 可转译",
      source: "wax-painting-square", layoutDefault: "field",
      desc: "连续回折的几何骨架。方巾上用满铺最能显出它的连续性。"
    },
    stripe: {
      id: "stripe", name: "百褶条", code: "BYK-BZ-03", grade: "C", gradeText: "C类 · 可转译",
      source: "dress-display-02", layoutDefault: "center",
      desc: "裙摆百褶压出来的同心条带，蓝、黑、粉三层。它的节奏感来自疏密，不来自颜色。"
    },
    hand: {
      id: "hand", name: "五指纹", code: "BYK-WZ-04", grade: "B", gradeText: "B类 · 需授权",
      source: "back-strap", locked: "五指纹须经传承人社区授权后才能进入产品，此处不开放。"
    },
    field: {
      id: "field", name: "田字格", code: "BYK-YWY-05", grade: "A", gradeText: "A类 · 不转译",
      source: "back-strap", locked: "田字格属瑶王印系统，只在仪式与展陈中使用，不进入任何商品。"
    }
  };

  /* ---------- 配色 ---------- */
  const palettes = {
    indigo: { name: "靛青", ground: "#16323f", motif: "#ece5d2", accent: "#7f9faf" },
    moon: { name: "月白", ground: "#dfe5e1", motif: "#1b3a4a", accent: "#9c4b38" },
    azurite: { name: "石青", ground: "#1d4a66", motif: "#e9e1cd", accent: "#c9a45c" },
    ochre: { name: "赭石", ground: "#7b3d26", motif: "#f1e5d1", accent: "#d6a469" },
    cinnabar: { name: "朱砂", ground: "#9a3427", motif: "#f4e8d5", accent: "#dfae6d" },
    gamboge: { name: "藤黄", ground: "#bd8a33", motif: "#221d14", accent: "#f6ecd8" },
    ink: { name: "墨", ground: "#1d2427", motif: "#e2ddcf", accent: "#8b8377" },
    dusk: { name: "暮蓝", ground: "#2a3757", motif: "#e8e1cd", accent: "#b18a5b" }
  };

  const layouts = {
    center: { name: "中心式", note: "外围一圈边饰，中心一组主纹" },
    field: { name: "满铺式", note: "主纹连续铺满，靠留白收边" },
    square: { name: "四方式", note: "中心一方，四角各一方" }
  };

  const sizes = {
    90: { label: "90 × 90", cm: 90, fabric: 0.9, cost: 148, price: 280 },
    65: { label: "65 × 65", cm: 65, fabric: 0.5, cost: 91, price: 175 }
  };

  const state = { motif: "sun", palette: "indigo", layout: "center", size: 90 };

  /* ---------- 绘制 ---------- */
  const C = 450;

  function ring(cx, cy, r, color, w, opacity) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${w}"${opacity ? ` opacity="${opacity}"` : ""}/>`;
  }

  function sunMotif(cx, cy, R, p) {
    const rEdge = R;
    const rInner = R * 0.955;
    const rRayLong = R * 0.7;
    const rRayShort = R * 0.81;
    const rAccent = R * 0.7;
    const rCut = R * 0.61;
    const rays = R < 80 ? 16 : 32;
    let s = ring(cx, cy, rEdge, p.motif, Math.max(1.2, R * 0.022));
    s += ring(cx, cy, rInner, p.motif, Math.max(0.8, R * 0.011));
    for (let i = 0; i < rays; i += 1) {
      const a = ((i * 360) / rays) * Math.PI / 180;
      const long = i % 2 === 0;
      const r2 = long ? rRayLong : rRayShort;
      s += `<line x1="${(cx + Math.cos(a) * rInner).toFixed(1)}" y1="${(cy + Math.sin(a) * rInner).toFixed(1)}" x2="${(cx + Math.cos(a) * r2).toFixed(1)}" y2="${(cy + Math.sin(a) * r2).toFixed(1)}" stroke="${p.motif}" stroke-width="${long ? Math.max(1.4, R * 0.027) : Math.max(1, R * 0.013)}"/>`;
    }
    s += ring(cx, cy, rAccent, p.accent, Math.max(2, R * 0.06));
    s += ring(cx, cy, rCut, p.motif, Math.max(0.8, R * 0.011));
    const d = R * 0.42;
    s += `<path d="M${cx} ${cy - d} L${cx + d} ${cy} L${cx} ${cy + d} L${cx - d} ${cy} Z" fill="none" stroke="${p.motif}" stroke-width="${Math.max(1.2, R * 0.027)}"/>`;
    s += `<path d="M${cx} ${cy - d * 0.52} L${cx + d * 0.52} ${cy} L${cx} ${cy + d * 0.52} L${cx - d * 0.52} ${cy} Z" fill="${p.accent}"/>`;
    return s;
  }

  function meanderMotif(cx, cy, R, p) {
    const w = R * 1.82;
    const x = cx - w / 2;
    const y = cy - w / 2;
    const k = w / 120;
    return `<g transform="translate(${x} ${y}) scale(${k})">
      <path d="M6 20H96V110H38V62H74" fill="none" stroke="${p.motif}" stroke-width="9"/>
      <path d="M24 38H78V92H56V80H68" fill="none" stroke="${p.accent}" stroke-width="5"/>
    </g>`;
  }

  function stripeMotif(cx, cy, R, p) {
    const bands = [
      [1, 0.028, p.motif],
      [0.92, 0.05, p.accent],
      [0.845, 0.02, p.motif],
      [0.77, 0.065, p.accent],
      [0.68, 0.02, p.motif],
      [0.605, 0.042, p.accent],
      [0.525, 0.016, p.motif]
    ];
    let s = "";
    bands.forEach(([f, wf, c]) => {
      const r = R * f;
      if (r > 4) s += ring(cx, cy, r, c, Math.max(1.5, R * wf), 0.95);
    });
    const inner = Math.max(2, R * 0.1);
    const outer = R * 0.525;
    for (let i = 0; i < 48; i += 1) {
      const a = (i * 7.5 * Math.PI) / 180;
      s += `<line x1="${(cx + Math.cos(a) * inner).toFixed(1)}" y1="${(cy + Math.sin(a) * inner).toFixed(1)}" x2="${(cx + Math.cos(a) * outer).toFixed(1)}" y2="${(cy + Math.sin(a) * outer).toFixed(1)}" stroke="${p.motif}" stroke-width="${Math.max(1, R * 0.006)}" opacity="0.5"/>`;
    }
    return s;
  }

  function motifSVG(kind, cx, cy, R, p) {
    if (kind === "sun") return sunMotif(cx, cy, R, p);
    if (kind === "meander") return meanderMotif(cx, cy, R, p);
    if (kind === "stripe") return stripeMotif(cx, cy, R, p);
    return "";
  }

  function tile(x, y, w, h, cell, fn) {
    let s = "";
    for (let gy = y; gy < y + h; gy += cell) {
      for (let gx = x; gx < x + w; gx += cell) {
        s += fn(gx + cell / 2, gy + cell / 2, cell * 0.4);
      }
    }
    return s;
  }

  function dotBand(p) {
    let s = "";
    for (let t = 20; t < 880; t += 24) {
      s += `<rect x="${t}" y="24" width="8" height="8" fill="${p.accent}" opacity="0.85"/>`;
      s += `<rect x="${t}" y="868" width="8" height="8" fill="${p.accent}" opacity="0.85"/>`;
      s += `<rect x="24" y="${t}" width="8" height="8" fill="${p.accent}" opacity="0.85"/>`;
      s += `<rect x="868" y="${t}" width="8" height="8" fill="${p.accent}" opacity="0.85"/>`;
    }
    return s;
  }

  function cornerBlock(cx, cy, p) {
    return `<g transform="translate(${cx} ${cy})">
      <rect x="-42" y="-42" width="84" height="84" fill="${p.ground}" stroke="${p.motif}" stroke-width="2.6"/>
      <rect x="-23" y="-23" width="46" height="46" fill="none" stroke="${p.motif}" stroke-width="1.8"/>
      <circle r="11" fill="${p.accent}"/>
      <path d="M0 -42V-23 M0 23V42 M-42 0H-23 M23 0H42" stroke="${p.motif}" stroke-width="2.4"/>
    </g>`;
  }

  function borderBand(p) {
    /* 四层边：卷边 → 点带 → 回纹主带 → 定线。
       上下用横向回纹，左右用竖向回纹，四角以方块收口。 */
    const corners = [[92, 92], [808, 92], [92, 808], [808, 808]].map(([x, y]) => cornerBlock(x, y, p)).join("");
    return `
      <rect x="3" y="3" width="894" height="894" fill="none" stroke="${p.motif}" stroke-width="3" opacity="0.45"/>
      <rect x="11" y="11" width="878" height="878" fill="none" stroke="${p.motif}" stroke-width="1" opacity="0.26"/>
      ${dotBand(p)}
      <rect x="50" y="50" width="800" height="84" fill="url(#patBand)"/>
      <rect x="50" y="766" width="800" height="84" fill="url(#patBand)"/>
      <rect x="50" y="134" width="84" height="632" fill="url(#patBandV)"/>
      <rect x="766" y="134" width="84" height="632" fill="url(#patBandV)"/>
      <rect x="50" y="50" width="800" height="800" fill="none" stroke="${p.motif}" stroke-width="2.6"/>
      <rect x="134" y="134" width="632" height="632" fill="none" stroke="${p.motif}" stroke-width="2.6"/>
      ${corners}
    `;
  }

  function cornerFlower(cx, cy, r, p) {
    return `<g transform="translate(${cx} ${cy})">
      <path d="M0 ${-r} L${r} 0 L0 ${r} L${-r} 0 Z" fill="none" stroke="${p.motif}" stroke-width="2.6"/>
      <rect x="${(-r * 0.36).toFixed(1)}" y="${(-r * 0.36).toFixed(1)}" width="${(r * 0.72).toFixed(1)}" height="${(r * 0.72).toFixed(1)}" fill="${p.accent}" opacity="0.92"/>
      <circle cx="0" cy="${(-r * 0.68).toFixed(1)}" r="${(r * 0.1).toFixed(1)}" fill="${p.motif}"/>
      <circle cx="0" cy="${(r * 0.68).toFixed(1)}" r="${(r * 0.1).toFixed(1)}" fill="${p.motif}"/>
      <circle cx="${(-r * 0.68).toFixed(1)}" cy="0" r="${(r * 0.1).toFixed(1)}" fill="${p.motif}"/>
      <circle cx="${(r * 0.68).toFixed(1)}" cy="0" r="${(r * 0.1).toFixed(1)}" fill="${p.motif}"/>
    </g>`;
  }

  function centerZone(p, m) {
    const x = 186;
    const size = 528;
    if (state.layout === "field") {
      const cell = 132;
      const body = tile(x, x, size, size, cell, (cx, cy, r) => motifSVG(m.id, cx, cy, r * 1.06, p));
      return `<g clip-path="url(#clipCenter)">
        <rect x="${x}" y="${x}" width="${size}" height="${size}" fill="${p.ground}"/>
        ${body}
      </g>
      <rect x="${x}" y="${x}" width="${size}" height="${size}" fill="none" stroke="${p.motif}" stroke-width="3"/>`;
    }
    if (state.layout === "square") {
      const half = 152;
      const corners = [[x + 72, x + 72], [x + size - 72, x + 72], [x + 72, x + size - 72], [x + size - 72, x + size - 72]]
        .map(([cx, cy]) => cornerFlower(cx, cy, 50, p)).join("");
      return `${motifSVG(m.id, C, C, half * 0.9, p)}
        <rect x="${C - half}" y="${C - half}" width="${half * 2}" height="${half * 2}" fill="none" stroke="${p.motif}" stroke-width="4"/>
        <rect x="${C - half - 15}" y="${C - half - 15}" width="${(half + 15) * 2}" height="${(half + 15) * 2}" fill="none" stroke="${p.motif}" stroke-width="1.4" opacity="0.55"/>
        ${corners}`;
    }
    const corners = [[x + 64, x + 64], [x + size - 64, x + 64], [x + 64, x + size - 64], [x + size - 64, x + size - 64]]
      .map(([cx, cy]) => cornerFlower(cx, cy, 52, p)).join("");
    return `${motifSVG(m.id, C, C, 208, p)}
      ${corners}`;
  }

  function signature(p, m) {
    return `<g font-family="'Microsoft YaHei', sans-serif" text-anchor="middle">
      <rect x="${C - 84}" y="672" width="168" height="28" fill="${p.ground}" stroke="${p.motif}" stroke-width="1.2" opacity="0.9"/>
      <text x="${C}" y="684" font-size="10" letter-spacing="2.2" fill="${p.motif}">白裤瑶 · 粘膏染</text>
      <text x="${C}" y="694" font-size="7.2" letter-spacing="1.2" fill="${p.accent}">广西南丹里湖 · ${m.code}</text>
    </g>`;
  }

  function renderScarf() {
    const p = palettes[state.palette];
    const m = motifs[state.motif];
    const svg = $("#scarfSvg");

    svg.innerHTML = `
      <title id="scarfTitle">${m.name}方巾预览</title>
      <desc id="scarfDesc">${p.name}配色，${layouts[state.layout].name}，${sizes[state.size].label} 厘米。</desc>
      <defs>
        <clipPath id="clipCenter"><rect x="186" y="186" width="528" height="528"/></clipPath>
        <pattern id="patBand" width="56" height="84" patternUnits="userSpaceOnUse" patternTransform="translate(6 34)">
          <path d="M7 22H47V62H25V42H39" fill="none" stroke="${p.motif}" stroke-width="5"/>
        </pattern>
        <pattern id="patBandV" width="84" height="56" patternUnits="userSpaceOnUse" patternTransform="translate(34 34)">
          <path d="M22 7V47H62V25H42V39" fill="none" stroke="${p.motif}" stroke-width="5"/>
        </pattern>
        <pattern id="silkTex" width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 0.6H3" stroke="#000000" stroke-width="0.4" opacity="0.06"/>
          <path d="M0 2.2H3" stroke="#ffffff" stroke-width="0.3" opacity="0.05"/>
        </pattern>
        <linearGradient id="silkSheen" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#ffffff" stop-opacity="0.13"/>
          <stop offset="0.38" stop-color="#ffffff" stop-opacity="0"/>
          <stop offset="0.62" stop-color="#ffffff" stop-opacity="0.07"/>
          <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
        </linearGradient>
        <filter id="waxJitter" x="-4%" y="-4%" width="108%" height="108%">
          <feTurbulence type="fractalNoise" baseFrequency="0.032" numOctaves="2" seed="7" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </defs>
      <rect width="900" height="900" fill="${p.ground}"/>
      <rect width="900" height="900" fill="url(#silkTex)"/>
      <g filter="url(#waxJitter)">
        ${borderBand(p)}
        ${centerZone(p, m)}
      </g>
      <rect width="900" height="900" fill="url(#silkSheen)"/>
      ${signature(p, m)}
    `;

    const s = sizes[state.size];
    const fee = s.price * 0.08;
    $("#priceVal").textContent = "¥" + s.price;
    $("#costVal").textContent = "¥" + s.cost;
    $("#feeVal").textContent = "¥" + fee.toFixed(1);
    $("#stageName").textContent = `${m.name} · ${p.name} · ${layouts[state.layout].name}`;
    $("#stageCode").textContent = `${m.code}-${state.size}`;
    $("#scarfTitle").textContent = `${m.name}方巾预览`;
    $("#scarfDesc").textContent = `${p.name}配色，${layouts[state.layout].name}，${s.label} 厘米。`;
  }

  /* ---------- 构建界面 ---------- */
  function motifThumb(m) {
    const p = palettes[state.palette];
    let body;
    if (m.id === "meander") {
      body = `<path d="M10 16H48V50H26V32H38" fill="none" stroke="${p.motif}" stroke-width="4"/>`;
    } else if (m.id === "hand") {
      body = `<g fill="none" stroke="${p.motif}" stroke-width="3" stroke-linecap="round">
        <path d="M13 45V26 M21 45V19 M30 45V15 M39 45V20 M47 45V27"/>
        <path d="M10 48H50" stroke-width="2.4"/>
      </g>`;
    } else if (m.id === "field") {
      body = `<g fill="none" stroke="${p.motif}" stroke-width="2.4">
        <rect x="14" y="14" width="32" height="32"/>
        <path d="M14 25H46 M14 35H46 M25 14V46 M35 14V46"/>
      </g>`;
    } else {
      body = motifSVG(m.id, 30, 30, 24, p);
    }
    return `<svg viewBox="0 0 60 60" aria-hidden="true">
      <rect width="60" height="60" fill="${p.ground}"/>
      ${body}
    </svg>`;
  }

  function buildMotifList() {
    const list = $("#motifList");
    list.innerHTML = Object.values(motifs).map(m => {
      const locked = m.grade !== "C";
      return `<button class="motif-card${m.id === state.motif ? " is-active" : ""}" type="button"
        data-motif="${m.id}" aria-pressed="${m.id === state.motif}" ${m.grade === "A" ? "disabled" : ""}>
        <span class="motif-thumb">${motifThumb(m)}</span>
        <span class="motif-meta"><strong>${m.name}</strong><small>${m.code}</small></span>
        <span class="motif-grade is-${m.grade.toLowerCase()}">${m.gradeText.split(" ")[0]}</span>
      </button>`;
    }).join("");

    $$(".motif-card", list).forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.motif;
        const m = motifs[key];
        if (m.locked) {
          showToast(m.locked);
          return;
        }
        state.motif = key;
        state.layout = m.layoutDefault;
        $$(".motif-card", list).forEach(b => {
          const active = b.dataset.motif === key;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        buildLayouts();
        renderScarf();
        updateProvLink();
      });
    });
  }

  function buildPalettes() {
    const grid = $("#paletteGrid");
    grid.innerHTML = Object.entries(palettes).map(([key, p]) => `
      <button class="swatch${key === state.palette ? " is-active" : ""}" type="button" data-palette="${key}"
        aria-pressed="${key === state.palette}" aria-label="${p.name}">
        <i style="background:${p.ground}"></i>
        <i style="background:${p.motif}"></i>
        <b>${p.name}</b>
      </button>`).join("");

    $$(".swatch", grid).forEach(btn => {
      btn.addEventListener("click", () => {
        state.palette = btn.dataset.palette;
        $$(".swatch", grid).forEach(b => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        buildMotifList();
        renderScarf();
      });
    });
  }

  function buildLayouts() {
    const row = $("#layoutRow");
    row.innerHTML = Object.entries(layouts).map(([key, l]) => `
      <button class="chip${key === state.layout ? " is-active" : ""}" type="button" data-layout="${key}"
        aria-pressed="${key === state.layout}">${l.name}</button>`).join("");

    $$(".chip", row).forEach(btn => {
      btn.addEventListener("click", () => {
        state.layout = btn.dataset.layout;
        $$(".chip", row).forEach(b => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        renderScarf();
      });
    });
  }

  function buildSizes() {
    const row = $("#sizeRow");
    row.innerHTML = Object.entries(sizes).map(([key, s]) => `
      <button class="chip${Number(key) === state.size ? " is-active" : ""}" type="button" data-size="${key}"
        aria-pressed="${Number(key) === state.size}">${s.label} cm<small>¥${s.price}</small></button>`).join("");

    $$(".chip", row).forEach(btn => {
      btn.addEventListener("click", () => {
        state.size = Number(btn.dataset.size);
        $$(".chip", row).forEach(b => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        renderScarf();
      });
    });
  }

  function buildProv() {
    const strip = $("#provStrip");
    strip.innerHTML = photos.map(ph => {
      const [w, h] = photoSizes[ph.slug] || [640, 480];
      return `
      <button class="prov-item" type="button" data-slug="${ph.slug}">
        <picture>
          <source srcset="assets/photos/${ph.slug}-thumb.webp" type="image/webp">
          <img src="assets/photos/${ph.slug}.jpg" alt="${ph.label}" width="${w}" height="${h}" loading="lazy" decoding="async">
        </picture>
        <span>${ph.label}</span>
      </button>`;
    }).join("");

    $$(".prov-item", strip).forEach(btn => {
      btn.addEventListener("click", () => openSource(btn.dataset.slug));
    });
    updateProvLink();
  }

  function updateProvLink() {
    const current = motifs[state.motif].source;
    $$(".prov-item").forEach(b => b.classList.toggle("is-linked", b.dataset.slug === current));
  }

  function openSource(slug) {
    const ph = photos.find(x => x.slug === slug) || photos[0];
    const img = $("#sourceImg");
    /* 先取 1600w WebP，个别环境不支持时退回原 JPEG */
    img.onerror = () => {
      img.onerror = null;
      img.src = `assets/photos/${ph.slug}.jpg`;
    };
    img.src = `assets/photos/${ph.slug}.webp`;
    img.alt = ph.label;
    $("#sourceKicker").textContent = "田野影像 · 2026.07";
    $("#sourceTitle").textContent = ph.label;
    $("#sourceText").textContent = ph.note;
    const dlg = $("#sourceModal");
    if (!dlg.open) dlg.showModal();
  }

  /* ---------- 方案卡 ---------- */
  function openScheme() {
    const p = palettes[state.palette];
    const m = motifs[state.motif];
    const s = sizes[state.size];
    const fee = s.price * 0.08;
    $("#schemeCode").textContent = `${m.code}-${state.size}`;
    $("#schemeTitle").textContent = `${m.name}方巾 · ${p.name}`;
    $("#schemeMotif").textContent = m.name;
    $("#schemeSource").textContent = (photos.find(x => x.slug === m.source) || {}).label || "南丹里湖";
    $("#schemeLayout").textContent = layouts[state.layout].name;
    $("#schemeSize").textContent = `${s.label} cm`;
    $("#schemePrice").textContent = "¥" + s.price;
    $("#schemeFee").textContent = "¥" + fee.toFixed(1);
    const dlg = $("#schemeModal");
    if (!dlg.open) dlg.showModal();
  }

  function copyScheme() {
    const p = palettes[state.palette];
    const m = motifs[state.motif];
    const s = sizes[state.size];
    const text = [
      "【纹以载道 · 诗巾方案】",
      `编号：${m.code}-${state.size}`,
      `纹样：${m.name}（来源：${(photos.find(x => x.slug === m.source) || {}).label || "南丹里湖"}）`,
      `配色：${p.name} / 构图：${layouts[state.layout].name}`,
      `规格：${s.label} cm · 6A 桑蚕丝 12 姆米 · 数码印花手工卷边`,
      `建议零售：¥${s.price}（含文化使用费 ¥${(s.price * 0.08).toFixed(1)}，8%）`,
      "文化署名：白裤瑶粘膏染 · 广西南丹里湖",
      "说明：学术作品交互原型，不构成真实订单。"
    ].join("\n");

    const done = () => showToast("方案说明已复制，可粘贴到答辩记录。");
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { showToast("复制失败，请截图保存。"); }
      ta.remove();
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  /* ---------- 交互 ---------- */
  let toastTimer;
  function showToast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-visible"), 3600);
  }

  function bindDialogs() {
    $$("[data-close]").forEach(btn => {
      btn.addEventListener("click", () => btn.closest("dialog").close());
    });
    $$("dialog").forEach(dlg => {
      dlg.addEventListener("click", e => {
        if (e.target === dlg) dlg.close();
      });
    });
  }

  function init() {
    buildMotifList();
    buildPalettes();
    buildLayouts();
    buildSizes();
    buildProv();
    renderScarf();
    bindDialogs();

    $("#saveBtn").addEventListener("click", openScheme);
    $("#copyScheme").addEventListener("click", copyScheme);
    $("#sourceBtn").addEventListener("click", () => openSource(motifs[state.motif].source));
  }

  init();
})();
