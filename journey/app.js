(function () {
  const D = window.JOURNEY_DATA;
  const INK = "#470008";
  const RED = "#75080e";
  const SAGE = "#6d7562";
  const MUTE = "#5b5e29";

  const STAGE_N = 8;
  const COL_W = 300;
  const STAGE_X = Array.from({ length: STAGE_N }, (_, i) => 268 + i * 308);
  const MAP_W = 2700;
  const MAP_H = 1020;
  const MAP_TOP = 16;
  const PANEL_INSET = 32;
  const LANE_RAIL_W = 248;
  const FR_PAD = 16;
  const STAGE_ZOOM_K = 2.42;

  const bodyTop = MAP_TOP + PANEL_INSET + 2;
  const gap = 10;
  const pathBlock = 212;
  const inner = MAP_H - MAP_TOP - PANEL_INSET * 2 - 6;
  const frLane = ((inner - pathBlock - gap * 2) / 2) * 0.7;
  const pathTop = bodyTop + frLane + gap;
  const pathY = pathTop + 126;
  const pathBottom = pathTop + pathBlock;
  const cBand = { top: bodyTop, bottom: pathTop - gap };
  const aBand = { top: pathBottom + gap, bottom: pathBottom + gap + frLane };
  const mapCenterY = (cBand.top + aBand.bottom) / 2;
  const stageFocusY = (pathTop + pathBottom) / 2 + 24;

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rngC = mulberry32(13801);
  const rngA = mulberry32(13802);

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function valueToY(band, v) {
    const vv = Math.max(0, Math.min(1, v));
    const innerH = band.bottom - band.top - 2 * FR_PAD;
    return band.top + FR_PAD + (1 - vv) * innerH;
  }

  function clampBandY(y, band) {
    const lo = band.top + FR_PAD;
    const hi = band.bottom - FR_PAD;
    return Math.max(lo, Math.min(hi, y));
  }

  function jaggedSegment(a, b, band, which, before) {
    const rng = which === "c" ? rngC : rngA;
    const extras = before ? 3 : 1;
    const out = [a];
    for (let j = 1; j <= extras; j++) {
      const t = j / (extras + 1);
      const x = a.x + (b.x - a.x) * t + (before ? (rng() - 0.5) * 5 : (rng() - 0.5) * 2);
      const baseY = a.y + (b.y - a.y) * t;
      const amp = before ? 18 + rng() * 22 : 4 + rng() * 5;
      const sign = j % 2 === 1 ? 1 : -1;
      out.push({ x, y: clampBandY(baseY + sign * amp, band) });
    }
    out.push(b);
    return out;
  }

  function lanePts(vals, band, before, which) {
    const rng = which === "c" ? rngC : rngA;
    const base = vals.map((v, i) => ({
      x: STAGE_X[i] + (before ? (rng() - 0.5) * 3 : (rng() - 0.5) * 1.5),
      y: valueToY(band, v) + (before ? (rng() - 0.5) * 5 : (rng() - 0.5) * 2),
    }));
    let pts = [base[0]];
    for (let i = 0; i < base.length - 1; i++) {
      const seg = jaggedSegment(base[i], base[i + 1], band, which, before);
      pts.push(...seg.slice(1));
    }
    return pts.map((p) => ({ x: p.x, y: clampBandY(p.y, band) }));
  }

  function frustrationVals(which, view) {
    const lane = which === "c" ? D.complainant.frustration : D.accused.frustration;
    return view === "after" ? lane.after : lane.today;
  }

  function stageTitle(label) {
    const parts = {
      "Accused appears, gets bail": ["Accused appears,", "gets bail"],
      "Hearings and trial": ["Hearings and", "trial"],
      "Judgment or settlement": ["Judgment or", "settlement"],
    };
    if (parts[label]) return parts[label].map(esc).join("<br/>");
    const words = label.split(" ");
    if (words.length > 4) {
      const mid = Math.ceil(words.length / 2);
      return esc(words.slice(0, mid).join(" ")) + "<br/>" + esc(words.slice(mid).join(" "));
    }
    return esc(label);
  }

  function stageLabel(i, view) {
    if (view !== "after") return D.stages[i].name;
    if (D.afterGreyStages.includes(i)) return D.afterStageNames[i] || "No longer needed if settled";
    return D.afterStageNames[i] || D.stages[i].name;
  }

  function iconsForStage(i, view) {
    const st = D.stages[i];
    if (view !== "after") return [...st.artefacts];
    if (D.afterGreyStages.includes(i)) return [];
    if (i === 0) return [...st.artefacts];
    if (i === 1) {
      return [
        { name: "Demand notice", icon: "notice" },
        { name: "Demand notice with First Step pack", icon: "first_step_pack" },
      ];
    }
    if (i === 2) {
      return [
        { name: "15 day payment window", icon: "calendar" },
        { name: "Settlement Companion", icon: "settlement_companion" },
        { name: "QR response and referral pathway", icon: "qr" },
        { name: "Cost of delay sheet", icon: "cost_sheet" },
      ];
    }
    if (i === 3) return [{ name: "Mediator or Lok Adalat", icon: "mediator" }];
    if (i === 4) return [{ name: "Early settlement", icon: "handshake" }];
    return [...st.artefacts];
  }

  function renderIconButtons(i, arts) {
    return arts
      .map((a) => {
        const key = artefactKey(i, a) || a.icon;
        const k = D.artefactByKey[key] ? key : artefactKey(i, a);
        return `<button type="button" class="icon-btn" data-artefact="${esc(k || "")}" title="${esc(a.name)}">${iconImg(a.icon, 40)}</button>`;
      })
      .join("");
  }

  function artefactKey(stageIdx, art) {
    for (const a of D.artefacts) {
      if (a.stage === stageIdx && (a.name === art.name || a.icon === art.icon)) return a.key;
    }
    for (const a of D.artefacts) {
      if (a.icon === art.icon) return a.key;
    }
    return null;
  }

  function quoteLabel(q) {
    const s = (q.speaker || "").toLowerCase();
    if (s.includes("lawyer for the accused") || s.includes("accused's lawyer")) return "Accused's lawyer";
    if (s.includes("person owed money") || s.startsWith("a complainant")) return "Complainant";
    if (s.includes("complainant")) return "Complainant";
    if (s.includes("lawyer")) return "Lawyer";
    return (q.speaker || "").split(",")[0];
  }

  function iconImg(key, size) {
    return `<img class="art-icon" src="./assets/icons/${esc(key)}.svg" width="${size}" height="${size}" alt="" />`;
  }

  function buildMapHtml() {
    let s = "";
    s += `<svg class="edges-svg" width="${MAP_W}" height="${MAP_H}" aria-hidden="true">
      <defs>
        <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="${INK}" stroke-width="1" opacity="0.1"/>
        </pattern>
        <filter id="ink-rough">
          <feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="3" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.2"/>
        </filter>
        <marker id="arr" markerWidth="9" markerHeight="9" refX="7" refY="4" orient="auto">
          <path d="M0,0 L7,4 L0,7 Z" fill="${INK}"/>
        </marker>
      </defs>`;
    s += `<g id="fr-layer"></g>`;
    for (let i = 0; i < STAGE_N - 1; i++) {
      s += `<line class="path-arrow" x1="${STAGE_X[i] + 26}" y1="${pathY}" x2="${STAGE_X[i + 1] - 26}" y2="${pathY}" stroke="${INK}" stroke-width="3.5" marker-end="url(#arr)"/>`;
    }
    s += `<path class="path-settle-loop" d="M ${STAGE_X[6] - 26} ${pathY + 56} Q ${STAGE_X[6]} ${pathY + 102} ${STAGE_X[7] - 26} ${pathY + 8}" fill="none" stroke="${MUTE}" stroke-width="2.5" stroke-dasharray="8 6"/>`;
    s += `</svg>`;

    s += `<div class="fr-scale" style="top:${cBand.top}px;height:${aBand.bottom - cBand.top}px">
      <span class="fr-scale-top">Frustrated</span>
      <div class="bar"></div>
      <span class="fr-scale-bottom">Calm</span>
    </div>`;

    s += `<div id="compare-legend" class="compare-legend is-hidden">
      <span class="lg-before">Before</span>
      <span class="lg-after">After (First Step)</span>
    </div>`;

    function persona(which) {
      const p = which === "c" ? D.complainant : D.accused;
      const cy = which === "c" ? (cBand.top + cBand.bottom) / 2 : (aBand.top + aBand.bottom) / 2;
      const allies = `<div class="persona-allies">${p.allies
        .map((a) => `<span class="chip ally ${which === "a" ? "lav" : ""}">${esc(a.label)}</span>`)
        .join("")}</div>`;
      return `<div class="lane-persona" data-which="${which}" style="top:${cy - 40}px">
        <img src="./${p.image}" alt="" width="80" height="80" />
        <div class="lane-meta"><span class="lane-name">${esc(p.title)}</span>${allies}</div>
      </div>`;
    }
    s += persona("c") + persona("a");

    D.stickies.forEach((st, si) => {
      const sx = STAGE_X[st.stage];
      const top = st.stage === 6 ? aBand.top + 8 : cBand.top + 4;
      const left = st.stage === 6 ? sx + 96 : sx - 118;
      s += `<div class="sticky-note sticky-before-only" data-sticky="${si}" style="left:${left}px;top:${top}px">${st.lines.map(esc).join("<br/>")}</div>`;
    });

    const titleTop = pathTop + 2;
    const iconsTop = pathTop + 56;

    const quoteCtop = cBand.top - MAP_TOP + 6;
    const quoteAtop = aBand.top - MAP_TOP + 6;

    for (let i = 0; i < STAGE_N; i++) {
      const st = D.stages[i];
      const left = STAGE_X[i] - COL_W / 2;
      const iconArts = iconsForStage(i, "before");
      const icons = renderIconButtons(i, iconArts);
      const iconRowsFocus = Math.max(1, Math.ceil(iconArts.length / 2));
      const iconRowsOverview = Math.max(1, Math.ceil(Math.min(iconArts.length, 2) / 2));
      const narrativeTop = pathTop + 56 + iconRowsOverview * 48;

      let quotes = "";
      if (st.complainantQuote) {
        quotes += `<div class="quote-card complainant" style="top:${quoteCtop}px"><span class="quote-who">${esc(quoteLabel(st.complainantQuote))}</span><p>${esc(st.complainantQuote.text)}</p></div>`;
      }
      if (st.accusedQuote) {
        quotes += `<div class="quote-card accused" style="top:${quoteAtop}px"><span class="quote-who">${esc(quoteLabel(st.accusedQuote))}</span><p>${esc(st.accusedQuote.text)}</p></div>`;
      }
      (st.otherQuotes || []).forEach((q) => {
        quotes += `<div class="quote-card other lane-quote" style="top:${quoteCtop}px"><span class="quote-who">${esc(quoteLabel(q))}</span><p>${esc(q.text)}</p></div>`;
      });

      const people = st.people.map((p) => `<span class="chip people">${esc(p)}</span>`).join("");
      const tlim = st.timeLimit
        ? `<p class="time-limit"><strong>Time limit.</strong> ${esc(st.timeLimit.text)}</p>`
        : "";

      s += `<div class="stage-col" data-stage="${i}" data-rows-overview="${iconRowsOverview}" data-rows-focus="${iconRowsFocus}" style="left:${left}px;top:${MAP_TOP}px;height:${MAP_H - MAP_TOP}px">
        <h3 class="stage-name" style="top:${titleTop}px">${stageTitle(st.name)}</h3>
        <div class="stage-icons" style="top:${iconsTop}px">${icons}</div>
        <button type="button" class="pn" data-stage="${i}" style="top:${pathY}px" aria-label="Focus ${esc(st.name)}"></button>
        ${quotes}
        <div class="stage-detail" style="top:${narrativeTop}px">
          <p class="what-happens">${esc(st.whatHappens)}</p>
          <div class="people-chips">${people}</div>
          ${tlim}
          <p class="narrative-line"></p>
          <button type="button" class="btn-changed" data-stage="${i}">What we changed</button>
        </div>
      </div>`;
    }
    return s;
  }

  function polySvg(pts, cls, stroke, sw, cap, join) {
    const points = pts.map((p) => `${p.x},${p.y}`).join(" ");
    return `<polyline class="${cls}" points="${points}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="${cap}" stroke-linejoin="${join}" filter="url(#ink-rough)"/>`;
  }

  function fillPath(pts, band) {
    const floor = band.bottom;
    const d = pts.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(" ");
    return `${d} L ${pts[pts.length - 1].x} ${floor} L ${pts[0].x} ${floor} Z`;
  }

  function renderFrustration(view, compare) {
    const layer = document.getElementById("fr-layer");
    if (!layer) return;
    let html = "";
    const modes = compare
      ? [
          { which: "c", view: "today", stroke: RED, sw: 9, cls: "fr-compare-before-c" },
          { which: "a", view: "today", stroke: RED, sw: 9, cls: "fr-compare-before-a" },
          { which: "c", view: "after", stroke: SAGE, sw: 8, cls: "fr-compare-after-c" },
          { which: "a", view: "after", stroke: SAGE, sw: 8, cls: "fr-compare-after-a" },
        ]
      : [
          { which: "c", view, stroke: view === "after" ? SAGE : RED, sw: view === "after" ? 9 : 11, cls: "fr-main-c" },
          { which: "a", view, stroke: view === "after" ? SAGE : RED, sw: view === "after" ? 9 : 11, cls: "fr-main-a" },
        ];
    modes.forEach((m) => {
      const band = m.which === "c" ? cBand : aBand;
      const vals = frustrationVals(m.which, m.view);
      const pts = lanePts(vals, band, m.view === "today", m.which);
      const cap = m.view === "today" ? "square" : "round";
      const join = m.view === "today" ? "miter" : "round";
      if (!compare && m.view === "today") {
        html += `<path class="fr-fill" d="${fillPath(pts, band)}" fill="url(#hatch)" opacity="0.35"/>`;
      }
      html += polySvg(pts, `fr-poly ${m.cls}`, m.stroke, m.sw, cap, join);
    });
    layer.innerHTML = html;
    layer.querySelectorAll(".fr-poly").forEach((el) => {
      el.dataset.len = String(el.getTotalLength());
    });
  }

  let morphAnim = 0;
  function morphView(toView) {
    cancelAnimationFrame(morphAnim);
    const fromC = frustrationVals("c", viewMode);
    const fromA = frustrationVals("a", viewMode);
    const toC = frustrationVals("c", toView);
    const toA = frustrationVals("a", toView);
    const dur = 420;
    const t0 = performance.now();
    const bandC = cBand;
    const bandA = aBand;
    function step(now) {
      const u = Math.min(1, (now - t0) / dur);
      const e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      const mix = (f, t) => f.map((v, i) => v + (t[i] - v) * e);
      const vc = mix(fromC, toC);
      const va = mix(fromA, toA);
      const layer = document.getElementById("fr-layer");
      const pc = lanePts(vc, bandC, toView !== "after" || e < 0.5, "c");
      const pa = lanePts(va, bandA, toView !== "after" || e < 0.5, "a");
      const stroke = toView === "after" && u > 0.5 ? SAGE : RED;
      if (layer) {
        layer.innerHTML = "";
        if (toView === "before" || u < 0.6) {
          layer.innerHTML += `<path class="fr-fill" d="${fillPath(pc, bandC)}" fill="url(#hatch)" opacity="${0.35 * (1 - e * (toView === "after" ? 1 : 0))}"/>`;
        }
        layer.innerHTML += polySvg(pc, "fr-main-c", stroke, 11 - 2 * e, "square", "miter");
        layer.innerHTML += polySvg(pa, "fr-main-a", stroke, 11 - 2 * e, "square", "miter");
      }
      if (u < 1) morphAnim = requestAnimationFrame(step);
      else renderFrustration(toView, false);
    }
    morphAnim = requestAnimationFrame(step);
  }

  function tourShot(step) {
    const full = {
      x: 6,
      y: MAP_TOP + 2,
      w: STAGE_X[7] + COL_W / 2 + 32,
      h: aBand.bottom - MAP_TOP + 20,
    };
    switch (step.id) {
      case "overview":
      case "compare":
        return { kind: "box", box: full, pad: 22, ms: 840, solo: false };
      case "personas":
        return {
          kind: "box",
          box: { x: 0, y: MAP_TOP, w: 580, h: MAP_H - MAP_TOP },
          pad: 24,
          ms: 780,
          solo: true,
        };
      default:
        if (step.stage != null) {
          return {
            kind: "center",
            cx: STAGE_X[step.stage],
            cy: stageFocusY,
            k: STAGE_ZOOM_K,
            ms: 720,
          };
        }
        return { kind: "box", box: full, pad: 22, ms: 800, solo: false };
    }
  }

  function parseStepFromUrl() {
    const raw = new URLSearchParams(location.search).get("step");
    if (raw == null || raw === "") return 0;
    const n = parseInt(raw, 10);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(D.presentation.length - 1, n - 1));
  }

  function parseViewFromUrl() {
    const v = new URLSearchParams(location.search).get("view");
    return v === "after" ? "after" : "before";
  }

  function writeUrl(stepIndex, view) {
    const url = new URL(location.href);
    url.searchParams.set("step", String(stepIndex + 1));
    if (view === "after") url.searchParams.set("view", "after");
    else url.searchParams.delete("view");
    history.replaceState(null, "", url.pathname + url.search + url.hash);
  }

  const viewport = document.getElementById("viewport");
  const world = document.getElementById("world");
  const app = document.getElementById("app");
  const sidebar = document.getElementById("sidebar");
  world.style.width = `${MAP_W}px`;
  world.style.height = `${MAP_H}px`;

  const camera = window.JourneyCamera(viewport, world, { w: MAP_W, h: MAP_H }, {
    left: 16,
    top: 72,
    right: 16,
    bottom: 58,
  });

  let stepIndex = 0;
  let viewMode = parseViewFromUrl();
  let navLock = false;
  let sidebarOpen = false;

  function setView(v, animate) {
    if (v === viewMode) return;
    const prev = viewMode;
    viewMode = v;
    document.getElementById("view-before").classList.toggle("on", v === "before");
    document.getElementById("view-after").classList.toggle("on", v === "after");
    app.classList.toggle("view-after", v === "after");
    writeUrl(stepIndex, v);
    applyContent();
    const step = D.presentation[stepIndex];
    if (step.id === "compare") renderFrustration(v, true);
    else if (animate) morphView(v);
    else renderFrustration(v, false);
  }

  function applyContent() {
    D.stages.forEach((st, i) => {
      const col = world.querySelector(`.stage-col[data-stage="${i}"]`);
      if (!col) return;
      const grey = viewMode === "after" && D.afterGreyStages.includes(i);
      col.classList.toggle("grey-stage", grey);
      const nameEl = col.querySelector(".stage-name");
      if (nameEl) nameEl.innerHTML = stageTitle(stageLabel(i, viewMode));
      const line = viewMode === "after" ? st.afterLine : st.beforeLine;
      const narrative = col.querySelector(".narrative-line");
      if (narrative) narrative.textContent = line;
      const iconsEl = col.querySelector(".stage-icons");
      if (iconsEl) iconsEl.innerHTML = renderIconButtons(i, iconsForStage(i, viewMode));
    });
  }

  function applyStepLayers(step) {
    const wide = step.id === "overview" || step.id === "compare";
    const focus = step.stage != null ? step.stage : -1;
    const detailOn = focus >= 0;

    app.classList.toggle("step-overview", step.id === "overview");
    app.classList.toggle("step-compare", step.id === "compare");
    app.classList.toggle("step-personas", step.id === "personas");
    app.classList.toggle("step-stage-focus", detailOn);

    const detailBase = pathY + 22;
    world.querySelectorAll(".stage-col").forEach((col) => {
      const stageIdx = +col.dataset.stage;
      col.classList.toggle("dim", !wide && focus >= 0 && stageIdx !== focus);
      const arts = iconsForStage(stageIdx, viewMode);
      const rows = Math.max(1, Math.ceil(arts.length / 2));
      const top = detailBase + rows * 46 + (detailOn && stageIdx === focus ? 8 : 0);
      const det = col.querySelector(".stage-detail");
      if (det) det.style.top = `${top}px`;
    });

    world.querySelectorAll(".persona-allies").forEach((el) => {
      el.style.display = step.id === "personas" ? "flex" : "none";
    });

    world.querySelectorAll(".sticky-note").forEach((el) => {
      const si = +el.dataset.sticky;
      const stage = D.stickies[si]?.stage;
      let show = viewMode === "before" && (wide || step.id === "compare");
      if (stage === 2) show = show || (viewMode === "before" && focus >= 0 && focus !== 2);
      if (stage === 6) show = show || (viewMode === "before" && (focus === 6 || focus === 7));
      el.style.visibility = show ? "visible" : "hidden";
    });

    document.getElementById("compare-legend").classList.toggle("is-hidden", step.id !== "compare");

    if (step.id === "compare") renderFrustration(viewMode, true);
    else renderFrustration(viewMode, false);

    document.querySelectorAll(".jump-chip").forEach((btn) => {
      btn.classList.toggle("on", +btn.dataset.index === stepIndex);
    });
  }

  function openSidebar(html) {
    document.getElementById("sidebar-body").innerHTML = html;
    sidebar.setAttribute("aria-hidden", "false");
    app.classList.add("sidebar-open");
    sidebarOpen = true;
  }

  function closeSidebar() {
    sidebar.setAttribute("aria-hidden", "true");
    app.classList.remove("sidebar-open");
    sidebarOpen = false;
  }

  function sidebarStage(i) {
    const st = D.stages[i];
    const fsPieces = D.artefacts.filter((a) => a.firstStep && a.stage === i);
    let html = `<p class="side-kicker">Stage ${i + 1}</p><h3>${esc(st.name)}</h3>`;
    html += `<section><h4>What we changed</h4><p>${esc(st.whatWeChanged)}</p></section>`;
    html += `<section><h4>Before</h4><p>${esc(st.beforeLine)}</p></section>`;
    html += `<section><h4>After</h4><p>${esc(st.afterLine)}</p></section>`;
    if (fsPieces.length) {
      html += `<section><h4>First Step pieces</h4><ul>${fsPieces.map((a) => `<li>${iconImg(a.icon, 28)} ${esc(a.name)}</li>`).join("")}</ul></section>`;
    }
    const cost = D.artefactByKey.cost_sheet;
    if (i === 2 && cost && cost.quotes) {
      html += `<section><h4>Cost of delay quotes</h4>`;
      cost.quotes.forEach((q) => {
        html += `<blockquote><span class="quote-who">${esc(quoteLabel(q))}</span><p>${esc(q.text)}</p></blockquote>`;
      });
      html += `</section>`;
    }
    document.getElementById("sidebar-title").textContent = "What we changed";
    openSidebar(html);
  }

  function sidebarArtefact(key) {
    const a = D.artefactByKey[key];
    if (!a) return;
    const afterText = a.after != null ? a.after : D.meta.noChangeText;
    let html = `<div class="side-icon">${iconImg(a.icon, 64)}</div><h3>${esc(a.name)}</h3>`;
    html += `<section><h4>What it is</h4><p>${esc(a.whatItIs)}</p></section>`;
    html += `<section><h4>What it isn't</h4><p>${esc(a.whatItIsnt)}</p></section>`;
    html += `<section><h4>Before</h4><p>${esc(a.before)}</p></section>`;
    html += `<section><h4>After</h4><p>${esc(afterText)}</p></section>`;
    if (a.whatWeChanged) {
      html += `<section><h4>What we changed</h4><p>${esc(a.whatWeChanged)}</p></section>`;
    }
    if (a.quotes) {
      html += `<section><h4>Quotes</h4>`;
      a.quotes.forEach((q) => {
        html += `<blockquote><span class="quote-who">${esc(quoteLabel(q))}</span><p>${esc(q.text)}</p></blockquote>`;
      });
      html += `</section>`;
    }
    document.getElementById("sidebar-title").textContent = a.name;
    openSidebar(html);
  }

  function buildJumpNav() {
    const nav = document.getElementById("jump-nav");
    const short = ["Cheque", "Notice", "15 days", "Complaint", "Summons", "Bail", "Hearings", "End"];
    const items = [
      { label: "Overview", idx: 0 },
      { label: "People", idx: 1 },
      ...short.map((label, i) => ({ label, idx: 2 + i })),
      { label: "Compare", idx: 10 },
    ];
    nav.innerHTML = items
      .map((it) => `<button type="button" class="jump-chip" data-index="${it.idx}">${esc(it.label)}</button>`)
      .join("");
    nav.querySelectorAll(".jump-chip").forEach((btn) => {
      btn.addEventListener("click", () => goStep(+btn.dataset.index, true));
    });
  }

  function wireMap() {
    world.querySelectorAll(".pn").forEach((n) => {
      n.addEventListener("click", (e) => {
        e.stopPropagation();
        const idx = D.presentation.findIndex((p) => p.stage === +n.dataset.stage);
        if (idx >= 0) goStep(idx, true);
      });
    });
    world.addEventListener("click", (e) => {
      const ib = e.target.closest(".icon-btn");
      if (ib) {
        e.stopPropagation();
        const key = ib.dataset.artefact;
        if (key) sidebarArtefact(key);
        return;
      }
      const ch = e.target.closest(".btn-changed");
      if (ch) {
        e.stopPropagation();
        sidebarStage(+ch.dataset.stage);
      }
    });
  }

  function syncNavButtons() {
    document.getElementById("btn-back").disabled = navLock || stepIndex === 0;
    document.getElementById("btn-next").disabled = navLock || stepIndex === D.presentation.length - 1;
  }

  function goStep(i, userNav) {
    if (navLock && userNav) return;
    stepIndex = Math.max(0, Math.min(D.presentation.length - 1, i));
    writeUrl(stepIndex, viewMode);
    const step = D.presentation[stepIndex];
    camera.stop();
    const shot = tourShot(step);
    navLock = true;
    syncNavButtons();
    document.getElementById("step-title").textContent = step.title;
    document.getElementById("progress").textContent = `${stepIndex + 1} of ${D.presentation.length}`;
    applyStepLayers(step);
    const onEnd = (e) => {
      if (e >= 1) {
        navLock = false;
        syncNavButtons();
      }
    };
    if (shot.kind === "center") {
      camera.flyToCenter(shot.cx, shot.cy, shot.k, userNav ? shot.ms : 0, onEnd);
    } else {
      camera.flyToBox(shot.box, shot.pad, userNav ? shot.ms : 0, shot.solo, onEnd);
    }
  }

  document.getElementById("view-before").addEventListener("click", () => setView("before", true));
  document.getElementById("view-after").addEventListener("click", () => setView("after", true));
  document.getElementById("sidebar-close").addEventListener("click", closeSidebar);
  document.getElementById("btn-back").addEventListener("click", () => goStep(stepIndex - 1, true));
  document.getElementById("btn-next").addEventListener("click", () => goStep(stepIndex + 1, true));
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sidebarOpen) {
      closeSidebar();
      return;
    }
    if (navLock) return;
    if (e.key === "t" || e.key === "T") {
      e.preventDefault();
      setView(viewMode === "before" ? "after" : "before", true);
      return;
    }
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      if (stepIndex < D.presentation.length - 1) goStep(stepIndex + 1, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      if (stepIndex > 0) goStep(stepIndex - 1, true);
    }
  });

  let drag = null;
  viewport.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      camera.stop();
      navLock = false;
      const r = viewport.getBoundingClientRect();
      const mx = e.clientX - r.left;
      const my = e.clientY - r.top;
      const a = camera.getState();
      const zoom = Math.exp(-Math.max(-120, Math.min(120, e.deltaY * (e.deltaMode === 1 ? 33 : 1))) * 0.002);
      const k = Math.max(0.04, Math.min(1.5, a.k * zoom));
      camera.setState({ k, x: mx - (mx - a.x) * (k / a.k), y: my - (my - a.y) * (k / a.k) });
    },
    { passive: false }
  );

  viewport.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest(".pn, .icon-btn, .btn-changed")) return;
    camera.stop();
    const a = camera.getState();
    drag = { x: e.clientX, y: e.clientY, tx: a.x, ty: a.y };
    world.classList.add("dragging");
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const a = camera.getState();
    camera.setState({ ...a, x: drag.tx + (e.clientX - drag.x), y: drag.ty + (e.clientY - drag.y) });
  });
  function endDrag(e) {
    if (!drag) return;
    drag = null;
    world.classList.remove("dragging");
    try {
      viewport.releasePointerCapture(e.pointerId);
    } catch (_) {}
  }
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);
  window.addEventListener("resize", () => camera.resize());
  window.addEventListener("popstate", () => {
    viewMode = parseViewFromUrl();
    document.getElementById("view-before").classList.toggle("on", viewMode === "before");
    document.getElementById("view-after").classList.toggle("on", viewMode === "after");
    app.classList.toggle("view-after", viewMode === "after");
    applyContent();
    goStep(parseStepFromUrl(), false);
  });

  document.getElementById("credits-line").textContent = D.iconCredit;
  document.getElementById("sidebar-credit").textContent = D.iconCredit;

  world.innerHTML = buildMapHtml();
  wireMap();
  buildJumpNav();
  document.getElementById("view-before").classList.toggle("on", viewMode === "before");
  document.getElementById("view-after").classList.toggle("on", viewMode === "after");
  app.classList.toggle("view-after", viewMode === "after");
  applyContent();
  goStep(parseStepFromUrl(), false);
})();