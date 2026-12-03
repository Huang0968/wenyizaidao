(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const header = $("#siteHeader");
  const menuBtn = $("#menuBtn");
  const mainNav = $("#mainNav");
  const loginBtn = $("#loginBtn");
  const loginBtnBottom = $("#loginBtnBottom");
  const loginLabel = $("#loginLabel");
  const loginModal = $("#loginModal");
  const loginForm = $("#loginForm");
  const demoName = $("#demoName");
  const demoCode = $("#demoCode");
  const patternModal = $("#patternModal");
  const schemeModal = $("#schemeModal");
  const toast = $("#toast");

  /* 染制工艺：白裤瑶粘膏染的主色是靛蓝。
     深浅不靠“调色盘”，靠浸染次数；套染属越出传统工艺的扩展，必须标注。
     所以工坊不给任意配色，只给工艺上真实能做出的四种结果。 */
  const dyeRecipes = {
    indigo1: {
      key: "indigo1",
      name: "靛蓝 · 一浸",
      short: "一浸",
      ground: "#6d8c9a",
      groundDeep: "#53707d",
      motif: "#f2ecdf",
      seam: "rgba(34, 50, 60, 0.38)",
      handle: "#5b4632",
      passes: 1,
      dyeCost: 0,
      note: "一次浸染晾干，色浅，常见于日常衣物。"
    },
    indigo3: {
      key: "indigo3",
      name: "靛蓝 · 三浸",
      short: "三浸",
      ground: "#3b5f74",
      groundDeep: "#294553",
      motif: "#efe9db",
      seam: "rgba(18, 32, 41, 0.44)",
      handle: "#4a3524",
      passes: 3,
      dyeCost: 26,
      note: "传统常染。反复浸染、氧化、晾晒三次，色牢度较好。"
    },
    indigo5: {
      key: "indigo5",
      name: "靛蓝 · 五浸",
      short: "五浸",
      ground: "#223d4e",
      groundDeep: "#142a37",
      motif: "#ece6d7",
      seam: "rgba(8, 18, 24, 0.5)",
      handle: "#3a2a1c",
      passes: 5,
      dyeCost: 48,
      note: "深靛。五次浸染与晾晒，耗水与工时显著增加。"
    },
    madder: {
      key: "madder",
      name: "靛蓝 + 茜草套染",
      short: "套染",
      ground: "#3f3c51",
      groundDeep: "#2c2a3c",
      motif: "#eee7d9",
      seam: "rgba(22, 20, 32, 0.46)",
      handle: "#3c2c26",
      passes: 6,
      dyeCost: 72,
      note: "两次染浴，色相偏紫灰。属工艺扩展，须在吊牌写明“非传统单缸靛蓝”。"
    }
  };

  /* 成本模型：面料用量 × 米价 + 染制 + 工时 + 辅料 + 打样摊销。
     工价按南丹当地手工 35 元/小时计，倍率 1.9 覆盖损耗与渠道。
     这些数不是真报价，但每一项都能在答辩时被追问。 */
  const LABOR_RATE = 35;

  const motifs = {
    meander: {
      name: "回形纹",
      grade: "C类 · 自由转译",
      gradeClass: "grade-c",
      tile: 58,
      paths: ["M5 12H50V50H20V28H34"],
      strokeWidth: 4
    },
    hand: {
      name: "五指纹",
      grade: "B类 · 授权转译",
      gradeClass: "grade-b",
      tile: 66,
      paths: [
        "M7 58V22C7 15 17 15 17 22V58",
        "M20 58V14C20 7 30 7 30 14V58",
        "M33 58V11C33 4 43 4 43 11V58",
        "M46 58V15C46 8 56 8 56 15V58",
        "M59 58V24C59 17 64 17 64 24V58",
        "M2 58H64"
      ],
      strokeWidth: 2.6
    },
    king: {
      name: "瑶王印",
      grade: "A类 · 禁止商业转译",
      gradeClass: "grade-a",
      tile: 62,
      paths: [
        "M4 4H58V58H4Z",
        "M20 4V58M40 4V58M4 20H58M4 40H58"
      ],
      strokeWidth: 2.4
    }
  };

  const carriers = {
    tote: {
      name: "托特包",
      code: "C-001",
      fabric: "手织白棉平纹",
      weight: "340 g/m²",
      width: "门幅 90 cm",
      usage: 0.62,
      meterPrice: 78,
      labor: 2.4,
      hardware: 12,
      hardwareName: "本色棉织带 · 扣件",
      proof: 18,
      story: "包身用整幅布裁切，纹样沿经向连续排布，不拼接、不断纹。织带压线固定在袋口，避免承重时拉扯纹样。"
    },
    scarf: {
      name: "丝巾",
      code: "C-002",
      fabric: "6A 桑蚕丝 斜纹",
      weight: "12 姆米",
      width: "门幅 114 cm",
      usage: 0.45,
      meterPrice: 268,
      labor: 1.2,
      hardware: 15,
      hardwareName: "手工卷边 · 暗缝",
      proof: 20,
      story: "方形构图把回形纹组织成可佩戴的边界。四边手工卷边，纹样距边留 3 cm，避免佩戴时折损主体结构。"
    },
    apron: {
      name: "围裙",
      code: "C-003",
      fabric: "手织棉麻平纹",
      weight: "280 g/m²",
      width: "门幅 90 cm",
      usage: 0.88,
      meterPrice: 62,
      labor: 2.0,
      hardware: 9,
      hardwareName: "棉绳系带 · 双针压线",
      proof: 18,
      story: "把纹样带回劳动场景。前襟保持完整构图，系带与口袋的位置避开核心纹样，不切割、不缩略。"
    },
    tee: {
      name: "短衫",
      code: "C-004",
      fabric: "手织棉针织",
      weight: "220 g/m²",
      width: "门幅 160 cm",
      usage: 0.95,
      meterPrice: 56,
      labor: 1.6,
      hardware: 7,
      hardwareName: "罗纹领 · 包缝袖口",
      proof: 16,
      story: "轻量载体，单侧小面积排布。纹样不贴满全身，避免把文化符号稀释成背景花纹。"
    }
  };

  const patternDetails = {
    king: {
      code: "BYK-YWY-0001",
      title: "瑶王印",
      sub: "田型九格 · 族群权力记忆",
      grade: "A类 · 禁止商业转译",
      gradeClass: "grade-a",
      meaning: "与族群权力记忆、迁徙叙事相关联。具体释义应以传承人口述档案为准，本页仅作演示性概述。",
      rule: "仅限原形态用于仪式场合、传承教学与博物馆陈列，不得简化、变形或用于商业产品。",
      carrier: "传统服饰、仪式用品、博物馆陈列",
      action: "查看授权机制",
      actionType: "rights"
    },
    hand: {
      code: "BYK-WZ-0002",
      title: "五指纹",
      sub: "祖先手迹 · 族群记忆",
      grade: "B类 · 授权转译",
      gradeClass: "grade-b",
      meaning: "与祖先手迹、族群记忆相关。属高文化敏感纹样，转译须保留五条主纹与核心构图。",
      rule: "经传承人社区会议授权后方可转译；须标注“白裤瑶粘膏染 · 广西南丹里湖”来源，并按协议分享收益。",
      carrier: "高端定制产品、文化空间装饰、出版物",
      action: "查看授权路径",
      actionType: "rights"
    },
    meander: {
      code: "BYK-HX-0003",
      title: "回形纹",
      sub: "连续回折 · 装饰性几何",
      grade: "C类 · 自由转译",
      gradeClass: "grade-c",
      meaning: "语义负载较轻的装饰性几何纹样，适合作为创新性使用的入口。基本形制保留连续回折结构。",
      rule: "可在保留基本形制特征的前提下自由配色、调整密度与适配载体，并自动生成文化署名。",
      carrier: "包袋、丝巾、围裙、服饰配件、数字界面",
      action: "用它开始设计",
      actionType: "studio"
    }
  };

  let currentCarrier = "tote";
  let currentMotif = "meander";
  let currentDye = "indigo3";
  let currentDensity = 1;
  let lastScheme = null;
  let toastTimer = null;

  const productGroup = $("#productGroup");
  const productPattern = $("#productPattern");
  const shadeStops = $$("#productShade stop");
  const productTitle = $("#productTitle");
  const productDesc = $("#productDesc");
  const productName = $("#productName");
  const productGrade = $("#productGrade");
  const productStory = $("#productStory");
  const productPrice = $("#productPrice");
  const cultureFee = $("#cultureFee");
  const previewCode = $("#previewCode");
  const densityInput = $("#density");
  const densityOut = $("#densityOut");

  function money(value) {
    return "¥" + value.toFixed(0);
  }

  function setPattern() {
    const motif = motifs[currentMotif];
    const dye = dyeRecipes[currentDye];
    const size = motif.tile / currentDensity;
    productPattern.setAttribute("width", size.toFixed(2));
    productPattern.setAttribute("height", size.toFixed(2));
    /* 粘膏染是“靛底留白”：白线是涂粘膏防染的位置，两侧会有蜡渗的浅晕。
       所以每条纹样画两层：外层浅晕，内层实线。 */
    productPattern.innerHTML = motif.paths
      .map(
        path => `<path d="${path}" fill="none" stroke="${dye.motif}" stroke-width="${(motif.strokeWidth + 1.8).toFixed(1)}" stroke-linecap="square" stroke-linejoin="miter" opacity="0.14"></path>
        <path d="${path}" fill="none" stroke="${dye.motif}" stroke-width="${motif.strokeWidth}" stroke-linecap="square" stroke-linejoin="miter"></path>`
      )
      .join("");
  }

  /* 四个载体共用同一套绘制语言：版型路径 + 满铺纹样 + 缝线关系 + 吊牌。
     全局 defs 里已有 productShade（底色）、productPattern（当前纹样）、
     weaveTex（织纹）、softShadow（投影），这里只画版型。 */
  function tag(x, y, p, line2, w = 50) {
    return `
      <g transform="translate(${x} ${y}) rotate(-4)">
        <rect x="${-w / 2}" y="-11.5" width="${w}" height="23" rx="1" fill="#efe7d6" opacity="0.95"></rect>
        <rect x="${-w / 2}" y="-11.5" width="6" height="23" fill="${p.groundDeep}"></rect>
        <text x="${-w / 2 + 9}" y="-1.6" font-family="Microsoft YaHei, sans-serif" font-size="4" letter-spacing="0.2" fill="#5a4a3a">白裤瑶粘膏染</text>
        <text x="${-w / 2 + 9}" y="5.6" font-family="Microsoft YaHei, sans-serif" font-size="3.5" letter-spacing="0.2" fill="#8b7a66">${line2}</text>
      </g>`;
  }

  /* 托特包：上宽下收的袋型，圆角底 + 底襠，双层布提手，纹样从袋口压线下满铺到袋底。 */
  function toteMarkup(p) {
    const body = "M128 152 H432 L408 414 Q408 432 392 432 Q280 446 168 432 Q152 432 152 414 Z";
    return `
      <g>
        <path d="M186 152 C186 62 374 62 374 152" fill="none" stroke="${p.groundDeep}" stroke-width="15" stroke-linecap="round"></path>
        <path d="M186 152 C186 62 374 62 374 152" fill="none" stroke="${p.ground}" stroke-width="9" stroke-linecap="round"></path>
        <path d="M186 74 C230 56 330 56 374 74" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="1.1" stroke-dasharray="6 5"></path>
        <path d="${body}" fill="url(#productShade)"></path>
        <clipPath id="clipProduct"><path d="${body}"></path></clipPath>
        <g clip-path="url(#clipProduct)">
          <rect x="152" y="176" width="256" height="234" fill="url(#productPattern)"></rect>
          <rect x="120" y="152" width="320" height="22" fill="rgba(0,0,0,0.24)"></rect>
          <rect x="110" y="120" width="340" height="330" fill="url(#weaveTex)"></rect>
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

  /* 丝巾：真丝方巾不做流苏，走手工卷边——四边向内折 0.5cm 暗缝，针脚密而短。 */
  function scarfMarkup(p) {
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
      <g transform="rotate(-3 280 245)">
        <rect x="126" y="82" width="308" height="308" fill="url(#productShade)"></rect>
        <!-- 方巾章法：四周宽边框，中心一块主体，之间留白 -->
        <rect x="148" y="104" width="264" height="264" fill="none" stroke="url(#productPattern)" stroke-width="14"></rect>
        <rect x="200" y="156" width="160" height="160" fill="url(#productPattern)"></rect>
        <rect x="126" y="82" width="308" height="308" fill="url(#weaveTex)"></rect>
        <rect x="126" y="82" width="308" height="308" fill="url(#silkSheen)" opacity="0.55"></rect>
        <rect x="126" y="82" width="308" height="308" fill="none" stroke="${p.seam}" stroke-width="1.3"></rect>
        <rect x="132" y="88" width="296" height="296" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="0.7" stroke-dasharray="3 3"></rect>
        <path d="${stitches.join(" ")}" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="0.6"></path>
        <path d="M150 82 C188 176 188 296 150 390" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1.6"></path>
        <path d="M410 82 C372 176 372 296 410 390" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1.6"></path>
        ${tag(392, 356, p, `6A 桑蚕丝 · ${p.short}`, 48)}
      </g>`;
  }

  /* 围裙：胸兜 + A 字裙身，颈带与两侧系带外露一小段，纹样满铺，贴袋压在纹样上。 */
  function apronMarkup(p) {
    const body = "M236 104 H324 L332 238 H392 L424 420 Q426 436 408 437 Q280 452 152 437 Q134 436 136 420 L168 238 H228 Z";
    return `
      <g>
        <path d="M244 104 C244 60 316 60 316 104" fill="none" stroke="${p.handle}" stroke-width="7" stroke-linecap="round"></path>
        <path d="M244 104 C244 60 316 60 316 104" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="2.2" stroke-linecap="round"></path>
        <path d="M168 238 C156 256 148 280 146 308" fill="none" stroke="${p.handle}" stroke-width="5" stroke-linecap="round"></path>
        <path d="M392 238 C404 256 412 280 414 308" fill="none" stroke="${p.handle}" stroke-width="5" stroke-linecap="round"></path>
        <path d="${body}" fill="url(#productShade)"></path>
        <clipPath id="clipProduct"><path d="${body}"></path></clipPath>
        <g clip-path="url(#clipProduct)">
          <rect x="150" y="112" width="260" height="326" fill="url(#productPattern)"></rect>
          <rect x="110" y="90" width="340" height="380" fill="url(#weaveTex)"></rect>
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

  /* 短衫：标准 T 型版型，满印到袖口，只在罗纹领、下摆与袖口压边处留白。 */
  function teeMarkup(p) {
    const body = "M250 112 L310 112 L370 128 L424 200 L376 236 L360 208 L360 404 Q280 422 200 404 L200 208 L184 236 L136 200 L190 128 Z";
    return `
      <g>
        <path d="${body}" fill="url(#productShade)"></path>
        <clipPath id="clipProduct"><path d="${body}"></path></clipPath>
        <g clip-path="url(#clipProduct)">
          <rect x="150" y="118" width="260" height="300" fill="url(#productPattern)"></rect>
          <rect x="120" y="90" width="320" height="360" fill="url(#weaveTex)"></rect>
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

  /* 成本不是拍出来的：面料 + 染制 + 工时 + 辅料 + 打样摊销，再乘 1.9 倍率。 */
  function computeCost(carrier, dye) {
    const fabric = carrier.usage * carrier.meterPrice;
    const labor = carrier.labor * LABOR_RATE;
    const cost = fabric + dye.dyeCost + labor + carrier.hardware + carrier.proof;
    const retail = Math.round((cost * 1.9) / 5) * 5;
    return { fabric, labor, cost, retail, fee: retail * 0.08 };
  }

  function updatePreview() {
    const dye = dyeRecipes[currentDye];
    const motif = motifs[currentMotif];
    const carrier = carriers[currentCarrier];
    const calc = computeCost(carrier, dye);
    /* 画布 560 单位对应约 40 cm 幅宽，用于把纹样单元换算成厘米。 */
    const unitCm = ((motif.tile / currentDensity) * (40 / 560)).toFixed(1);

    shadeStops[0].setAttribute("stop-color", dye.ground);
    shadeStops[1].setAttribute("stop-color", dye.groundDeep);
    setPattern();

    const markup = {
      tote: toteMarkup,
      scarf: scarfMarkup,
      apron: apronMarkup,
      tee: teeMarkup
    }[currentCarrier](dye);

    productGroup.innerHTML = markup;
    productTitle.textContent = `${motif.name}${carrier.name}工艺预览`;
    productDesc.textContent = `${dye.name}，${carrier.fabric}，纹样单元 ${unitCm} 厘米的${carrier.name}。`;
    productName.textContent = `${motif.name}${carrier.name}`;
    productGrade.textContent = motif.grade;
    productGrade.className = `grade ${motif.gradeClass}`;
    productStory.textContent = carrier.story;
    productPrice.textContent = "¥" + calc.retail;
    cultureFee.textContent = "¥" + calc.fee.toFixed(1);
    previewCode.textContent = `BYK · ${carrier.code}`;

    if ($("#specFabric")) {
      $("#specFabric").textContent = `${carrier.fabric} · ${carrier.weight}`;
      $("#specWidth").textContent = `${carrier.width}，用量 ${carrier.usage.toFixed(2)} m`;
      $("#specDye").textContent = `${dye.name}，${dye.passes} 次浸染`;
      $("#specUnit").textContent = `单元 ${unitCm} cm，经向连续`;
      $("#specLabor").textContent = `${carrier.labor.toFixed(1)} h × ¥${LABOR_RATE}`;
      $("#specCost").textContent = "¥" + calc.cost.toFixed(0);
    }

    densityOut.textContent = `${unitCm} cm`;
    densityInput.setAttribute("aria-valuetext", `纹样单元 ${unitCm} 厘米`);
  }

  function selectCarrier(button) {
    currentCarrier = button.dataset.carrier;
    $$(".carrier").forEach(item => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    updatePreview();
  }

  function selectDye(button) {
    currentDye = button.dataset.dye;
    $$(".dye").forEach(item => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    updatePreview();
  }

  function selectMotif(button) {
    if (button.disabled) return;
    if (button.dataset.motif !== "meander") {
      showToast("B类纹样需经传承人社区授权，演示版不开放直接定制。");
      return;
    }
    currentMotif = button.dataset.motif;
    $$(".motif-btn").forEach(item => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    updatePreview();
  }

  function showToast(message) {
    window.clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("is-visible");
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
  }

  function openDialog(dialog) {
    if (!dialog || typeof dialog.showModal !== "function") return;
    dialog.showModal();
    document.body.classList.add("modal-open");
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    dialog.close();
    if (!$("dialog[open]")) document.body.classList.remove("modal-open");
  }

  function setLoggedIn(name) {
    loginLabel.textContent = name ? `演示账号 · ${name}` : "演示账号";
    loginBtn.classList.add("is-logged");
    loginBtn.title = "已进入演示模式";
  }

  function readStoredUser() {
    try {
      return window.localStorage.getItem("wyd-demo-user") || "";
    } catch (error) {
      return "";
    }
  }

  function storeUser(name) {
    try {
      window.localStorage.setItem("wyd-demo-user", name);
    } catch (error) {
      // Local storage can be unavailable when opened from a restricted file path.
    }
  }

  function patternSvg(key) {
    if (key === "king") {
      return `
        <svg viewBox="0 0 240 240" role="img" aria-label="瑶王印演示重绘">
          <rect x="26" y="26" width="188" height="188" fill="none" stroke="currentColor" stroke-width="2"></rect>
          <rect x="42" y="42" width="156" height="156" fill="none" stroke="currentColor" stroke-width="6"></rect>
          <path d="M94 42V198M146 42V198M42 94H198M42 146H198" stroke="currentColor" stroke-width="2"></path>
          <rect x="58" y="58" width="20" height="20" fill="currentColor"></rect>
          <rect x="110" y="110" width="20" height="20" fill="currentColor"></rect>
          <rect x="162" y="162" width="20" height="20" fill="currentColor"></rect>
          <circle cx="120" cy="120" r="70" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 8"></circle>
        </svg>`;
    }
    if (key === "hand") {
      return `
        <svg viewBox="0 0 240 240" role="img" aria-label="五指纹演示重绘">
          <path d="M54 196V84C54 64 74 64 74 84V196" fill="none" stroke="currentColor" stroke-width="7"></path>
          <path d="M83 196V55C83 35 103 35 103 55V196" fill="none" stroke="currentColor" stroke-width="7"></path>
          <path d="M112 196V46C112 26 132 26 132 46V196" fill="none" stroke="currentColor" stroke-width="7"></path>
          <path d="M141 196V58C141 38 161 38 161 58V196" fill="none" stroke="currentColor" stroke-width="7"></path>
          <path d="M170 196V86C170 66 190 66 190 86V196" fill="none" stroke="currentColor" stroke-width="7"></path>
          <path d="M40 196H204" stroke="currentColor" stroke-width="3"></path>
          <path d="M64 196C88 214 152 214 176 196" fill="none" stroke="currentColor" stroke-width="2"></path>
        </svg>`;
    }
    return `
      <svg viewBox="0 0 240 240" role="img" aria-label="回形纹演示重绘">
        <defs>
          <pattern id="modalMeanderTile" width="60" height="60" patternUnits="userSpaceOnUse">
            <path d="M4 12H48V48H20V28H34" fill="none" stroke="currentColor" stroke-width="4"></path>
          </pattern>
        </defs>
        <rect x="26" y="26" width="188" height="188" fill="url(#modalMeanderTile)"></rect>
        <rect x="18" y="18" width="204" height="204" fill="none" stroke="currentColor" stroke-width="2"></rect>
      </svg>`;
  }

  function openPattern(key) {
    const data = patternDetails[key];
    if (!data) return;
    $("#modalPatternCode").textContent = data.code;
    $("#patternModalTitle").textContent = data.title;
    $("#modalPatternSub").textContent = data.sub;
    $("#modalPatternMeaning").textContent = data.meaning;
    $("#modalPatternRule").textContent = data.rule;
    $("#modalPatternCarrier").textContent = data.carrier;
    $("#modalPatternGrade").innerHTML = `<span class="grade ${data.gradeClass}">${data.grade}</span>`;
    $("#modalPatternVisual").innerHTML = patternSvg(key);
    const action = $("#modalPatternAction");
    action.textContent = data.action;
    action.dataset.action = data.actionType;
    action.dataset.pattern = key;
    openDialog(patternModal);
  }

  function saveScheme() {
    const carrier = carriers[currentCarrier];
    const motif = motifs[currentMotif];
    const dye = dyeRecipes[currentDye];
    const calc = computeCost(carrier, dye);
    const unitCm = ((motif.tile / currentDensity) * (40 / 560)).toFixed(1);
    lastScheme = {
      code: `BYK · ${carrier.code}`,
      name: `${motif.name}${carrier.name}`,
      spec: `${motif.grade.split(" ")[0]} / ${dye.short} / 单元 ${unitCm} cm / ${carrier.fabric}`,
      cost: "¥" + calc.cost.toFixed(0),
      price: "¥" + calc.retail,
      fee: "¥" + calc.fee.toFixed(1)
    };
    $("#schemeCode").textContent = lastScheme.code;
    $("#schemeName").textContent = lastScheme.name;
    $("#schemeSpec").textContent = lastScheme.spec;
    $("#schemeCost").textContent = lastScheme.cost;
    $("#schemePrice").textContent = lastScheme.price;
    $("#schemeFee").textContent = lastScheme.fee;
    openDialog(schemeModal);
  }

  function copyScheme() {
    if (!lastScheme) return;
    const text = [
      "【纹以载道 · 演示方案】",
      `方案编号：${lastScheme.code}`,
      `产品：${lastScheme.name}`,
      `规格：${lastScheme.spec}`,
      "文化署名：白裤瑶粘膏染 · 广西南丹里湖",
      `打样成本：${lastScheme.cost}`,
      `建议零售：${lastScheme.price}`,
      `其中文化使用费：${lastScheme.fee}`,
      "说明：该方案为学术作品交互原型，不构成真实订单。"
    ].join("\n");

    const done = () => showToast("方案说明已复制，可粘贴到答辩记录或聊天中。");
    const fallback = () => {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy");
        done();
      } catch (error) {
        showToast("复制失败，请手动截图保存方案卡。");
      }
      area.remove();
    };

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  // Header and navigation
  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  menuBtn.addEventListener("click", () => {
    const open = mainNav.classList.toggle("is-open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
  });

  $$(".main-nav a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("is-open");
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.setAttribute("aria-label", "打开菜单");
    });
  });

  // Studio controls
  $$(".carrier").forEach(button => button.addEventListener("click", () => selectCarrier(button)));
  $$(".dye").forEach(button => button.addEventListener("click", () => selectDye(button)));
  $$(".motif-btn").forEach(button => button.addEventListener("click", () => selectMotif(button)));

  densityInput.addEventListener("input", event => {
    currentDensity = Number(event.target.value);
    updatePreview();
  });

  $("#saveScheme").addEventListener("click", saveScheme);
  $("#copyScheme").addEventListener("click", copyScheme);
  $("#openRights").addEventListener("click", () => {
    $("#rights").scrollIntoView({ behavior: "smooth" });
  });

  // Pattern cards
  $$(".pattern-card").forEach(card => {
    const open = () => openPattern(card.dataset.pattern);
    card.addEventListener("click", open);
    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    });
  });

  $("#modalPatternAction").addEventListener("click", event => {
    const action = event.currentTarget;
    const type = action.dataset.action;
    const key = action.dataset.pattern;
    closeDialog(patternModal);
    if (type === "studio") {
      if (key === "meander") {
        currentMotif = "meander";
        $$(".motif-btn").forEach(item => {
          const active = item.dataset.motif === "meander";
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", String(active));
        });
        updatePreview();
      }
      $("#studio").scrollIntoView({ behavior: "smooth" });
    } else {
      $("#rights").scrollIntoView({ behavior: "smooth" });
    }
  });

  // Login
  function openLogin() {
    demoName.value = readStoredUser();
    demoCode.value = "";
    openDialog(loginModal);
    window.setTimeout(() => demoName.focus(), 80);
  }

  loginBtn.addEventListener("click", openLogin);
  loginBtnBottom.addEventListener("click", openLogin);

  loginForm.addEventListener("submit", event => {
    event.preventDefault();
    const name = demoName.value.trim() || "答辩演示";
    if (demoCode.value.trim().toUpperCase() !== "BYK2026") {
      showToast("演示口令不正确，请输入 BYK2026。");
      demoCode.focus();
      return;
    }
    setLoggedIn(name);
    storeUser(name);
    closeDialog(loginModal);
    showToast(`已进入演示工作台，欢迎 ${name}。`);
  });

  const storedUser = readStoredUser();
  if (storedUser) setLoggedIn(storedUser);

  // Dialog closing
  $$("[data-close]").forEach(button => {
    button.addEventListener("click", () => closeDialog(button.closest("dialog")));
  });

  $$("dialog").forEach(dialog => {
    dialog.addEventListener("click", event => {
      if (event.target === dialog) closeDialog(dialog);
    });
    dialog.addEventListener("close", () => {
      if (!$("dialog[open]")) document.body.classList.remove("modal-open");
    });
  });

  // Reveal on scroll
  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  updatePreview();
})();
