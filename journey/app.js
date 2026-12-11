(function () {
  const D = window.JOURNEY_DATA;
  const SVG = window.JOURNEY_SVG;
  const INK = "#1a1a1a";
  const MID = "#666";

  const W = 1219;
  const H = 1219;
  const RAIL_X = 40;
  const RAIL_W = 150;
  const TOKX = RAIL_X + RAIL_W / 2;
  const COL0 = 216;
  const COLW = (1179 - COL0) / 5;
  const XS = Array.from({ length: 5 }, (_, i) => COL0 + COLW / 2 + i * COLW);
  const TLX = Array.from({ length: 8 }, (_, i) => 250 + i * 125.7);

  const ZONE = {
    c: { top: 438, bottom: 568 },
    a: { top: 790, bottom: 920 },
  };
  const ACT_Y = { c: 404, a: 756 };
  const NAME_Y = { c: 490, a: 822 };
  const CARD_Y = { c: 586, a: 946 };
  const CARD_W = 172;
  const CARD_H = 120;
  const ART_Y = 228;
  const NEU_Y = 246;
  const TR = 26;

  const F = {
    c: D.complainant.frustration,
    a: D.accused.frustration,
  };
  const V0 = {
    c: D.frustrationLine.complainantStart,
    a: D.frustrationLine.accusedStart,
  };
  const VEND = D.frustrationLine.endLevel;
  const END_X = XS[4] + 86;

  function ramp(v) {
    const stops = [
      [0, "#1e6bb8"],
      [0.25, "#2a9d8f"],
      [0.5, "#e9c46a"],
      [0.75, "#f4a261"],
      [1, "#d62828"],
    ];
    const t = Math.max(0, Math.min(1, v));
    let i = 0;
    while (i < stops.length - 1 && t > stops[i + 1][0]) i++;
    const [t0, c0] = stops[i];
    const [t1, c1] = stops[Math.min(i + 1, stops.length - 1)];
    const u = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
    return lerpColor(c0, c1, u);
  }

  function lerpColor(a, b, t) {
    const pa = hex(a);
    const pb = hex(b);
  return `#${[0, 1, 2]
      .map((i) =>
        Math.round(pa[i] + (pb[i] - pa[i]) * t)
          .toString(16)
          .padStart(2, "0")
      )
      .join("")}`;
  }

  function hex(h) {
    const s = h.replace("#", "");
    return [
      parseInt(s.slice(0, 2), 16),
      parseInt(s.slice(2, 4), 16),
      parseInt(s.slice(4, 6), 16),
    ];
  }

  function yv(key, v) {
    const z = ZONE[key];
    return z.bottom - v * (z.bottom - z.top);
  }

  function vertices(key) {
    const pts = [[TOKX, yv(key, V0[key])]];
    for (let i = 0; i < 5; i++) pts.push([XS[i], yv(key, F[key][i])]);
    pts.push([END_X, yv(key, VEND)]);
    return pts;
  }

  function values(key) {
    return [V0[key], ...F[key], VEND];
  }

  function pathD(pts) {
    return "M" + pts.map((p) => p.join(" ")).join(" L");
  }

  function textEl(
    x,
    y,
    str,
    size = 8,
    weight = 500,
    anchor = "middle",
    fill = INK,
    extra = ""
  ) {
    const fam =
      size >= 11 ? 'font-family="Inter,sans-serif" font-weight="700"' : "";
    return `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-size="${size}" font-family="Bricolage Grotesque,system-ui,sans-serif" font-weight="${weight}" ${fam} ${extra}>${esc(
      str
    )}</text>`;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function tag(x, y, w, h, icon, label, size = 7.4) {
    const isz = h - 9;
    return `<g class="tag">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#fff" stroke="${INK}" stroke-width=".8"/>
      ${SVG.iconG(icon, x + 8, y + (h - isz) / 2, isz, INK)}
      ${textEl(x + 8 + isz + 7, y + h / 2 + size * 0.34, label, size, 500, "start")}
    </g>`;
  }

  function sticky(x, y, w, h, lines, size, rot) {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const lh = size * 1.22;
    const y0 = y + (h - lines.length * lh) / 2 + size * 0.86;
    let inner = "";
    lines.forEach((t, j) => {
      inner += textEl(cx, y0 + j * lh, t, size, 600, "middle");
    });
    return `<g class="sticky" transform="rotate(${rot} ${cx} ${cy})">
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#f1f1f1" stroke="${INK}" stroke-width=".4"/>
      ${inner}
    </g>`;
  }

  function quoteCard(k, i, person) {
    const x = XS[i] - CARD_W / 2;
    const y = CARD_Y[k];
    const q = person.quotes[i];
    const dash = q.kind === "first-step" ? ' stroke-dasharray="4 2.4"' : "";
    const icon = q.kind === "first-step" ? "chat" : "thought";
    const body = q.text;
    return `<g class="quote-card" data-person="${k}" data-stage="${i}">
      <rect x="${x}" y="${y}" width="${CARD_W}" height="${CARD_H}" rx="4" fill="#fff" stroke="${INK}" stroke-width=".9"${dash}/>
      ${SVG.iconG(icon, x + 14, y + 13, 32, INK)}
      ${textEl(x + 15, y + 68, body, 8.2, 400, "start", MID, 'font-style="italic"')}
      <line x1="${x + 15}" y1="${y + 88}" x2="${x + CARD_W - 15}" y2="${y + 88}" stroke="#c4c4c4" stroke-width=".7"/>
      <line x1="${x + 15}" y1="${y + 104}" x2="${x + CARD_W - 15}" y2="${y + 104}" stroke="#c4c4c4" stroke-width=".7"/>
    </g>`;
  }

  function buildDefs() {
    let o = "<defs>";
    o +=
      '<filter id="sh" x="-10%" y="-10%" width="125%" height="130%"><feDropShadow dx=".6" dy="1.1" stdDeviation=".7" flood-color="#000" flood-opacity=".32"/></filter>';
    o +=
      '<linearGradient id="legramp" x1="0" y1="0" x2="1" y2="0">';
    for (let t = 0; t <= 10; t++) {
      o += `<stop offset="${t / 10}" stop-color="${ramp(t / 10)}"/>`;
    }
    o += "</linearGradient>";

    for (const k of ["c", "a"]) {
      const P = vertices(k);
      const vs = values(k);
      for (let i = 0; i < P.length - 1; i++) {
        const [x1, y1] = P[i];
        const [x2, y2] = P[i + 1];
        o += `<linearGradient id="g${k}${i}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">`;
        for (const t of [0, 0.25, 0.5, 0.75, 1]) {
          const v = vs[i] + (vs[i + 1] - vs[i]) * t;
          o += `<stop offset="${t}" stop-color="${ramp(v)}"/>`;
        }
        o += "</linearGradient>";
      }
      o += `<mask id="mask-${k}"><path d="${pathD(
        P
      )}" fill="none" stroke="#fff" stroke-width="8.4" stroke-linejoin="miter"/></mask>`;
    }
    o += "</defs>";
    return o;
  }

  function frustrationLayer(k, segCount) {
    const P = vertices(k);
    const maxSeg = Math.min(segCount, P.length - 1);
    if (maxSeg <= 0) return "";
    let o = `<g class="fr-line fr-${k}" mask="url(#mask-${k})">`;
    for (let i = 0; i < maxSeg; i++) {
      o += `<line x1="${P[i][0]}" y1="${P[i][1]}" x2="${P[i + 1][0]}" y2="${
        P[i + 1][1]
      }" stroke="url(#g${k}${i})" stroke-width="16" stroke-linecap="round"/>`;
    }
    o += "</g>";
    return o;
  }

  function slotPath(k) {
    return `<path class="fr-slot" d="${pathD(
      vertices(k)
    )}" fill="none" stroke="${INK}" stroke-width="11.4" stroke-linejoin="miter"/>`;
  }

  function artefactLayer() {
    const tilts = [
      [0, -2.5, 10, 3],
      [8, 2, 0, -3],
      [0, -1.5, 12, 2.5],
      [6, 2.5, -2, -2],
      [2, -2, 10, 3],
    ];
    let o = '<g class="layer-artefacts">';
    for (let i = 0; i < 5; i++) {
      const [d1, r1, d2, r2] = tilts[i];
      const [mainFn, secFn] = SVG.artefactPair(i);
      const mx = XS[i] - 34.5;
      const sx = XS[i] + 55.5;
      o += `<g class="artefact" data-stage="${i}" data-art="main" transform="translate(${
        mx + 42
      } ${ART_Y + 38 + d1}) rotate(${r1}) translate(-42 -31)">${mainFn()}</g>`;
      o += `<g class="artefact" data-stage="${i}" data-art="secondary" transform="translate(${
        sx + 28
      } ${ART_Y + 32 + d2}) rotate(${r2}) translate(-28 -29)">${secFn()}</g>`;
      const caps = D.artefacts[i];
      o += textEl(XS[i] - 34.5, 340, caps.main, 6.8, 500);
      o += textEl(XS[i] + 55.5, 340, caps.secondary, 6.8, 500);
    }
    o += "</g>";
    return o;
  }

  function timelineLayer(highlightZoom) {
    const a = TLX[0] - 14;
    const b = TLX[4] + 14;
    let o = '<g class="layer-timeline">';
    o += `<path d="M${a} 66 V60 H${b} V66" fill="none" stroke="${INK}" stroke-width=".9"/>`;
    o += textEl((a + b) / 2, 52, "The part we zoom into", 8.4, 600);
    o += `<line x1="${TLX[0]}" y1="84" x2="${TLX[7]}" y2="84" stroke="${INK}" stroke-width="1"/>`;
    D.timeline.forEach((label, i) => {
      const x = TLX[i];
      const filled = i < 5 ? INK : "#fff";
      o += `<circle class="tl-node" data-tl="${i}" cx="${x}" cy="84" r="4" fill="${filled}" stroke="${INK}" stroke-width="1"/>`;
      const dim = highlightZoom && i >= 5 ? ' class="dim"' : "";
      o += `<g${dim}>${textEl(x, 108, label, 8, 500)}</g>`;
    });
    const xm = (TLX[1] + TLX[2]) / 2;
    o += `<g class="first-step-marker">
      <path d="M${xm} 116 L${xm + 4.5} 124 H${xm - 4.5} Z" fill="${INK}"/>
      ${textEl(xm, 141, D.firstStep.label, 8, 700)}
    </g>`;
    o += sticky(968, 121, 118, 26, ["Hearing dates keep moving"], 8.6, 1.5);
    o += "</g>";
    return o;
  }

  function stageHeaders() {
    let o = '<g class="layer-headers">';
    D.zoomStages.forEach((t, i) => {
      o += `<g class="stage-col" data-stage="${i}">
        <rect class="stage-hit" x="${COL0 + i * COLW - 8}" y="170" width="${
        COLW - 8
      }" height="${H - 200}" fill="transparent"/>
        ${textEl(XS[i], 192, t, 12, 700)}
      </g>`;
    });
    o += `<line x1="${COL0}" y1="206" x2="1179" y2="206" stroke="${INK}" stroke-width=".8"/>`;
    o += textEl(RAIL_X, 236, "In the middle", 9, 700, "start");
    o += textEl(RAIL_X, NAME_Y.c, D.complainant.title, 13, 700, "start");
    o += textEl(RAIL_X, NAME_Y.a, D.accused.title, 13, 700, "start");
    for (const yy of [376, 728, 1090]) {
      o += `<line x1="${RAIL_X}" y1="${yy}" x2="1179" y2="${yy}" stroke="#bdbdbd" stroke-width=".6"/>`;
    }
    o += "</g>";
    return o;
  }

  function alliesLayer() {
    let o = '<g class="layer-allies">';
    const groups = [
      ["c", D.complainant.allies, CARD_Y.c],
      ["a", D.accused.allies, CARD_Y.a],
    ];
    groups.forEach(([k, allies, baseY]) => {
      allies.forEach((al, j) => {
        o += tag(RAIL_X, baseY + j * 38, RAIL_W, 30, al.icon, al.label);
      });
    });
    D.neutral.forEach((n, j) => {
      o += tag(RAIL_X, NEU_Y + j * 25, RAIL_W, 20, n.icon, n.label, 6.8);
    });
    o += "</g>";
    return o;
  }

  function actionsLayer() {
    let o = '<g class="layer-actions">';
    for (const k of ["c", "a"]) {
      const acts = k === "c" ? D.complainant.actions : D.accused.actions;
      acts.forEach((t, i) => {
        o += `<g class="action" data-stage="${i}" data-person="${k}">${textEl(
          XS[i],
          ACT_Y[k],
          t,
          7.8,
          500
        )}</g>`;
      });
    }
    o += "</g>";
    return o;
  }

  function cardsLayer() {
    let o = '<g class="layer-cards">';
    for (let i = 0; i < 5; i++) {
      o += quoteCard("c", i, D.complainant);
      o += quoteCard("a", i, D.accused);
    }
    o += "</g>";
    return o;
  }

  function stickiesLayer() {
    let o = '<g class="layer-stickies">';
    o += sticky(
      XS[2] - 27,
      466,
      54,
      36,
      ["Nobody uses", "these 15 days"],
      8.2,
      -2
    );
    o += sticky(
      XS[4] - 33,
      500,
      66,
      42,
      ["The summons often", "doesn't reach because", "the address is old"],
      7.4,
      2
    );
    o += sticky(
      XS[1] - 28,
      850,
      56,
      40,
      ["This is where a", "conversation", "could start"],
      7.8,
      -1.8
    );
    o += "</g>";
    return o;
  }

  function tokens(posC, posA) {
    const pc = posC || [TOKX, yv("c", V0.c)];
    const pa = posA || [TOKX, yv("a", V0.a)];
    function token(img, x, y) {
      const clip = `clip-${Math.random().toString(36).slice(2)}`;
      return `<g class="persona-token" transform="translate(${x} ${y})">
        <circle r="${TR + 2}" fill="#fff" stroke="${INK}" stroke-width=".9"/>
        <clipPath id="${clip}"><circle r="${TR - 1}"/></clipPath>
        <image href="${img}" x="${-TR}" y="${-TR}" width="${TR * 2}" height="${
        TR * 2
      }" clip-path="url(#${clip})" preserveAspectRatio="xMidYMid slice"/>
      </g>`;
    }
    return (
      token(D.complainant.image, pc[0], pc[1]) +
      token(D.accused.image, pa[0], pa[1])
    );
  }

  function legend() {
    const LY = 1112;
    const r1 = 1138;
    const r2 = 1164;
    const SL = [RAIL_X, ...XS.map((x) => x - CARD_W / 2)];
    let o = `<g class="layer-legend">${textEl(RAIL_X, LY, "Legend", 9, 700, "start")}`;
    let x = SL[0];
    o += `<rect x="${x}" y="${
      r1 - 7
    }" width="140" height="8" fill="url(#legramp)" stroke="${INK}" stroke-width=".6"/>`;
    o += textEl(x, r2, "Calm", 6.8, 500, "start");
    o += textEl(x + 140, r2, "Very frustrated", 6.8, 500, "end");
    x = SL[1];
    o += textEl(
      x,
      r1,
      "Higher on the line means more frustrated",
      6.8,
      500,
      "start"
    );
    o += textEl(x, r2, "Illustrative, not measured", 6.8, 400, "start", MID);
    x = SL[2];
    o += SVG.iconG("thought", x, r1 - 12, 16, INK);
    o += textEl(x + 23, r1, "What they're thinking", 6.8, 500, "start");
    o += SVG.iconG("chat", x, r2 - 12, 16, INK);
    o += textEl(x + 23, r2, "With First Step", 6.8, 500, "start");
    x = SL[3];
    o += `<circle cx="${x + 8}" cy="${
      r1 - 4
    }" r="7.5" fill="#fff" stroke="${INK}" stroke-width=".9"/>`;
    o += SVG.iconG("person", x + 2, r1 - 10, 12, INK);
    o += textEl(x + 23, r1, "Persona token, slides on its line", 6.8, 500, "start");
    o += `<rect x="${x}" y="${
      r2 - 9
    }" width="16" height="10" rx="3" fill="#fff" stroke="${INK}" stroke-width=".8"/>`;
    o += textEl(x + 23, r2, "People on that side", 6.8, 500, "start");
    x = SL[4];
    o += SVG.iconG("doc", x, r1 - 12, 16, INK);
    o += textEl(x + 23, r1, "Cutout: a document", 6.8, 500, "start");
    o += `<rect x="${x + 1}" y="${
      r2 - 10
    }" width="14" height="11" fill="#f1f1f1" stroke="${INK}" stroke-width=".7"/>`;
    o += textEl(x + 23, r2, "Sticky: our notes", 6.8, 500, "start");
    x = SL[5] || SL[4] + 180;
    o += `<circle cx="${x + 8}" cy="${
      r1 - 3.5
    }" r="3.4" fill="${INK}" stroke="${INK}" stroke-width=".9"/>`;
    o += textEl(x + 23, r1, "Shown on this board", 6.8, 500, "start");
    o += `<circle cx="${x + 8}" cy="${
      r2 - 3.5
    }" r="3.4" fill="#fff" stroke="${INK}" stroke-width=".9"/>`;
    o += textEl(x + 23, r2, "Later stage, not shown", 6.8, 500, "start");
    o += "</g>";
    return o;
  }

  function boardOutline() {
    const r = 14;
    return `<path d="M${r} 0 H${W - r} Q${W} 0 ${W} ${r} V${H - r} Q${W} ${H} ${
      W - r
    } ${H} H${r} Q0 ${H} 0 ${H - r} V${r} Q0 0 ${r} 0 Z" fill="#fff" stroke="${INK}" stroke-width="1"/>`;
  }

  function buildBoard() {
    return `<svg class="board" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
      ${buildDefs()}
      ${boardOutline()}
      <g id="board-content"></g>
    </svg>`;
  }

  const viewport = document.getElementById("viewport");
  const worldWrap = document.getElementById("world-wrap");
  const boardHost = document.getElementById("board-host");
  boardHost.innerHTML = buildBoard();
  const boardContent = boardHost.querySelector("#board-content");

  let stepIndex = 0;
  let freeExplore = false;
  let cam = { x: 0, y: 0, scale: 1 };
  let drag = null;

  function tokenAt(key, stageIndex) {
    if (stageIndex < 0) return [TOKX, yv(key, V0[key])];
    if (stageIndex >= 5) return [END_X, yv(key, VEND)];
    return [XS[stageIndex], yv(key, F[key][stageIndex])];
  }

  function visibilityForStep(step) {
    const id = step.id;
    const stage = step.stage;
    const base = {
      timeline: true,
      headers: true,
      artefacts: false,
      allies: false,
      neutral: false,
      actions: false,
      cards: false,
      stickies: false,
      slots: true,
      frC: 0,
      frA: 0,
      tokens: false,
      legend: false,
      dimLaterTimeline: false,
      highlightFirstStep: !!step.highlightFirstStep,
      tokenStageC: -1,
      tokenStageA: -1,
    };

    if (id === "overview") {
      return {
        ...base,
        artefacts: false,
        slots: false,
        headers: false,
        allies: false,
      };
    }
    if (id === "zoom") {
      return { ...base, artefacts: true, headers: true, dimLaterTimeline: true };
    }
    if (id === "personas") {
      return {
        ...base,
        artefacts: true,
        allies: true,
        neutral: true,
        tokens: true,
        tokenStageC: -1,
        tokenStageA: -1,
      };
    }
    if (id.startsWith("stage-")) {
      const s = stage;
      return {
        ...base,
        artefacts: true,
        allies: true,
        neutral: true,
        actions: true,
        cards: true,
        stickies: s >= 2,
        tokens: true,
        frC: s + 1,
        frA: s + 1,
        tokenStageC: s,
        tokenStageA: s,
      };
    }
    if (id === "first-step") {
      return {
        ...base,
        artefacts: true,
        allies: true,
        neutral: true,
        actions: true,
        cards: true,
        stickies: true,
        tokens: true,
        frC: 3,
        frA: 3,
        tokenStageC: 2,
        tokenStageA: 2,
        highlightFirstStep: true,
      };
    }
    if (id === "finale") {
      return {
        ...base,
        artefacts: true,
        allies: true,
        neutral: true,
        actions: true,
        cards: true,
        stickies: true,
        tokens: true,
        frC: 6,
        frA: 6,
        tokenStageC: 4,
        tokenStageA: 4,
        legend: true,
      };
    }
    return base;
  }

  function renderBoard(vis) {
    let html = "";
    html += timelineLayer(vis.dimLaterTimeline);
    if (vis.headers) html += stageHeaders();
    if (vis.artefacts) html += artefactLayer();
    html += '<g class="layer-threads">';
    if (vis.tokens) {
      html += `<line x1="${TOKX}" y1="${yv("c", V0.c) + TR}" x2="${TOKX}" y2="${
        CARD_Y.c
      }" stroke="${INK}" stroke-width=".9"/>`;
      html += `<line x1="${TOKX}" y1="${yv("a", V0.a) + TR}" x2="${TOKX}" y2="${
        CARD_Y.a
      }" stroke="${INK}" stroke-width=".9"/>`;
    }
    html += "</g>";
    if (vis.allies || vis.neutral) html += alliesLayer();
    if (vis.slots) {
      html += slotPath("c");
      html += slotPath("a");
    }
    html += frustrationLayer("c", vis.frC);
    html += frustrationLayer("a", vis.frA);
    if (vis.actions) html += actionsLayer();
    if (vis.cards) html += cardsLayer();
    if (vis.stickies) html += stickiesLayer();
    if (vis.tokens) {
      html += tokens(
        tokenAt("c", vis.tokenStageC),
        tokenAt("a", vis.tokenStageA)
      );
    }
    if (vis.legend) html += legend();

    boardContent.innerHTML = html;

    if (!vis.artefacts) {
      boardHost.querySelectorAll(".layer-artefacts").forEach((n) =>
        n.classList.add("hidden-layer")
      );
    }
    if (!vis.headers) {
      boardHost.querySelectorAll(".layer-headers .stage-col text").forEach((n) =>
        n.classList.add("dim")
      );
    }
    if (vis.highlightFirstStep) {
      const m = boardHost.querySelector(".first-step-marker");
      if (m) m.classList.add("highlight-first");
      const col = boardHost.querySelector('.stage-col[data-stage="2"]');
      if (col) col.querySelector(".stage-hit")?.setAttribute("fill", "#2a9d8f22");
    }

    boardHost.querySelectorAll(".stage-col").forEach((g) => {
      g.addEventListener("click", () => {
        const s = +g.dataset.stage;
        focusStageFree(s);
      });
    });
    boardHost.querySelectorAll(".artefact").forEach((g) => {
      g.addEventListener("click", (e) => {
        e.stopPropagation();
        focusStageFree(+g.dataset.stage);
      });
    });
    boardHost.querySelectorAll(".tl-node").forEach((c) => {
      c.style.cursor = "pointer";
      c.addEventListener("click", () => {
        const i = +c.dataset.tl;
        if (i < 5) focusStageFree(i);
        else flyToRect({ x: 180, y: 40, w: 1000, h: 120 }, 40);
      });
    });
  }

  function cameraForStep(step) {
    const id = step.id;
    if (id === "overview") return { x: 160, y: 20, w: 980, h: 160 };
    if (id === "zoom") return { x: 180, y: 150, w: 1000, h: 220 };
    if (id === "personas") return { x: 20, y: 220, w: 700, h: 520 };
    if (id === "first-step") {
      return { x: XS[1] - 120, y: 160, w: COLW * 2.4, h: 720 };
    }
    if (id === "finale") return { x: 0, y: 0, w: W, h: H };
    if (step.stage != null) {
      const s = step.stage;
      return { x: XS[s] - COLW * 0.55, y: 170, w: COLW * 1.4, h: 900 };
    }
    return { x: 0, y: 0, w: W, h: H };
  }

  function fitRect(rect, pad) {
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    const p = pad ?? 48;
    const sx = (vw - p * 2) / rect.w;
    const sy = (vh - p * 2) / rect.h;
    const scale = Math.min(sx, sy, 2.2);
    const x = (vw - rect.w * scale) / 2 - rect.x * scale;
    const y = (vh - rect.h * scale) / 2 - rect.y * scale;
    return { x, y, scale };
  }

  function applyCam(c) {
    cam = c;
    worldWrap.style.transform = `translate(${c.x}px, ${c.y}px) scale(${c.scale})`;
  }

  function flyToRect(rect, pad) {
    applyCam(fitRect(rect, pad));
  }

  function goStep(i, userNav) {
    stepIndex = Math.max(0, Math.min(D.presentation.length - 1, i));
    if (userNav) freeExplore = false;
    const step = D.presentation[stepIndex];
    const vis = visibilityForStep(step);
    renderBoard(vis);
    flyToRect(cameraForStep(step), step.id === "finale" ? 24 : 40);
    updateHud();
  }

  function focusStageFree(stage) {
    freeExplore = true;
    document.getElementById("free-tag").classList.add("show");
    const vis = visibilityForStep({
      id: "stage-" + stage,
      stage,
    });
    vis.stickies = true;
    vis.frC = stage + 1;
    vis.frA = stage + 1;
    renderBoard(vis);
    flyToRect(
      { x: XS[stage] - COLW * 0.55, y: 170, w: COLW * 1.4, h: 900 },
      36
    );
    document.getElementById("step-title").textContent =
      D.zoomStages[stage];
    document.getElementById("step-hint").textContent =
      "Exploring freely. Use Next to return to the guided path.";
  }

  function updateHud() {
    const step = D.presentation[stepIndex];
    document.getElementById("step-title").textContent = step.title;
    document.getElementById("step-hint").textContent = step.hint || "";
    document.getElementById("progress").textContent = `${stepIndex + 1} / ${
      D.presentation.length
    }`;
    document.getElementById("btn-back").disabled = stepIndex === 0;
    document.getElementById("btn-next").disabled =
      stepIndex === D.presentation.length - 1;
    document.getElementById("free-tag").classList.toggle("show", freeExplore);
  }

  document.getElementById("btn-back").addEventListener("click", () =>
    goStep(stepIndex - 1, true)
  );
  document.getElementById("btn-next").addEventListener("click", () =>
    goStep(stepIndex + 1, true)
  );
  document.getElementById("btn-start").addEventListener("click", () =>
    goStep(0, true)
  );

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      if (stepIndex < D.presentation.length - 1) goStep(stepIndex + 1, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (stepIndex > 0) goStep(stepIndex - 1, true);
    }
  });

  viewport.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.92 : 1.08;
      const rect = viewport.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const wx = (mx - cam.x) / cam.scale;
      const wy = (my - cam.y) / cam.scale;
      const scale = Math.min(2.5, Math.max(0.35, cam.scale * factor));
      applyCam({
        x: mx - wx * scale,
        y: my - wy * scale,
        scale,
      });
      freeExplore = true;
      document.getElementById("free-tag").classList.add("show");
    },
    { passive: false }
  );

  viewport.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y };
    worldWrap.classList.add("dragging");
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener("pointermove", (e) => {
    if (!drag) return;
    applyCam({
      ...cam,
      x: drag.cx + (e.clientX - drag.x),
      y: drag.cy + (e.clientY - drag.y),
    });
  });
  function endDrag(e) {
    if (!drag) return;
    drag = null;
    worldWrap.classList.remove("dragging");
    try {
      viewport.releasePointerCapture(e.pointerId);
    } catch (_) {}
  }
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  window.addEventListener("resize", () => {
    const step = D.presentation[stepIndex];
    flyToRect(cameraForStep(step), step.id === "finale" ? 24 : 40);
  });

  applyCam(fitRect({ x: 0, y: 0, w: W, h: H }, 32));
  goStep(0, false);
})();