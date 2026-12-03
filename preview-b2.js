(() => {
  "use strict";

  /* B2 评审样张：只负责画，不碰主站的交互与成本模型。
     四个载体共用一套 defs（底色渐变 / 纹样 pattern / 织纹 / 投影），
     只有版型路径不同——这是这次重绘的核心改动。 */

  const dyes = {
    indigo1: { key: "indigo1", short: "一浸", name: "靛蓝 · 一浸", ground: "#6d8c9a", groundDeep: "#53707d", motif: "#f2ecdf", seam: "rgba(34, 50, 60, 0.38)", handle: "#5b4632" },
    indigo3: { key: "indigo3", short: "三浸", name: "靛蓝 · 三浸", ground: "#3b5f74", groundDeep: "#294553", motif: "#efe9db", seam: "rgba(18, 32, 41, 0.44)", handle: "#4a3524" },
    indigo5: { key: "indigo5", short: "五浸", name: "靛蓝 · 五浸", ground: "#223d4e", groundDeep: "#142a37", motif: "#ece6d7", seam: "rgba(8, 18, 24, 0.5)", handle: "#3a2a1c" },
    madder: { key: "madder", short: "套染", name: "靛蓝 + 茜草套染", ground: "#3f3c51", groundDeep: "#2c2a3c", motif: "#eee7d9", seam: "rgba(22, 20, 32, 0.46)", handle: "#3c2c26" }
  };

  /* 回形纹：单元 58，一粗一细两条同样的线，外圈是蜡渗的浅晕 */
  const MOTIF = { tile: 58, strokeWidth: 4, paths: ["M5 12H50V50H20V28H34"] };

  const state = { dye: "indigo3" };
  let seq = 0;

  function defs(id, p) {
    return `
      <defs>
        <linearGradient id="${id}-ground" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stop-color="${p.ground}"></stop>
          <stop offset="1" stop-color="${p.groundDeep}"></stop>
        </linearGradient>
        <pattern id="${id}-pat" width="${MOTIF.tile}" height="${MOTIF.tile}" patternUnits="userSpaceOnUse">
          ${MOTIF.paths.map(d => `
            <path d="${d}" fill="none" stroke="${p.motif}" stroke-width="${(MOTIF.strokeWidth + 1.8).toFixed(1)}" stroke-linecap="square" stroke-linejoin="miter" opacity="0.14"></path>
            <path d="${d}" fill="none" stroke="${p.motif}" stroke-width="${MOTIF.strokeWidth}" stroke-linecap="square" stroke-linejoin="miter"></path>
          `).join("")}
        </pattern>
        <pattern id="${id}-weave" width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 0.5H3" stroke="#0c1a22" stroke-width="0.5" opacity="0.15"></path>
          <path d="M0 2H3" stroke="#ffffff" stroke-width="0.4" opacity="0.09"></path>
        </pattern>
        <filter id="${id}-shadow" x="-30%" y="-30%" width="160%" height="180%">
          <feDropShadow dx="0" dy="14" stdDeviation="14" flood-color="#332c24" flood-opacity="0.16"></feDropShadow>
        </filter>
      </defs>`;
  }

  function tag(x, y, p, line2, w = 50) {
    return `
      <g transform="translate(${x} ${y}) rotate(-4)">
        <rect x="${-w / 2}" y="-11.5" width="${w}" height="23" rx="1" fill="#efe7d6" opacity="0.95"></rect>
        <rect x="${-w / 2}" y="-11.5" width="6" height="23" fill="${p.groundDeep}"></rect>
        <text x="${-w / 2 + 9}" y="-1.6" font-family="Microsoft YaHei, sans-serif" font-size="4" letter-spacing="0.2" fill="#5a4a3a">白裤瑶粘膏染</text>
        <text x="${-w / 2 + 9}" y="5.6" font-family="Microsoft YaHei, sans-serif" font-size="3.5" letter-spacing="0.2" fill="#8b7a66">${line2}</text>
      </g>`;
  }

  /* ---------- 新版：托特包（上宽下收，圆角底，双层布提手） ---------- */
  function toteNew(id, p) {
    const body = "M128 152 H432 L408 414 Q408 432 392 432 Q280 446 168 432 Q152 432 152 414 Z";
    return `
      <g filter="url(#${id}-shadow)">
        <path d="M186 152 C186 62 374 62 374 152" fill="none" stroke="${p.groundDeep}" stroke-width="15" stroke-linecap="round"></path>
        <path d="M186 152 C186 62 374 62 374 152" fill="none" stroke="${p.ground}" stroke-width="9" stroke-linecap="round"></path>
        <path d="M186 74 C230 56 330 56 374 74" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.1" stroke-dasharray="6 5"></path>
        <path d="${body}" fill="url(#${id}-ground)"></path>
        <clipPath id="${id}-clip"><path d="${body}"></path></clipPath>
        <g clip-path="url(#${id}-clip)">
          <rect x="152" y="176" width="256" height="234" fill="url(#${id}-pat)"></rect>
          <rect x="120" y="152" width="320" height="22" fill="rgba(0,0,0,0.24)"></rect>
          <rect x="110" y="120" width="340" height="330" fill="url(#${id}-weave)"></rect>
          <rect x="150" y="404" width="264" height="42" fill="rgba(0,0,0,0.15)"></rect>
        </g>
        <path d="M128 175 H432" fill="none" stroke="${p.seam}" stroke-width="2" opacity="0.8"></path>
        <path d="M128 182 H432" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="0.9" stroke-dasharray="6 5"></path>
        <path d="M152 404 Q280 416 408 404" fill="none" stroke="${p.seam}" stroke-width="2" opacity="0.85"></path>
        <path d="M152 398 Q280 410 408 398" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="0.9" stroke-dasharray="7 6"></path>
        <path d="${body}" fill="none" stroke="${p.seam}" stroke-width="1.7"></path>
        ${tag(372, 382, p, `棉织带 · ${p.short}`)}
      </g>`;
  }

  /* ---------- 新版：围裙（胸兜 + A 字裙身，纹样满铺） ---------- */
  function apronNew(id, p) {
    const body = "M236 104 H324 L332 238 H392 L424 420 Q426 436 408 437 Q280 452 152 437 Q134 436 136 420 L168 238 H228 Z";
    return `
      <g filter="url(#${id}-shadow)">
        <path d="M252 96 C252 62 308 62 308 96" fill="none" stroke="${p.handle}" stroke-width="6" stroke-linecap="round"></path>
        <path d="M168 238 C142 244 124 258 114 280" fill="none" stroke="${p.handle}" stroke-width="5.5" stroke-linecap="round"></path>
        <path d="M392 238 C418 244 436 258 446 280" fill="none" stroke="${p.handle}" stroke-width="5.5" stroke-linecap="round"></path>
        <path d="${body}" fill="url(#${id}-ground)"></path>
        <clipPath id="${id}-clip"><path d="${body}"></path></clipPath>
        <g clip-path="url(#${id}-clip)">
          <rect x="150" y="112" width="260" height="326" fill="url(#${id}-pat)"></rect>
          <rect x="110" y="90" width="340" height="380" fill="url(#${id}-weave)"></rect>
          <rect x="130" y="404" width="300" height="50" fill="rgba(0,0,0,0.14)"></rect>
        </g>
        <path d="M168 238 H392" fill="none" stroke="${p.seam}" stroke-width="2.2" opacity="0.85"></path>
        <path d="M168 244 H392" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="0.9" stroke-dasharray="6 5"></path>
        <path d="M212 316 H348 V392 Q280 408 212 392 Z" fill="${p.groundDeep}" opacity="0.96" stroke="${p.seam}" stroke-width="1.5"></path>
        <path d="M212 322 H348" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="0.9" stroke-dasharray="6 5"></path>
        <path d="M218 324 V386" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"></path>
        <path d="M342 324 V386" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="0.8"></path>
        <path d="M236 104 V238" fill="none" stroke="${p.seam}" stroke-width="1" opacity="0.3"></path>
        <path d="M324 104 V238" fill="none" stroke="${p.seam}" stroke-width="1" opacity="0.3"></path>
        <path d="M152 431 Q280 446 408 431" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="0.9" stroke-dasharray="7 6"></path>
        <path d="${body}" fill="none" stroke="${p.seam}" stroke-width="1.7"></path>
        ${tag(382, 396, p, `棉麻 · ${p.short}`, 46)}
      </g>`;
  }

  /* ---------- 新版：短衫（标准 T 型，满印） ---------- */
  function teeNew(id, p) {
    const body = "M250 112 L310 112 L370 128 L424 200 L376 236 L360 208 L360 404 Q280 422 200 404 L200 208 L184 236 L136 200 L190 128 Z";
    return `
      <g filter="url(#${id}-shadow)">
        <path d="${body}" fill="url(#${id}-ground)"></path>
        <clipPath id="${id}-clip"><path d="${body}"></path></clipPath>
        <g clip-path="url(#${id}-clip)">
          <rect x="150" y="118" width="260" height="300" fill="url(#${id}-pat)"></rect>
          <rect x="120" y="90" width="320" height="360" fill="url(#${id}-weave)"></rect>
          <rect x="120" y="392" width="320" height="40" fill="rgba(0,0,0,0.16)"></rect>
          <rect x="120" y="90" width="320" height="42" fill="rgba(0,0,0,0.10)"></rect>
        </g>
        <path d="M250 112 Q280 136 310 112" fill="none" stroke="${p.groundDeep}" stroke-width="10" stroke-linecap="round"></path>
        <path d="M250 112 Q280 136 310 112" fill="none" stroke="rgba(255,255,255,0.24)" stroke-width="1.6" stroke-linecap="round"></path>
        <path d="M190 128 L250 112" fill="none" stroke="${p.seam}" stroke-width="1.2" opacity="0.55"></path>
        <path d="M370 128 L310 112" fill="none" stroke="${p.seam}" stroke-width="1.2" opacity="0.55"></path>
        <path d="M136 200 L184 236" fill="none" stroke="${p.seam}" stroke-width="1.4" opacity="0.7"></path>
        <path d="M424 200 L376 236" fill="none" stroke="${p.seam}" stroke-width="1.4" opacity="0.7"></path>
        <path d="M146 206 L192 240" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="0.9" stroke-dasharray="4 4"></path>
        <path d="M414 206 L368 240" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="0.9" stroke-dasharray="4 4"></path>
        <path d="M200 392 H360" fill="none" stroke="${p.seam}" stroke-width="2" opacity="0.75"></path>
        <path d="M200 398 H360" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="0.9" stroke-dasharray="7 6"></path>
        <path d="${body}" fill="none" stroke="${p.seam}" stroke-width="1.6"></path>
        ${tag(352, 372, p, `棉针织 · ${p.short}`, 46)}
      </g>`;
  }

  /* ---------- 丝巾：沿用主站构图，不改 ---------- */
  function scarfKeep(id, p) {
    const stitches = [];
    for (let i = 0; i < 24; i += 1) {
      const x = 134 + i * 12.4;
      stitches.push(`M${x.toFixed(1)} 86 H${(x + 7).toFixed(1)}`);
      stitches.push(`M${x.toFixed(1)} 386 H${(x + 7).toFixed(1)}`);
      const y = 96 + i * 12.1;
      stitches.push(`M130 ${y.toFixed(1)} V${(y + 7).toFixed(1)}`);
      stitches.push(`M430 ${y.toFixed(1)} V${(y + 7).toFixed(1)}`);
    }
    return `
      <g transform="rotate(-3 280 245)" filter="url(#${id}-shadow)">
        <rect x="126" y="82" width="308" height="308" fill="url(#${id}-ground)"></rect>
        <rect x="148" y="104" width="264" height="264" fill="none" stroke="url(#${id}-pat)" stroke-width="14"></rect>
        <rect x="200" y="156" width="160" height="160" fill="url(#${id}-pat)"></rect>
        <rect x="126" y="82" width="308" height="308" fill="url(#${id}-weave)"></rect>
        <rect x="132" y="88" width="296" height="296" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="0.7" stroke-dasharray="3 3"></rect>
        <path d="${stitches.join(" ")}" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="0.6"></path>
        <rect x="126" y="82" width="308" height="308" fill="none" stroke="${p.seam}" stroke-width="1.3"></rect>
        ${tag(392, 356, p, `6A 桑蚕丝 · ${p.short}`, 48)}
      </g>`;
  }

  /* ---------- 旧版：只用于对比 ---------- */
  function toteOld(id, p) {
    const body = "M150 150 L410 150 L436 432 Q280 450 124 432 Z";
    return `
      <g filter="url(#${id}-shadow)">
        <path d="M168 152 C168 82 392 82 392 152" fill="none" stroke="${p.groundDeep}" stroke-width="14"></path>
        <path d="${body}" fill="url(#${id}-ground)"></path>
        <clipPath id="${id}-clip"><path d="${body}"></path></clipPath>
        <g clip-path="url(#${id}-clip)">
          <rect x="142" y="298" width="276" height="150" fill="url(#${id}-pat)"></rect>
          <rect x="150" y="170" width="260" height="9" fill="${p.motif}" opacity="0.72"></rect>
          <rect x="110" y="140" width="330" height="320" fill="url(#${id}-weave)"></rect>
        </g>
        <path d="M142 297 H418" fill="none" stroke="${p.seam}" stroke-width="2.4" opacity="0.55"></path>
        <path d="${body}" fill="none" stroke="${p.seam}" stroke-width="1.7"></path>
        ${tag(392, 398, p, `棉织带 · ${p.short}`)}
      </g>`;
  }

  function apronOld(id, p) {
    const body = "M226 112 H334 L352 286 H394 L426 438 Q280 462 134 438 L166 286 H208 Z";
    return `
      <g filter="url(#${id}-shadow)">
        <path d="M226 78 C226 58 246 58 246 78 L246 114" fill="none" stroke="${p.handle}" stroke-width="6.5" stroke-linecap="round"></path>
        <path d="M334 78 C334 58 314 58 314 78 L314 114" fill="none" stroke="${p.handle}" stroke-width="6.5" stroke-linecap="round"></path>
        <path d="${body}" fill="url(#${id}-ground)"></path>
        <clipPath id="${id}-clip"><path d="${body}"></path></clipPath>
        <g clip-path="url(#${id}-clip)">
          <rect x="130" y="366" width="300" height="82" fill="url(#${id}-pat)"></rect>
          <rect x="250" y="150" width="60" height="108" fill="url(#${id}-pat)"></rect>
        </g>
        <path d="${body}" fill="url(#${id}-weave)"></path>
        <path d="M208 286 H352" fill="none" stroke="${p.seam}" stroke-width="1.4" stroke-dasharray="4 6"></path>
        <path d="${body}" fill="none" stroke="${p.seam}" stroke-width="1.7"></path>
        ${tag(404, 424, p, `棉麻 · ${p.short}`, 46)}
      </g>`;
  }

  function teeOld(id, p) {
    const body = "M198 112 L250 86 Q280 106 310 86 L362 112 L412 168 L368 202 L350 176 L350 430 Q280 448 210 430 L210 176 L192 202 L148 168 Z";
    return `
      <g filter="url(#${id}-shadow)">
        <path d="${body}" fill="url(#${id}-ground)"></path>
        <clipPath id="${id}-clip"><path d="${body}"></path></clipPath>
        <g clip-path="url(#${id}-clip)">
          <rect x="230" y="184" width="100" height="112" fill="url(#${id}-pat)"></rect>
        </g>
        <path d="${body}" fill="url(#${id}-weave)"></path>
        <path d="M250 86 Q280 116 310 86" fill="none" stroke="${p.seam}" stroke-width="5" stroke-linecap="round"></path>
        <path d="${body}" fill="none" stroke="${p.seam}" stroke-width="1.5"></path>
        ${tag(336, 396, p, `棉针织 · ${p.short}`, 46)}
      </g>`;
  }

  const RENDER = {
    "tote-new": toteNew,
    "apron-new": apronNew,
    "tee-new": teeNew,
    "scarf-keep": scarfKeep,
    "tote-old": toteOld,
    "apron-old": apronOld,
    "tee-old": teeOld
  };

  function renderAll() {
    const p = dyes[state.dye];
    document.querySelectorAll("[data-render]").forEach(el => {
      const kind = el.dataset.render;
      const draw = RENDER[kind];
      if (!draw) return;
      seq += 1;
      const id = `b2-${kind}-${seq}`;
      el.innerHTML = `
        ${defs(id, p)}
        <ellipse cx="280" cy="462" rx="150" ry="18" fill="#6d6252" opacity="0.12"></ellipse>
        ${draw(id, p)}`;
    });
  }

  document.querySelectorAll(".dye-chip").forEach(btn => {
    btn.addEventListener("click", () => {
      state.dye = btn.dataset.dye;
      document.querySelectorAll(".dye-chip").forEach(b => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      renderAll();
    });
  });

  renderAll();
})();
