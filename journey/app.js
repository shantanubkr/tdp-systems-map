(function () {
  const D = window.JOURNEY_DATA;
  const INK = "#75080e";
  const STROKE = "#470008";

  const SCENE_W = 1080;
  const SCENE_H = 780;
  const GAP = 64;

  function ramp(v) {
    const t = Math.max(0, Math.min(1, v));
    if (t < 0.25) return lerpC("#d4d6b0", "#efe3a8", t / 0.25);
    if (t < 0.5) return lerpC("#efe3a8", "#f3d5b0", (t - 0.25) / 0.25);
    if (t < 0.75) return lerpC("#f3d5b0", "#e8c8c4", (t - 0.5) / 0.25);
    return lerpC("#e8c8c4", "#75080e", (t - 0.75) / 0.25);
  }

  function lerpC(a, b, u) {
    const pa = hex(a),
      pb = hex(b);
    return `rgb(${[0, 1, 2]
      .map((i) => Math.round(pa[i] + (pb[i] - pa[i]) * u))
      .join(",")})`;
  }

  function hex(h) {
    const s = h.replace("#", "");
    return [
      parseInt(s.slice(0, 2), 16),
      parseInt(s.slice(2, 4), 16),
      parseInt(s.slice(4, 6), 16),
    ];
  }

  const PROPS = {
    cheque: `<svg width="100" height="64" viewBox="0 0 100 64" fill="none" stroke="${STROKE}" stroke-width="2"><rect x="4" y="6" width="92" height="52" rx="3" fill="#fef0d5"/><text x="50" y="38" text-anchor="middle" font-size="11" fill="${INK}" font-family="Inter,sans-serif" stroke="none">Returned</text></svg>`,
    memo: `<svg width="72" height="90" viewBox="0 0 72 90" fill="none" stroke="${STROKE}" stroke-width="1.8"><rect x="6" y="4" width="60" height="82" rx="2" fill="#fff8ee"/><line x1="14" y1="20" x2="58" y2="20"/><line x1="14" y1="32" x2="58" y2="32"/><text x="36" y="58" text-anchor="middle" font-size="8" fill="${INK}" stroke="none">Bank memo</text></svg>`,
    envelope: `<svg width="88" height="60" viewBox="0 0 88 60" fill="none" stroke="${STROKE}" stroke-width="2"><rect x="4" y="10" width="80" height="44" rx="3" fill="#fef0d5"/><path d="M4 14 L44 38 L84 14"/></svg>`,
    receipt: `<svg width="64" height="80" viewBox="0 0 64 80" fill="none" stroke="${STROKE}" stroke-width="1.6"><rect x="8" y="4" width="48" height="72" rx="2" fill="#fff"/><text x="32" y="44" text-anchor="middle" font-size="7" fill="${INK}" stroke="none">Speed post</text></svg>`,
    pack: `<svg width="80" height="64" viewBox="0 0 80 64" fill="none" stroke="${STROKE}" stroke-width="2"><path d="M8 8 H72 V56 H8 Z" fill="#d4d6b0"/><path d="M8 8 L40 24 L72 8"/><text x="40" y="44" text-anchor="middle" font-size="9" fill="${INK}" stroke="none">First Step</text></svg>`,
    stamp: `<svg width="56" height="64" viewBox="0 0 56 64" fill="none" stroke="${STROKE}" stroke-width="1.8" stroke-dasharray="4 3"><rect x="4" y="4" width="48" height="56" rx="4" fill="#f3d5b0"/><circle cx="28" cy="28" r="12"/><text x="28" y="32" text-anchor="middle" font-size="12" fill="${INK}" stroke="none">₹</text></svg>`,
    summons: `<svg width="70" height="88" viewBox="0 0 70 88" fill="none" stroke="${STROKE}" stroke-width="2"><rect x="6" y="4" width="58" height="80" rx="2" fill="#fef0d5"/><circle cx="52" cy="68" r="10" stroke="${INK}"/><text x="52" y="72" text-anchor="middle" font-size="6" fill="${INK}" stroke="none">seal</text></svg>`,
    slip: `<svg width="60" height="48" viewBox="0 0 60 48" fill="none" stroke="${STROKE}" stroke-width="1.8"><path d="M4 10 L52 6 L56 42 L8 46 Z" fill="#e8c8c4"/><text x="30" y="28" text-anchor="middle" font-size="7" fill="${INK}" stroke="none">Not found</text></svg>`,
  };

  const CHIP_ICONS = {
    advocate: '<path d="M8 2V13M4.5 13H11.5M3 4.5H13M3 4.5L1.6 9H4.4Z"/>',
    bank: '<path d="M2 6.5L8 3L14 6.5M4.5 8V11.5M8 8V11.5M11.5 8V11.5M2.5 13.5H13.5"/>',
    notary: '<path d="M6.6 2.5H9.4V6.5H6.6M4.5 6.5H11.5V10H4.5M3 12.5H13"/>',
    family: '<circle cx="5" cy="5" r="2"/><circle cx="11" cy="5" r="2"/><circle cx="8" cy="9" r="1.5"/><path d="M2 14c0-2 2-3 6-3s6 1 6 3"/>',
    postman: '<rect x="2" y="4" width="12" height="8" rx="1"/><path d="M2 5 L8 9 L14 5"/>',
    staff: '<rect x="4" y="3" width="8" height="10" rx="1"/><path d="M6 2 H10 V4 H6"/>',
    magistrate: '<path d="M4 7 L7 4 L10 7 L7 10Z"/><path d="M9 8 L13 12"/>',
    police: '<path d="M8 2 L13 4 V9 C13 11 11 13 8 14 C5 13 3 11 3 9 V4 Z"/>',
    mediator: '<circle cx="6" cy="8" r="3.5"/><circle cx="10" cy="8" r="3.5"/>',
  };

  function chip(name, label, tone) {
    const path = CHIP_ICONS[name] || CHIP_ICONS.staff;
    return `<span class="chip ${tone || ""}"><svg viewBox="0 0 16 16" fill="none" stroke="${STROKE}" stroke-width="1.2">${path}</svg>${esc(
      label
    )}</span>`;
  }

  function esc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/"/g, "&quot;");
  }

  function frustrationSVG(values, upto, width) {
    const pad = 8;
    const w = width || 480;
    const h = 72;
    const n = values.length;
    const pts = values.map((v, i) => {
      const x = pad + (i / Math.max(1, n - 1)) * (w - pad * 2);
      const y = h - pad - v * (h - pad * 2);
      return [x, y, v];
    });
    let path = `M ${pts[0][0]} ${pts[0][1]}`;
    const drawN = Math.min(upto + 1, pts.length);
    for (let i = 1; i < drawN; i++) path += ` L ${pts[i][0]} ${pts[i][1]}`;
    let segs = "";
    for (let i = 0; i < drawN - 1; i++) {
      segs += `<line x1="${pts[i][0]}" y1="${pts[i][1]}" x2="${pts[i + 1][0]}" y2="${
        pts[i + 1][1]
      }" stroke="${ramp((pts[i][2] + pts[i + 1][2]) / 2)}" stroke-width="8" stroke-linecap="round"/>`;
    }
    let dots = "";
    for (let i = 0; i < drawN; i++) {
      dots += `<circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="5" fill="${ramp(
        pts[i][2]
      )}" stroke="${STROKE}" stroke-width="1.5"/>`;
    }
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${segs}${dots}</svg>`;
  }

  function paperNotes(cQ, aQ, stage) {
    const cq = D.complainant.quotes[stage];
    const aq = D.accused.quotes[stage];
    const cClass = cq.kind === "first-step" ? "first-step" : "";
    const aClass = aq.kind === "first-step" ? "first-step alt" : "alt";
    const cTag = cq.kind === "first-step" ? "With First Step" : "Complainant";
    const aTag = aq.kind === "first-step" ? "With First Step" : "Accused";
    return `<div class="paper-notes">
      <div class="paper-note ${cClass}"><span class="tag">${cTag}</span>${esc(
      cq.text
    )}</div>
      <div class="paper-note ${aClass}"><span class="tag">${aTag}</span>${esc(aq.text)}</div>
    </div>`;
  }

  function timelineHTML(zoomOnly) {
    let html = "";
    if (zoomOnly) {
      html += `<p class="tl-bracket">The part we zoom into</p>`;
    }
    html += '<div class="timeline-row">';
    D.timeline.forEach((label, i) => {
      const filled = i < 5;
      const later = i >= 5;
      const dim = zoomOnly && later ? " later" : "";
      html += `<div class="tl-step"><div class="tl-dot ${
        filled ? "filled" : ""
      }${dim}"></div>${esc(label)}</div>`;
    });
    html += "</div>";
    if (!zoomOnly) {
      html += `<p class="tl-bracket">${esc(D.firstStep.label)} — between “15 days to pay” and “Complaint filed”</p>`;
    }
    return html;
  }

  function sceneOverview() {
    return `
      <section class="scene" data-step="0" data-id="overview">
        <img class="logo-hero brand-illu" src="./assets/brand/logo.svg" alt="Taarikh pe Taarikh"/>
        <h2 class="scene-title">${esc(D.presentation[0].title)}</h2>
        <p class="scene-lead">${esc(D.presentation[0].hint)}</p>
        ${timelineHTML(false)}
        <img class="corner-illu tiny ink-illu" src="./assets/brand/calendar.webp" alt="" aria-hidden="true"/>
        <div class="sticky" style="right:28px;top:200px;transform:rotate(1.5deg)">Hearing dates keep moving</div>
      </section>`;
  }

  function sceneZoom() {
    const cols = D.zoomStages
      .map(
        (t, i) => `<div class="zoom-col"><div class="prop-mini">${
          [PROPS.cheque, PROPS.envelope, PROPS.pack, PROPS.stamp, PROPS.summons][i]
        }</div>${esc(t)}</div>`
      )
      .join("");
    return `
      <section class="scene" data-step="1" data-id="zoom">
        <h2 class="scene-title">${esc(D.presentation[1].title)}</h2>
        <p class="scene-lead">${esc(D.presentation[1].hint)}</p>
        ${timelineHTML(true)}
        <div class="zoom-cols">${cols}</div>
      </section>`;
  }

  function scenePersonas() {
    const neutrals = D.neutral
      .slice(0, 4)
      .map((n) => chip(n.icon, n.label, "mint"))
      .join("");
    return `
      <section class="scene" data-step="2" data-id="personas">
        <h2 class="scene-title">${esc(D.presentation[2].title)}</h2>
        <p class="scene-lead">${esc(D.presentation[2].hint)}</p>
        <p class="action-line">In the middle</p>
        <div class="chips">${neutrals}${chip("mediator", D.neutral[4].label, "mint")}</div>
        <div class="dual scene-stage">
          <div class="persona-block">
            <img class="char ink-illu" src="./${D.complainant.image}" alt=""/>
            <h3>${esc(D.complainant.title)}</h3>
            <div class="chips">${D.complainant.allies.map((a) => chip(a.icon, a.label, "peach")).join("")}</div>
          </div>
          <div class="persona-block">
            <img class="char ink-illu" src="./${D.accused.image}" alt=""/>
            <h3>${esc(D.accused.title)}</h3>
            <div class="chips">${D.accused.allies.map((a) => chip(a.icon, a.label, "lav")).join("")}</div>
          </div>
        </div>
      </section>`;
  }

  function sceneStage(stageIdx, stepNum) {
    const titles = D.presentation[stepNum];
    const cAct = D.complainant.actions[stageIdx];
    const aAct = D.accused.actions[stageIdx];
    const frC = D.complainant.frustration.slice(0, stageIdx + 1);
    const frA = D.accused.frustration.slice(0, stageIdx + 1);
    const accImg =
      stageIdx >= 3
        ? "./assets/constrained_accused.png"
        : "./" + D.accused.image;

    const layouts = [
      {
        props: `<div class="prop" style="left:58%;top:8%">${PROPS.cheque}</div><div class="prop" style="left:72%;top:22%">${PROPS.memo}</div>`,
        chips: chip("bank", "The bank", "peach") + chip("notary", "Notary or typist", "peach"),
        cStyle: "left:4%;bottom:6%",
        aStyle: "right:6%;bottom:8%;opacity:0.55",
        sticky: "",
      },
      {
        props: `<div class="prop" style="left:55%;top:12%">${PROPS.envelope}</div><div class="prop" style="left:70%;top:28%">${PROPS.receipt}</div>`,
        chips: chip("postman", "Postman", "mint") + chip("advocate", "Their advocate", "peach"),
        cStyle: "left:2%;bottom:4%",
        aStyle: "right:2%;bottom:4%",
        sticky: `<div class="sticky" style="left:52%;bottom:18%;transform:rotate(-2deg)">This is where a conversation could start</div>`,
      },
      {
        props: `<div class="prop" style="left:48%;top:0;width:200px"><img class="brand-illu ink-illu" src="./assets/brand/calendar.webp" alt=""/></div><div class="prop" style="left:68%;top:38%">${PROPS.pack}</div>`,
        chips: chip("mediator", "Mediator or Lok Adalat", "mint"),
        cStyle: "left:4%;bottom:2%",
        aStyle: "right:4%;bottom:2%",
        sticky: `<div class="sticky" style="right:8%;top:42%;transform:rotate(-1.5deg)">Nobody uses these 15 days</div>`,
      },
      {
        props: `<div class="prop" style="left:50%;top:0;width:220px"><img class="brand-illu ink-illu" src="./assets/brand/files.webp" alt=""/></div><div class="prop" style="left:68%;top:36%">${PROPS.stamp}</div>`,
        chips: chip("staff", "Court staff", "mint") + chip("magistrate", "Magistrate", "mint"),
        cStyle: "left:2%;bottom:0",
        aStyle: "right:2%;bottom:0",
        sticky: "",
      },
      {
        props: `<div class="prop" style="left:54%;top:14%">${PROPS.summons}</div><div class="prop" style="left:70%;top:32%">${PROPS.slip}</div>`,
        chips: chip("police", "Police", "mint") + chip("postman", "Postman", "mint"),
        cStyle: "left:4%;bottom:4%",
        aStyle: "right:4%;bottom:4%",
        sticky: `<div class="sticky" style="left:54%;bottom:20%;transform:rotate(2deg)">The summons often doesn't reach because the address is old</div>`,
      },
    ];
    const L = layouts[stageIdx];

    return `
      <section class="scene" data-step="${stepNum}" data-id="stage-${stageIdx}" data-stage="${stageIdx}">
        <h2 class="scene-title">${esc(titles.title)}</h2>
        <div class="chips">${L.chips}</div>
        <div class="scene-stage">
          ${L.props}
          <img class="char ink-illu sm" style="${L.cStyle}" src="./${D.complainant.image}" alt=""/>
          <img class="char ink-illu sm" style="${L.aStyle}" src="${accImg}" alt=""/>
          ${L.sticky}
        </div>
        <p class="action-line">${esc(D.complainant.title)}<span>${esc(cAct)}</span></p>
        <p class="action-line">${esc(D.accused.title)}<span>${esc(aAct)}</span></p>
        <div class="fr-wrap">
          <p class="action-line" style="margin:0 0 4px;font-size:12px;color:var(--mute)">Frustration — complainant, then accused</p>
          ${frustrationSVG(frC, frC.length - 1, 440)}
        </div>
        <div class="fr-wrap" style="height:56px;margin-top:-4px">${frustrationSVG(frA, frA.length - 1, 440)}</div>
        ${paperNotes("c", "a", stageIdx)}
      </section>`;
  }

  function sceneFirstStep() {
    return `
      <section class="scene focus" data-step="8" data-id="first-step" data-stage="2">
        <h2 class="scene-title">${esc(D.presentation[8].title)}</h2>
        <p class="scene-lead">Between waiting and filing — a window to talk.</p>
        <div class="first-step-badge">${esc(D.firstStep.label)}</div>
        <div class="scene-stage">
          <div class="prop" style="left:42%;top:0;width:220px"><img class="brand-illu ink-illu" src="./assets/brand/calendar.webp" alt=""/></div>
          <div class="prop" style="left:62%;top:40%">${PROPS.pack}</div>
          <img class="char ink-illu sm" style="left:6%;bottom:0" src="./${D.complainant.image}" alt=""/>
          <img class="char ink-illu sm" style="right:6%;bottom:0" src="./${D.accused.image}" alt=""/>
          <div class="sticky" style="right:10%;top:38%">Nobody uses these 15 days</div>
        </div>
        <div class="chips">${chip("mediator", "Mediator or Lok Adalat", "mint")}</div>
        ${paperNotes("c", "a", 2)}
      </section>`;
  }

  function sceneFinale() {
    const fullC = D.complainant.frustration;
    const fullA = D.accused.frustration;
    return `
      <section class="scene" data-step="9" data-id="finale">
        <h2 class="scene-title">${esc(D.presentation[9].title)}</h2>
        <p class="scene-lead">${esc(D.presentation[9].hint)}</p>
        <p class="action-line">Complainant</p>
        <div class="fr-wrap">${frustrationSVG(fullC, fullC.length - 1, 500)}</div>
        <p class="action-line">Accused</p>
        <div class="fr-wrap">${frustrationSVG(fullA, fullA.length - 1, 500)}</div>
        <div class="legend-mini">
          <div class="bar"></div>
          <span>Calm</span><span style="text-align:right">Very frustrated</span>
          <span>Higher on the line means more frustrated</span>
          <span style="font-style:italic;color:var(--mute)">Illustrative, not measured</span>
        </div>
        <img class="corner-illu ink-illu" src="./assets/brand/files.webp" alt="" aria-hidden="true"/>
      </section>`;
  }

  function buildWorld() {
    let html = '<div class="world" id="world">';
    html += sceneOverview();
    html += sceneZoom();
    html += scenePersonas();
    for (let s = 0; s < 5; s++) html += sceneStage(s, 3 + s);
    html += sceneFirstStep();
    html += sceneFinale();
    html += "</div>";
    return html;
  }

  const viewport = document.getElementById("viewport");
  const worldWrap = document.getElementById("world-wrap");
  worldWrap.innerHTML = buildWorld();
  const world = worldWrap.querySelector(".world");
  const scenes = Array.from(worldWrap.querySelectorAll(".scene"));
  const margin = 56;
  scenes.forEach((el, i) => {
    el.style.left = `${margin}px`;
    el.style.zIndex = i === 0 ? 2 : 1;
  });
  world.style.width = `${margin * 2 + SCENE_W}px`;
  world.style.height = `${SCENE_H + 96}px`;

  let stepIndex = 0;
  let freeExplore = false;
  let cam = { sc: 1, px: 0, py: 0, extraX: 0, extraY: 0 };
  let drag = null;

  function paintCamera() {
    worldWrap.style.transform = `translate(${cam.px + cam.extraX}px, ${cam.py + cam.extraY}px) scale(${cam.sc})`;
  }

  function flyToStep(i, pad) {
    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    const p = pad ?? 52;
    const sc = Math.min((vw - p * 2) / SCENE_W, (vh - p * 2) / SCENE_H, 1.35);
    cam = {
      sc,
      px: (vw - SCENE_W * sc) / 2 - margin * sc,
      py: (vh - SCENE_H * sc) / 2 - 48 * sc,
      extraX: 0,
      extraY: 0,
    };
    paintCamera();
  }

  function highlightStep(i) {
    scenes.forEach((el, j) => {
      const on = j === i;
      el.classList.toggle("focus", on);
      el.classList.toggle("dimmed", false);
      el.style.opacity = on ? 1 : 0;
      el.style.pointerEvents = on ? "auto" : "none";
      el.style.transform = on ? "translateX(0)" : j < i ? "translateX(-36px)" : "translateX(36px)";
      el.style.zIndex = on ? 3 : 1;
    });
  }

  function goStep(i, userNav) {
    stepIndex = Math.max(0, Math.min(D.presentation.length - 1, i));
    if (userNav) freeExplore = false;
    highlightStep(stepIndex);
    flyToStep(stepIndex, stepIndex === 9 ? 40 : 52);
    updateHud();
    document.getElementById("free-tag").classList.toggle("show", freeExplore);
  }

  function focusStage(stage) {
    freeExplore = true;
    const idx = 3 + stage;
    goStep(idx, false);
    freeExplore = true;
    document.getElementById("free-tag").classList.add("show");
    document.getElementById("step-hint").textContent =
      "Exploring freely. Next returns to the guided path.";
  }

  function updateHud() {
    const step = D.presentation[stepIndex];
    document.getElementById("step-title").textContent = step.title;
    if (!freeExplore)
      document.getElementById("step-hint").textContent = step.hint || "";
    document.getElementById("progress").textContent = `${stepIndex + 1} / ${
      D.presentation.length
    }`;
    document.getElementById("btn-back").disabled = stepIndex === 0;
    document.getElementById("btn-next").disabled =
      stepIndex === D.presentation.length - 1;
  }

  scenes.forEach((el) => {
    el.addEventListener("click", () => {
      const s = el.dataset.stage;
      const step = el.dataset.step;
      if (s != null) focusStage(+s);
      else goStep(+step, true);
    });
  });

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
      const factor = e.deltaY > 0 ? 0.94 : 1.06;
      cam.sc = Math.min(1.5, Math.max(0.35, cam.sc * factor));
      paintCamera();
      freeExplore = true;
      document.getElementById("free-tag").classList.add("show");
    },
    { passive: false }
  );

  viewport.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    drag = {
      x: e.clientX,
      y: e.clientY,
      ex: cam.extraX,
      ey: cam.extraY,
    };
    worldWrap.classList.add("dragging");
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener("pointermove", (e) => {
    if (!drag) return;
    cam.extraX = drag.ex + (e.clientX - drag.x);
    cam.extraY = drag.ey + (e.clientY - drag.y);
    paintCamera();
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

  window.addEventListener("resize", () => flyToStep(stepIndex));

  goStep(0, false);
})();