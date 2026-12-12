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
  const MAP_TOP = 12;
  const PANEL_INSET = 28;
  const LANE_RAIL_W = 248;
  const FR_PAD = 14;
  const TITLE_SLOT_H = 58;
  const ICON_SLOT_H = 50;
  const DETAIL_PANEL_H = 300;
  const NEIGHBOR_PEEK = 0.3;

  const bodyTop = MAP_TOP + PANEL_INSET + 2;
  const gap = 12;
  const pathBlock = 336;
  const laneInner = 1000;
  const frLane = Math.round(laneInner * 0.44);
  const pathTop = bodyTop + frLane + gap;
  const iconsSlotTop = pathTop + TITLE_SLOT_H;
  const pathY = iconsSlotTop + ICON_SLOT_H + 16;
  const pathBottom = pathTop + pathBlock;
  const detailTop = pathY + 26;
  const cBand = { top: bodyTop, bottom: pathTop - gap };
  const aBand = { top: pathBottom + gap, bottom: pathBottom + gap + frLane };
  const MAP_H = aBand.bottom + PANEL_INSET + 6;

  const overviewMapBox = { x: 0, y: 0, w: MAP_W, h: MAP_H };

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

  function spikeY(y, band) {
    const margin = 6;
    return Math.max(band.top - margin, Math.min(band.bottom + margin, y));
  }

  function jaggedSegment(a, b, segIndex, which, before, band) {
    const rng = which === "c" ? rngC : rngA;
    const out = [a];
    if (!before) {
      const jit = 4 + rng() * 2;
      const sign = segIndex % 2 === 0 ? 1 : -1;
      for (let j = 1; j <= 2; j++) {
        const t = j / 3;
        const x = a.x + (b.x - a.x) * t;
        const baseY = a.y + (b.y - a.y) * t;
        out.push({ x, y: spikeY(baseY + sign * jit * (j % 2 ? 1 : -1), band) });
      }
      out.push(b);
      return out;
    }
    const spikes = 3;
    const amps = [24, 26, 22];
    for (let j = 1; j <= spikes; j++) {
      const t = j / (spikes + 1);
      const x = a.x + (b.x - a.x) * t;
      const baseY = a.y + (b.y - a.y) * t;
      const sign = j % 2 === 1 ? 1 : -1;
      const amp = amps[j - 1] + ((segIndex + j) % 3) * 0.9;
      out.push({ x, y: spikeY(baseY + sign * amp, band) });
    }
    out.push(b);
    return out;
  }

  function lanePts(vals, band, before, which) {
    const base = vals.map((v, i) => ({
      x: STAGE_X[i],
      y: valueToY(band, v),
    }));
    let pts = [base[0]];
    for (let i = 0; i < base.length - 1; i++) {
      const seg = jaggedSegment(base[i], base[i + 1], i, which, before, band);
      pts.push(...seg.slice(1));
    }
    return pts.map((p, idx) => ({
      x: p.x,
      y:
        before && idx > 0 && idx < pts.length - 1
          ? spikeY(p.y, band)
          : clampBandY(p.y, band),
    }));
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
      "Demand notice with First Step pack": ["Demand notice", "with First Step pack"],
      "Mediator or Lok Adalat": ["Mediator or", "Lok Adalat"],
      "No longer needed if settled": ["No longer needed", "if settled"],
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
    const sz = arts.length >= 4 ? 34 : 40;
    return arts
      .map((a) => {
        const key = artefactKey(i, a) || a.icon;
        const k = D.artefactByKey[key] ? key : artefactKey(i, a);
        return `<button type="button" class="icon-btn" data-artefact="${esc(k || "")}" title="${esc(a.name)}">${iconImg(a.icon, sz)}</button>`;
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
      const top = st.stage === 6 ? pathTop + 18 : cBand.top + 8;
      const left = st.stage === 6 ? sx - 104 : sx - 118;
      s += `<div class="sticky-note sticky-before-only" data-sticky="${si}" style="left:${left}px;top:${top}px">${st.lines.map(esc).join("<br/>")}</div>`;
    });

    function quoteBlock(st) {
      let q = "";
      if (st.complainantQuote) {
        q += `<div class="quote-card complainant"><span class="quote-who">${esc(quoteLabel(st.complainantQuote))}</span><p>${esc(st.complainantQuote.text)}</p></div>`;
      }
      if (st.accusedQuote) {
        q += `<div class="quote-card accused"><span class="quote-who">${esc(quoteLabel(st.accusedQuote))}</span><p>${esc(st.accusedQuote.text)}</p></div>`;
      }
      (st.otherQuotes || []).forEach((oq) => {
        q += `<div class="quote-card other"><span class="quote-who">${esc(quoteLabel(oq))}</span><p>${esc(oq.text)}</p></div>`;
      });
      return q ? `<div class="detail-quote">${q}</div>` : `<div class="detail-quote detail-quote-empty"></div>`;
    }

    for (let i = 0; i < STAGE_N; i++) {
      const st = D.stages[i];
      const left = STAGE_X[i] - COL_W / 2;
      const iconArts = iconsForStage(i, "before");
      const icons = renderIconButtons(i, iconArts);
      const people = st.people.map((p) => `<span class="chip people">${esc(p)}</span>`).join("");
      const tlim = st.timeLimit
        ? `<p class="time-limit"><strong>Time limit.</strong> ${esc(st.timeLimit.text)}</p>`
        : "";

      s += `<div class="stage-col" data-stage="${i}" style="left:${left}px;top:${MAP_TOP}px;height:${MAP_H - MAP_TOP}px">
        <div class="title-slot" style="top:${pathTop}px;height:${TITLE_SLOT_H}px">
          <h3 class="stage-name">${stageTitle(st.name)}</h3>
        </div>
        <div class="stage-icons icons-row" style="top:${iconsSlotTop}px;height:${ICON_SLOT_H}px">${icons}</div>
        <button type="button" class="pn" data-stage="${i}" style="top:${pathY}px" aria-label="Focus ${esc(st.name)}"></button>
        <div class="stage-detail" style="top:${detailTop}px">
          <div class="detail-cols">
            <div class="detail-left">
              <p class="what-happens">${esc(st.whatHappens)}</p>
              <div class="people-chips">${people}</div>
              ${tlim}
              <p class="narrative-line"></p>
              <button type="button" class="btn-changed" data-stage="${i}">What we changed</button>
            </div>
            ${quoteBlock(st)}
          </div>
        </div>
      </div>`;
    }
    return s;
  }

  function polySvg(pts, cls, stroke, sw, cap, join, rough) {
    const points = pts.map((p) => `${p.x},${p.y}`).join(" ");
    const filt = rough ? ` filter="url(#ink-rough)"` : "";
    return `<polyline class="${cls}" points="${points}" data-point-count="${pts.length}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="${cap}" stroke-linejoin="${join}" stroke-miterlimit="12"${filt}/>`;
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
      const beforeLine = m.view === "today" || m.view === "before";
      const pts = lanePts(vals, band, beforeLine, m.which);
      const cap = beforeLine ? "butt" : "round";
      const join = beforeLine ? "miter" : "round";
      const sw = beforeLine ? 8 : m.sw;
      if (!compare && beforeLine) {
        html += `<path class="fr-fill" d="${fillPath(pts, band)}" fill="url(#hatch)" opacity="0.35"/>`;
      }
      html += polySvg(pts, `fr-poly ${m.cls}`, m.stroke, sw, cap, join, !beforeLine);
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
      const jag = toView === "before" || (toView === "after" && e < 0.5);
      const pc = lanePts(vc, bandC, jag, "c");
      const pa = lanePts(va, bandA, jag, "a");
      const stroke = toView === "after" && u > 0.5 ? SAGE : RED;
      if (layer) {
        layer.innerHTML = "";
        if (toView === "before" || u < 0.6) {
          layer.innerHTML += `<path class="fr-fill" d="${fillPath(pc, bandC)}" fill="url(#hatch)" opacity="${0.35 * (1 - e * (toView === "after" ? 1 : 0))}"/>`;
        }
        const sw = 8 + (1 - e) * 2;
        layer.innerHTML += polySvg(pc, "fr-main-c", stroke, sw, "butt", "miter", false);
        layer.innerHTML += polySvg(pa, "fr-main-a", stroke, sw, "butt", "miter", false);
      }
      if (u < 1) morphAnim = requestAnimationFrame(step);
      else renderFrustration(toView, false);
    }
    morphAnim = requestAnimationFrame(step);
  }

  function stageFocusBox(i) {
    const peek = COL_W * NEIGHBOR_PEEK;
    return {
      x: STAGE_X[i] - COL_W / 2 - peek,
      y: pathTop - 16,
      w: COL_W + peek * 2,
      h: detailTop + DETAIL_PANEL_H - (pathTop - 16),
    };
  }

  function tourShot(step) {
    switch (step.id) {
      case "overview":
      case "compare":
        return { kind: "box", box: overviewMapBox, pad: 36, ms: 840, solo: false };
      case "personas":
        return {
          kind: "box",
          box: { x: 0, y: MAP_TOP, w: 580, h: MAP_H - MAP_TOP },
          pad: 28,
          ms: 780,
          solo: true,
        };
      default:
        if (step.stage != null) {
          return { kind: "box", box: stageFocusBox(step.stage), pad: null, ms: 720, solo: true };
        }
        return { kind: "box", box: overviewMapBox, pad: 36, ms: 800, solo: false };
    }
  }

  function viewportMargin() {
    const v = camera.view();
    return Math.round(Math.min(v.vw, v.vh) * 0.1);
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
    const st = D.presentation[stepIndex];
    if (st.stage != null) {
      requestAnimationFrame(() => {
        const shot = tourShot(st);
        camera.flyToBox(shot.box, viewportMargin(), 0, true);
      });
    }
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
      if (iconsEl) {
        const arts = iconsForStage(i, viewMode);
        iconsEl.innerHTML = renderIconButtons(i, arts);
        iconsEl.classList.add("icons-row");
        iconsEl.classList.remove("icons-grid");
        iconsEl.classList.toggle("icons-row-four", arts.length >= 4);
      }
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

    world.querySelectorAll(".stage-col").forEach((col) => {
      const stageIdx = +col.dataset.stage;
      col.classList.toggle("dim", !wide && focus >= 0 && stageIdx !== focus);
    });

    world.querySelectorAll(".persona-allies").forEach((el) => {
      el.style.display = step.id === "personas" ? "flex" : "none";
    });

    world.querySelectorAll(".sticky-note").forEach((el) => {
      if (el.style.visibility === "hidden") return;
      const si = +el.dataset.sticky;
      const stage = D.stickies[si]?.stage;
      let show = viewMode === "before" && (wide || step.id === "compare");
      if (stage === 2) show = show || (viewMode === "before" && focus >= 0 && focus !== 2);
      if (detailOn && stage === 6) show = false;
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
    const pad = shot.pad == null ? viewportMargin() : shot.pad;
    const onEnd = (e) => {
      if (e >= 1) {
        navLock = false;
        syncNavButtons();
        requestAnimationFrame(() => runLayoutQA(step));
      }
    };
    camera.flyToBox(shot.box, pad, userNav ? shot.ms : 0, shot.solo, onEnd);
  }

  function rectsOverlap(a, b) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
  }

  function runLayoutQA(step) {
    const qaOn =
      new URLSearchParams(location.search).get("qa") === "1" || window.__JOURNEY_QA__;
    const vp = viewport.getBoundingClientRect();
    const ins = { t: 72, b: 58, l: 16, r: 16 };
    const safe = {
      left: vp.left + ins.l,
      top: vp.top + ins.t,
      right: vp.right - ins.r,
      bottom: vp.bottom - ins.b,
    };
    const issues = [];
    const blocks = world.querySelectorAll(
      ".stage-name, .stage-icons, .stage-detail, .quote-card, .what-happens, .sticky-note, .title-slot"
    );
    blocks.forEach((el) => {
      if (getComputedStyle(el).visibility === "hidden") return;
      if (el.offsetParent === null && !el.closest(".stage-col:not(.dim)")) return;
      if (step.stage != null && !el.closest(`.stage-col[data-stage="${step.stage}"]`) && step.id !== "overview" && step.id !== "compare") {
        if (el.closest(".stage-col.dim")) return;
      }
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      if (r.right < safe.left || r.left > safe.right || r.bottom < safe.top || r.top > safe.bottom) {
        issues.push(`off-screen: ${el.className}`);
      }
    });
    const vis = [...blocks].filter((el) => {
      if (getComputedStyle(el).visibility === "hidden") return false;
      const r = el.getBoundingClientRect();
      return r.width > 2 && r.height > 2 && rectsOverlap(r, safe);
    });
    for (let i = 0; i < vis.length; i++) {
      for (let j = i + 1; j < vis.length; j++) {
        const a = vis[i].getBoundingClientRect();
        const b = vis[j].getBoundingClientRect();
        if (a.width < 3 || b.width < 3) continue;
        if (vis[i].contains(vis[j]) || vis[j].contains(vis[i])) continue;
        if (rectsOverlap(a, b)) {
          issues.push(`overlap: ${vis[i].className} x ${vis[j].className}`);
        }
      }
    }
    if (issues.length) {
      const msg = `Journey layout QA (${step.id}): ${issues.slice(0, 8).join("; ")}`;
      if (qaOn) console.error(msg);
      else console.warn(msg);
    } else if (qaOn) {
      console.info(`Journey layout QA ok: ${step.id}`);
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