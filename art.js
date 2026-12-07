// Original SVG artwork. Any of these can be replaced by a picture in /assets.
const ART = (() => {
  let seed = 7;
  const rnd = (a = 0, b = 1) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a);
  const pick = (list) => list[Math.floor(rnd(0, list.length))];
  const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");

  const svg = (w, h, body, fit = "xMidYMid slice") =>
    `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="${fit}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
  const grad = (id, stops, x2 = 0, y2 = 1) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops
      .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  const ell = (x, y, rx, ry, fill, extra = "") =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
  const rect = (x, y, w, h, fill, r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
  const path = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;

  const PINKS = ["#e8798f", "#f4a6b4", "#fbd0d6", "#d9546f", "#fff3ee"];

  const flower = (x, y, r, c = pick(PINKS)) => {
    const turn = rnd(0, 72);
    const ring = (size, color, offset) => many(5, (i) => {
      const a = turn + offset + i * 72;
      return ell(x, y - size * 0.55, size * 0.46, size * 0.62, color, `transform="rotate(${a.toFixed(0)} ${x} ${y})"`);
    });
    return ring(r * 1.15, c, 0) + ring(r * 0.7, "#fff1ee", 36).replace(/<ellipse/g, '<ellipse opacity=".55"') +
      ell(x, y, r * 0.26, r * 0.26, "#d9a63c");
  };

  const bush = (x, y, rx, ry, flowers = 8, r = 5) => {
    const len = Math.max(7, Math.min(rx, ry) * 0.42);
    return many(34, () => {
      const lx = x + rnd(-rx, rx) * 1.1, ly = y + rnd(-ry, ry) * 1.1;
      return ell(lx.toFixed(1), ly.toFixed(1), len, len * 0.42, pick(["#6f8a62", "#8aa178", "#556f4d", "#a3b48e", "#7d9670"]),
        `transform="rotate(${rnd(0, 180).toFixed(0)} ${lx.toFixed(1)} ${ly.toFixed(1)})" opacity=".92"`);
    }) + many(Math.ceil(flowers * 0.75), () => flower(+(x + rnd(-rx, rx)).toFixed(1), +(y + rnd(-ry, ry)).toFixed(1), rnd(r * 0.7, r * 1.3)));
  };

  const lotus = (x, y, s) => {
    const petal = (a, c, len) => path(`M0 0C-${len * 0.35} -${len * 0.35} -${len * 0.22} -${len * 0.85} 0 -${len}C${len * 0.22} -${len * 0.85} ${len * 0.35} -${len * 0.35} 0 0Z`, c, `transform="rotate(${a})"`);
    return `<g transform="translate(${x} ${y}) scale(${s})">` +
      [-78, 78, -52, 52].map((a) => petal(a, "#d9546f", 30)).join("") +
      [-28, 28].map((a) => petal(a, "#e8798f", 34)).join("") +
      petal(0, "#f4a6b4", 36) + `</g>`;
  };

  // curvilinear temple spire
  const spire = (x, base, w, h, fill = "url(#stone)") => {
    const top = base - h;
    let s = path(`M${x - w / 2} ${base}C${x - w / 2} ${base - h * 0.55} ${x - w * 0.22} ${top + h * 0.12} ${x - w * 0.11} ${top}H${x + w * 0.11}C${x + w * 0.22} ${top + h * 0.12} ${x + w / 2} ${base - h * 0.55} ${x + w / 2} ${base}Z`, fill);
    s += path(`M${x - w * 0.16} ${base}C${x - w * 0.16} ${base - h * 0.5} ${x - w * 0.08} ${top + h * 0.2} ${x} ${top}C${x + w * 0.08} ${top + h * 0.2} ${x + w * 0.16} ${base - h * 0.5} ${x + w * 0.16} ${base}Z`, "#fff2c8", 'opacity=".28"');
    for (let i = 1; i < 9; i++) {
      const t = i / 9;
      const half = (w / 2) * (1 - Math.pow(t, 1.7) * 0.76);
      s += `<path d="M${x - half} ${base - h * t}q${half} ${w * 0.045} ${half * 2} 0" stroke="#9c6a24" stroke-width="${Math.max(1, w / 80)}" fill="none" opacity=".7"/>`;
    }
    return s + ell(x, top, w * 0.17, h * 0.035, "#c98f34") + ell(x, top - h * 0.055, w * 0.08, h * 0.03, "#e7b954") +
      path(`M${x - 2} ${top - h * 0.08}L${x} ${top - h * 0.16}L${x + 2} ${top - h * 0.08}Z`, "#a8741f");
  };

  const door = (x, y, w, h, fill = "#8a5a22") =>
    path(`M${x - w / 2} ${y}V${y - h * 0.6}Q${x - w / 2} ${y - h} ${x} ${y - h}Q${x + w / 2} ${y - h} ${x + w / 2} ${y - h * 0.6}V${y}Z`, fill);

  const temple = (flag = true) =>
    [[70, 80, 110], [530, 80, 110], [140, 110, 160], [460, 110, 160], [215, 120, 210], [385, 120, 210]]
      .map(([x, w, h]) => spire(x, 380, w, h)).join("") +
    spire(300, 370, 190, 300) +
    rect(30, 372, 540, 68, "url(#stone)") + rect(20, 366, 560, 12, "#e9bd63") +
    many(11, (i) => door(60 + i * 48, 440, 26, i === 5 ? 62 : 46)) +
    path("M240 380L300 320L360 380Z", "#e2ac4c") + door(300, 440, 46, 66, "#6e431a") +
    (flag ? `<path d="M300 22V74" stroke="#8a5a22" stroke-width="3"/>` +
      path("M301 22H368L350 40L368 58H301Z", "#e8641e") +
      `<text x="330" y="45" font-size="14" text-anchor="middle" fill="#fff2c8" font-family="'Tiro Devanagari Sanskrit',serif">श्री राम</text>` : "");

  const STONE = grad("stone", [[0, "#f6d58b"], [0.55, "#dfa648"], [1, "#b67a2c"]], 1, 0);

  const cloud = (x, y, s, o) =>
    `<g opacity="${o}" filter="url(#soft)">` + many(7, () => ell(x + rnd(-90, 90) * s, y + rnd(-18, 18) * s, rnd(40, 80) * s, rnd(18, 34) * s, "#fff")) + "</g>";
  const SOFT = `<filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>`;

  const tree = (x, y, s) =>
    rect(x - 3 * s, y - 34 * s, 6 * s, 34 * s, "#7b5433") +
    ell(x, y - 56 * s, 30 * s, 32 * s, "#4f7a45") + ell(x - 9 * s, y - 64 * s, 18 * s, 18 * s, "#6f9958");

  const dome = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    rect(-52, -10, 104, 10, "#d9a05b") + [-44, -18, 12, 38].map((px) => rect(px, -82, 7, 74, "#c9874a")).join("") +
    rect(-56, -94, 112, 14, "#e2ab68") +
    path("M-46 -94C-54 -140 -12 -142 0 -164C12 -142 54 -140 46 -94Z", "#c97a3c") +
    path("M0 -164V-184", "none", 'stroke="#a8741f" stroke-width="4"') + ell(0, -184, 5, 5, "#e7b954") + "</g>";

  const peacock = (x, y, flip) =>
    `<g transform="translate(${x} ${y}) scale(${flip} 1)">` +
    path("M0 0C-30 40 -50 150 -96 230C-40 215 0 130 18 20Z", "#1f6b4f") +
    many(26, (i) => {
      const t = i / 26;
      const px = -t * 70 + rnd(-12, 12), py = 30 + t * 175;
      return ell(px, py, 7, 9, "#d6a93a") + ell(px, py, 4, 5, "#1c4f86");
    }) +
    ell(8, 0, 26, 17, "#1763a6") +
    path("M20 -6C42 -20 26 -44 40 -58", "none", 'stroke="#1763a6" stroke-width="11" stroke-linecap="round"') +
    ell(42, -60, 9, 8, "#1763a6") + path("M49 -62L62 -57L49 -55Z", "#d6a93a") +
    [-8, 0, 8].map((d) => path(`M40 -66L${40 + d} -84`, "none", 'stroke="#1763a6" stroke-width="1.5"') + ell(40 + d, -85, 3, 3, "#2a8ac4")).join("") +
    path("M6 14V36M18 14V36", "none", 'stroke="#8a6a3a" stroke-width="3"') + "</g>";

  // couple seen from behind (walking) or from the front (portrait)
  const couple = (front) => {
    const face = (x, y) => front
      ? ell(x, y, 15, 17, "#d99a73") +
        path(`M${x - 7} ${y - 2}q3 -3 6 0M${x + 1} ${y - 2}q3 -3 6 0M${x - 6} ${y + 7}q6 6 12 0`, "none", 'stroke="#5a2a20" stroke-width="1.4"')
      : ell(x, y, 14, 17, "#2c1a14");
    return path("M68 92C50 130 56 190 20 288C60 302 108 300 132 286C108 220 112 150 96 94Z", "#c4242f") +
      path("M20 288C60 302 108 300 132 286L128 272C94 286 58 286 26 274Z", "#e7b954") +
      path(front ? "M52 78C40 130 46 160 34 200C58 190 60 130 66 92Z" : "M66 66C40 110 44 170 30 210C70 200 98 140 96 66Z", "#e2494f", 'opacity=".92"') +
      face(80, 68) + (front ? path("M64 64C66 40 96 40 96 64C88 52 72 52 64 64Z", "#2c1a14") + ell(80, 52, 4, 4, "#e7b954") : ell(80, 54, 17, 15, "#e2494f")) +
      path("M118 82C134 74 154 76 164 90L174 188H156L154 292H140L136 210L130 292H116L112 150Z", "#f6ecdc") +
      path("M118 100C108 130 102 150 96 166", "none", 'stroke="#f6ecdc" stroke-width="12" stroke-linecap="round"') +
      face(138, 58) + path("M121 50C118 22 158 20 156 50C144 40 132 40 121 50Z", "#fdf4e4") +
      ell(138, 32, 4, 5, "#c4242f") +
      (front ? path("M68 94Q80 150 92 96M126 86Q138 160 154 88", "none", 'stroke="#e8798f" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 8"') : "");
  };

  const mandala = (R) => {
    const ring = (n, r, w, h) => many(n, (i) => ell(0, -r, w, h, "none", `transform="rotate(${(i * 360) / n})"`));
    return `<g fill="none" stroke="#d3ac55" stroke-width="${R / 130}">` +
      [0.2, 0.42, 0.66, 0.9, 1].map((k) => `<circle r="${R * k}"/>`).join("") +
      ring(12, R * 0.31, R * 0.055, R * 0.11) + ring(24, R * 0.54, R * 0.055, R * 0.12) +
      ring(36, R * 0.78, R * 0.055, R * 0.12) + ring(72, R * 0.95, R * 0.025, R * 0.025) + "</g>";
  };

  const hanging = (x, len, i) =>
    `<g class="bell" style="animation-delay:-${i * 0.7}s">` +
    path(`M${x} 0V${len}`, "none", 'stroke="#b98a35" stroke-width="2"') +
    many(Math.floor(len / 26), (j) => ell(x, 20 + j * 26, 4, 4, j % 2 ? "#e8641e" : "#f2b134")) +
    path(`M${x - 11} ${len + 22}C${x - 9} ${len + 2} ${x - 7} ${len} ${x} ${len}C${x + 7} ${len} ${x + 9} ${len + 2} ${x + 11} ${len + 22}Z`, "#cf9a3a") +
    rect(x - 13, len + 21, 26, 4, "#a8741f", 2) + ell(x, len + 29, 3.5, 3.5, "#a8741f") + "</g>";

  return {
    sky: () => svg(1200, 800, "<defs>" + grad("sk", [[0, "#dfe3ee"], [0.45, "#fbf1e4"], [0.8, "#f6dcb8"], [1, "#e9c193"]]) + SOFT + "</defs>" +
      rect(0, 0, 1200, 800, "url(#sk)") +
      path("M0 640L170 500L300 610L420 540L520 660L0 700Z", "#c7a8a0", 'opacity=".45"') +
      path("M1200 620L1030 490L900 610L790 550L680 660L1200 700Z", "#c7a8a0", 'opacity=".45"') +
      cloud(200, 300, 1.4, .8) + cloud(1000, 220, 1.2, .7) + cloud(420, 640, 1.6, .85) + cloud(850, 660, 1.5, .85) +
      bush(60, 790, 130, 70, 14, 8) + bush(1140, 790, 130, 70, 14, 8)),

    toran: () => svg(280, 400,
      hanging(62, 190, 1) + hanging(112, 118, 2) + hanging(28, 255, 3) + hanging(166, 60, 4) +
      bush(10, 20, 80, 45, 12, 9) + bush(90, 12, 90, 22, 10, 8) + bush(190, 6, 60, 14, 6, 6) +
      many(7, (i) => bush(8, 70 + i * 28, 14, 20, 2, 6)), "xMinYMin meet"),

    temple: () => svg(600, 440, `<defs>${STONE}</defs>` + temple(), "xMidYMax meet"),

    aisle: () => svg(1200, 800, "<defs>" + STONE + grad("sk2", [[0, "#fbe3bd"], [1, "#f7ecd9"]]) +
      grad("gr", [[0, "#d9a866"], [1, "#b97f45"]]) + "</defs>" +
      rect(0, 0, 1200, 800, "url(#sk2)") +
      `<g transform="translate(390 20) scale(.7)">${temple(false)}</g>` +
      rect(0, 320, 1200, 480, "url(#gr)") +
      many(6, (i) => rect(500 - i * 14, 326 + i * 13, 200 + i * 28, 9, i % 2 ? "#e8bd72" : "#f6d99c")) +
      path("M540 400H660L850 800H350Z", "#fdf9f2") +
      path("M540 400L350 800M660 400L850 800", "none", 'stroke="#e7b954" stroke-width="5"') +
      many(7, (i) => tree(430 - i * 62, 380 + i * 8, .8 + i * .06) + tree(770 + i * 62, 380 + i * 8, .8 + i * .06)) +
      many(4, (i) => {
        const s = 0.55 + i * 0.3, y = 440 + i * 95, dx = 90 + i * 55;
        return [-1, 1].map((side) => {
          const x = 600 + side * dx;
          return path(`M${x - 22 * s} ${y}H${x + 22 * s}L${x + 13 * s} ${y + 40 * s}H${x - 13 * s}Z`, "#c98f34") +
            bush(x, y - 20 * s, 34 * s, 24 * s, 9, 7 * s);
        }).join("");
      }) +
      [418, 782].map((x) => rect(x - 28, 640, 56, 160, "url(#stone)", 6) + door(x, 780, 30, 110, "#b67a2c") +
        path(`M${x - 34} 644Q${x} 580 ${x + 34} 644Z`, "#e7b954") + ell(x, 602, 7, 9, "#a8741f")).join("") +
      bush(190, 740, 170, 60, 26, 10) + bush(1010, 740, 170, 60, 26, 10)),

    walkers: () => svg(200, 300, couple(false), "xMidYMax meet"),

    couple: () => svg(300, 400, "<defs>" + grad("nt", [[0, "#5d1a28"], [1, "#2a0b13"]]) + "</defs>" +
      rect(0, 0, 300, 400, "url(#nt)") + `<g transform="translate(150 175)" opacity=".5">${mandala(130)}</g>` +
      ell(150, 175, 62, 62, "#3a101a", 'stroke="#d9b45f" stroke-width="1.5"') +
      `<text x="150" y="192" text-anchor="middle" font-family="'Cormorant Garamond',serif" font-size="46" fill="#f0d691">${CONFIG.groom[0]} &amp; ${CONFIG.bride[0]}</text>` +
      `<text x="150" y="335" text-anchor="middle" font-family="'Pinyon Script',cursive" font-size="34" fill="#e8c987">forever begins</text>`),

    mandala: () => svg(240, 240, `<g transform="translate(120 120)">${mandala(116)}</g>`, "xMidYMid meet"),

    divider: () => svg(260, 24,
      `<g fill="none" stroke="#c9a04a" stroke-width="1.2"><path d="M4 12H98M162 12H256"/><path d="M98 12C108 0 120 4 122 12C120 20 108 24 98 12ZM162 12C152 0 140 4 138 12C140 20 152 24 162 12Z"/></g>` +
      path("M130 3L137 12L130 21L123 12Z", "#c9a04a"), "xMidYMid meet"),

    corner: () => svg(60, 60,
      `<g fill="none" stroke="#c9a04a" stroke-width="1.4"><path d="M3 58V3H58"/><path d="M9 40V9H40"/><path d="M9 26C26 26 26 26 26 9"/><path d="M14 20C14 14 20 14 20 14"/></g>` +
      ell(3, 58, 2.5, 2.5, "#c9a04a") + ell(58, 3, 2.5, 2.5, "#c9a04a") + ell(15, 15, 2.5, 2.5, "#c9a04a"), "xMinYMin meet"),

    domes: () => svg(1200, 300, bush(60, 280, 150, 80, 6, 6) + bush(1140, 280, 150, 80, 6, 6) +
      tree(450, 300, 1.8) + tree(750, 300, 1.8) + dome(515, 300, 1.15) + dome(685, 300, 1.15) +
      tree(180, 300, 2.2) + tree(1020, 300, 2.2) + many(9, (i) => bush(i * 150, 305, 90, 35, 4, 6)), "xMidYMax slice"),

    peacocks: () => svg(1200, 800, "<defs>" + grad("gd", [[0, "#b9cfae"], [1, "#31513a"]]) + "</defs>" +
      rect(0, 0, 1200, 800, "url(#gd)") +
      many(26, () => bush(rnd(0, 1200), rnd(60, 260), 90, 60, 3, 6)) +
      dome(450, 440, 1.5) + dome(750, 440, 1.5) +
      path("M420 450Q600 330 780 450V480Q600 380 420 480Z", "#e8b878") +
      many(13, (i) => { const t = i / 12; const x = 435 + t * 330; const y = 448 - Math.sin(t * Math.PI) * 60; return rect(x - 3, y - 34, 6, 38, "#f4d9ab", 3); }) +
      path("M432 414Q600 290 768 414", "none", 'stroke="#f4d9ab" stroke-width="8"') +
      peacock(540, 330, 1) + peacock(660, 330, -1) +
      many(40, () => bush(rnd(0, 1200), rnd(580, 800), 75, 50, 5, 8))),

    arch: () => svg(400, 600,
      path("M8 600V180Q8 150 40 142Q36 104 82 100Q86 62 132 66Q148 40 174 42Q188 30 200 8Q212 30 226 42Q252 40 268 66Q314 62 318 100Q364 104 360 142Q392 150 392 180V600Z",
        "#fffdf8", 'stroke="#c9a04a" stroke-width="6" vector-effect="non-scaling-stroke"') +
      path("M20 600V186Q22 162 52 154Q50 116 92 112Q98 76 138 78Q156 54 180 54Q192 46 200 30Q208 46 220 54Q244 54 262 78Q302 76 308 112Q350 116 348 154Q378 162 380 186V600",
        "none", 'stroke="#e5cb8d" stroke-width="1.5" vector-effect="non-scaling-stroke"'), "none"),

    card: () => svg(200, 300,
      path("M60 6Q100 -2 140 6Q142 34 172 36Q170 62 194 68V232Q170 238 172 264Q142 266 140 294Q100 302 60 294Q58 266 28 264Q30 238 6 232V68Q30 62 28 36Q58 34 60 6Z",
        "#fffdf8", 'stroke="#c9a04a" stroke-width="3" vector-effect="non-scaling-stroke"') +
      path("M64 16Q100 10 136 16Q140 42 164 45Q164 66 184 76V224Q164 234 164 255Q140 258 136 284Q100 290 64 284Q60 258 36 255Q36 234 16 224V76Q36 66 36 45Q60 42 64 16Z",
        "none", 'stroke="#dcbf7c" stroke-width="1" vector-effect="non-scaling-stroke"'), "none"),

    ganesh: () => svg(100, 110,
      `<g fill="none" stroke="#b23a2a" stroke-width="4" stroke-linecap="round">
        <path d="M32 30Q50 14 68 30"/><path d="M40 20L50 6L60 20"/>
        <path d="M32 34C6 22 2 66 30 68"/><path d="M68 34C94 22 98 66 70 68"/>
        <path d="M38 40Q36 62 48 70C62 80 64 100 46 100C34 100 32 86 44 86"/>
        <path d="M62 40Q64 54 58 62"/><path d="M62 66Q70 70 74 64"/></g>` +
      ell(50, 36, 3, 8, "#e8641e") + ell(42, 46, 2.5, 2.5, "#b23a2a") + ell(58, 46, 2.5, 2.5, "#b23a2a"), "xMidYMid meet"),

    lotus: () => svg(70, 46, lotus(35, 40, 1), "xMidYMid meet"),

    mandap: () => svg(1200, 620, "<defs>" + STONE + grad("fl", [[0, "#f3dfc0"], [1, "#fdf8f3"]]) + "</defs>" +
      rect(0, 0, 1200, 620, "#f6e2bd") + rect(0, 380, 1200, 240, "url(#fl)") +
      path("M430 400V150Q430 50 600 20Q770 50 770 150V400Z", "#fdf1dc", 'stroke="#dfa648" stroke-width="14"') +
      path("M440 80Q520 90 540 60Q530 200 455 250Q500 320 470 400H436Z", "#a82434") +
      path("M760 80Q680 90 660 60Q670 200 745 250Q700 320 730 400H764Z", "#a82434") +
      path("M440 74Q600 150 760 74V50Q600 6 440 50Z", "#c02f3f") +
      rect(500, 270, 200, 90, "#e7b954", 40) + rect(494, 330, 212, 46, "#f6d58b", 14) +
      rect(530, 296, 54, 44, "#a82434", 10) + rect(616, 296, 54, 44, "#a82434", 10) +
      [510, 690].map((x) => rect(x - 6, 372, 12, 30, "#b67a2c")).join("") +
      [412, 788].map((x) => rect(x - 14, 60, 28, 350, "url(#stone)", 8) + bush(x, 90, 34, 60, 12, 9) + bush(x, 390, 52, 36, 14, 9)).join("") +
      many(24, () => ell(rnd(300, 900), rnd(420, 470), 5, 3, pick(PINKS)))),

    vine: () => svg(200, 900,
      path("M10 0C60 200 0 420 50 640S20 840 30 900", "none", 'stroke="#5c7d46" stroke-width="7"') +
      many(22, (i) => bush(rnd(0, 55) + (i % 4 === 0 ? 45 : 0), i * 42, 34, 28, 4, 7)), "xMinYMin meet"),

    lake: () => svg(1200, 680, "<defs>" + STONE + grad("sk3", [[0, "#e7dff0"], [1, "#fbe7d8"]]) +
      grad("wt", [[0, "#cfd9d3"], [1, "#6f8f86"]]) + "</defs>" +
      rect(0, 0, 1200, 680, "url(#sk3)") +
      `<g transform="translate(390 280) scale(.38)" opacity=".5">${temple(false)}</g>` +
      many(16, (i) => tree(i * 82, 455 + rnd(-8, 8), rnd(.8, 1.2))) +
      rect(0, 450, 1200, 230, "url(#wt)") +
      many(30, () => rect(rnd(0, 1150), rnd(470, 660), rnd(30, 90), 2, "#ffffff66")) +
      dome(450, 470, 1.35) +
      // elephant, facing left, trunk raised with a lotus
      `<g>` +
      [640, 682, 746, 784].map((x, i) => rect(x, 430, 34, 112, i % 2 ? "#8f8b93" : "#a5a1a8", 12)).join("") +
      ell(730, 404, 112, 80, "#a5a1a8") +
      path("M836 390Q866 420 850 482", "none", 'stroke="#8f8b93" stroke-width="7" stroke-linecap="round"') +
      path("M672 340Q760 300 826 370L812 468Q744 490 678 458Z", "#b8323f", 'stroke="#e7b954" stroke-width="9"') +
      many(9, (i) => ell(690 + i * 15, 478 - Math.abs(i - 4) * 2, 4, 7, "#e7b954")) +
      ell(630, 360, 60, 58, "#aeaab1") +
      path("M590 372C530 390 520 320 548 278C558 262 556 250 546 244", "none", 'stroke="#aeaab1" stroke-width="30" stroke-linecap="round"') +
      ell(666, 368, 34, 52, "#96919b") + ell(666, 368, 22, 38, "#c4a4aa") +
      ell(608, 344, 5, 4, "#2c1a14") +
      path("M596 392Q570 418 546 400", "none", 'stroke="#fff8e8" stroke-width="9" stroke-linecap="round"') +
      path("M640 410Q682 470 722 400", "none", 'stroke="#e8798f" stroke-width="13" stroke-linecap="round" stroke-dasharray="2 13"') +
      lotus(544, 240, 1.3) + "</g>" +
      ell(724, 542, 130, 12, "#ffffff55") +
      many(18, () => { const x = rnd(280, 920), y = rnd(550, 665); return ell(x, y + 8, 38, 9, "#4f7a45") + lotus(x, y + 6, rnd(.6, 1.3)); }) +
      bush(300, 470, 100, 40, 10, 7) + bush(920, 470, 100, 40, 10, 7)),
  };
})();
