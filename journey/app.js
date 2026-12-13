/* Story mode: cheque bounce journey (Section 138). */
(function () {
  const D = window.JOURNEY_DATA;
  if (!D) return;

  const PERSONA = {
    c: { name: "Confused complainant", role: D.complainant.title },
    a: { name: "Uncertain accused", role: D.accused.title },
  };

  const app = document.getElementById("app");
  const storyMain = document.getElementById("story-main");
  const storyTitle = document.getElementById("story-title");
  const storyLead = document.getElementById("story-lead");
  const sceneRow = document.getElementById("scene-row");
  const storyScene = document.getElementById("story-scene");
  const sceneTrack = document.getElementById("scene-track");
  const chaosLayer = document.getElementById("chaos-layer");
  const stageVisual = document.getElementById("stage-visual");
  const quoteRail = document.getElementById("quote-rail");
  const quoteBelow = document.getElementById("quote-below");
  const actorC = document.getElementById("actor-c");
  const actorA = document.getElementById("actor-a");
  const actorCImg = document.getElementById("actor-c-img");
  const actorAImg = document.getElementById("actor-a-img");
  const sceneProps = document.getElementById("scene-props");
  const interventionBanner = document.getElementById("intervention-banner");
  const storyCharts = document.getElementById("story-charts");
  const compareWrap = document.getElementById("compare-wrap");
  const chartC = document.getElementById("chart-c");
  const chartA = document.getElementById("chart-a");
  const chartCompareC = document.getElementById("chart-compare-c");
  const chartCompareA = document.getElementById("chart-compare-a");
  const progressEl = document.getElementById("progress");
  const btnBack = document.getElementById("btn-back");
  const btnNext = document.getElementById("btn-next");
  const viewBefore = document.getElementById("view-before");
  const viewAfter = document.getElementById("view-after");

  const STAGE_N = D.stages.length;
  const AFTER_SYNC_FROM = 2;
  const STAGE_X_SHORT = [
    "Cheque",
    "Notice",
    "15 days",
    "Complaint",
    "Summons",
    "Bail",
    "Hearings",
    "End",
  ];
  const INTERVENTION_LINES = {
    1: "Demand notice with First Step pack",
    2: "Settlement Companion, QR response and Cost of delay sheet",
    3: "Mediator or Lok Adalat",
    4: "Early settlement",
  };

  const bust = (p) => `${p}?v=${window.JOURNEY_BUILD || "1"}`;

  let stepIndex = 0;
  let viewMode = "before";
  let transitionLock = false;

  function plain(text) {
    if (!text) return "";
    return String(text)
      .replace(/\u2013/g, ", ")
      .replace(/\u2014/g, ", ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function frColor(v) {
    if (v >= 0.66) return "#e5383b";
    if (v >= 0.33) return "#f7c531";
    return "#22b35a";
  }

  function frAt(which, viewKey, i, compare) {
    const key = viewKey === "after" ? "after" : "today";
    const person = which === "c" ? D.complainant : D.accused;
    let v = person.frustration[key][i];
    if (viewKey === "after" && i >= AFTER_SYNC_FROM && !compare) {
      const c = D.complainant.frustration.after[i];
      const a = D.accused.frustration.after[i];
      v = (c + a) / 2;
    }
    return v;
  }

  function fullSeries(which, viewKey, compare) {
    return Array.from({ length: STAGE_N }, (_, i) => frAt(which, viewKey, i, compare));
  }

  function stageTitle(stageIdx, view) {
    if (view === "after" && D.afterGreyStages.includes(stageIdx)) {
      return D.afterStageNames[stageIdx] || D.stages[stageIdx].name;
    }
    if (view === "after" && D.afterStageNames[stageIdx] && stageIdx <= 4) {
      return D.afterStageNames[stageIdx];
    }
    return D.stages[stageIdx].name;
  }

  function stageLead(st, view, stageIdx) {
    if (view === "after") {
      return plain(st.afterLine);
    }
    const base = plain(st.beforeLine || st.whatHappens);
    if (stageIdx >= 5) {
      return `${base} Dates keep slipping and costs grow.`;
    }
    if (stageIdx === 4) {
      return `${base} The first court date is still ahead.`;
    }
    if (stageIdx === 3) {
      return `${base} Another trip to court begins.`;
    }
    if (stageIdx === 2) {
      return base.replace(/\.\s*The 15 days pass with little happening\.?/i, ".").trim();
    }
    return base;
  }

  function parseStepFromUrl() {
    const n = parseInt(new URLSearchParams(location.search).get("step") || "1", 10);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(D.presentation.length - 1, n - 1));
  }

  function writeUrl() {
    const u = new URL(location.href);
    u.searchParams.set("step", String(stepIndex + 1));
    if (viewMode === "after") u.searchParams.set("view", "after");
    else u.searchParams.delete("view");
    history.replaceState(null, "", u);
  }

  function iconsForStage(i, view) {
    const st = D.stages[i];
    if (view !== "after") return st.artefacts || [];
    if (D.afterGreyStages.includes(i)) return st.artefacts || [];
    if (i === 0) return st.artefacts || [];
    if (i === 1) {
      return [
        { name: "Demand notice", icon: "notice" },
        { name: "First Step pack", icon: "first_step_pack" },
      ];
    }
    return st.artefacts || [];
  }

  function renderChart(svg, which, viewKey, endIdx, compare) {
    const w = 900;
    const h = compare ? 300 : 196;
    const pad = compare
      ? { l: 52, r: 18, t: 14, b: 52 }
      : { l: 50, r: 14, t: 14, b: 38 };
    const innerW = w - pad.l - pad.r;
    const innerH = h - pad.t - pad.b;
    const xAt = (i) => pad.l + (i / Math.max(1, STAGE_N - 1)) * innerW;
    const yAt = (v) => pad.t + (1 - v) * innerH;
    const labelY = compare ? h - 12 : h - 4;
    const axisFs = compare ? 20 : 28;
    const nowFs = 26;

    let html = `<rect width="${w}" height="${h}" fill="#fffdf9" rx="8"/>`;
    html += `<text class="chart-legend-y" x="8" y="${pad.t + axisFs - 4}" font-size="${axisFs}">High</text>`;
    html += `<text class="chart-legend-y" x="8" y="${pad.t + innerH - 2}" font-size="${axisFs}">Low</text>`;
    for (let g = 0; g <= 4; g++) {
      const gy = pad.t + (g / 4) * innerH;
      html += `<line x1="${pad.l}" y1="${gy}" x2="${w - pad.r}" y2="${gy}" stroke="#6b00121a" stroke-width="1.5"/>`;
    }

    function segmentPaths(vals, dash, baseOpacity, fadeAfter, strokeW) {
      let out = "";
      for (let i = 0; i < vals.length - 1; i++) {
        const op = fadeAfter && i >= endIdx ? baseOpacity * 0.2 : baseOpacity;
        const mid = (vals[i] + vals[i + 1]) / 2;
        const col = frColor(mid);
        const sw = strokeW;
        const dashAttr = dash ? ` stroke-dasharray="14 9"` : "";
        out += `<path d="M${xAt(i)} ${yAt(vals[i])} L${xAt(i + 1)} ${yAt(vals[i + 1])}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" opacity="${op}"${dashAttr}/>`;
      }
      return out;
    }

    if (compare) {
      const before = fullSeries(which, "before", true);
      const after = fullSeries(which, "after", true);
      html += segmentPaths(before, false, 1, false, 7);
      html += segmentPaths(after, true, 0.95, false, 7);
      STAGE_X_SHORT.forEach((lab, i) => {
        const x = xAt(i);
        html += `<text x="${x}" y="${labelY}" text-anchor="middle" font-size="${axisFs}" font-weight="700" fill="#6b0012">${lab}</text>`;
      });
    } else {
      const today = fullSeries(which, "today", false);
      const mainKey = viewKey === "after" ? "after" : "today";
      const main = fullSeries(which, mainKey, false);
      if (viewKey === "after") {
        html += segmentPaths(today, false, 0.22, false, 5);
      }
      html += segmentPaths(main, viewKey === "after", 1, true, 7);
      const cur = main[Math.min(endIdx, STAGE_N - 1)];
      const cx = xAt(endIdx);
      const cy = yAt(cur);
      html += `<circle cx="${cx}" cy="${cy}" r="20" fill="none" stroke="${frColor(cur)}" stroke-width="3" opacity="0.45"/>`;
      html += `<circle cx="${cx}" cy="${cy}" r="12" fill="${frColor(cur)}" stroke="#6b0012" stroke-width="3"/>`;
      html += `<text x="${cx}" y="${labelY}" text-anchor="middle" font-size="${nowFs}" font-weight="700" fill="#6b0012">Now</text>`;
    }

    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
    svg.innerHTML = html;
  }

  function clearPeopleIntro() {
    sceneTrack.querySelectorAll(".people-intro").forEach((el) => el.remove());
  }

  function renderPeopleStep() {
    clearPeopleIntro();
    storyScene.classList.add("is-people");
    actorC.classList.add("is-hidden");
    actorA.classList.add("is-hidden");
    sceneProps.innerHTML = "";
    chaosLayer.classList.add("is-hidden");
    quoteRail.classList.add("is-hidden");
    quoteBelow.classList.add("is-hidden");
    sceneRow.classList.remove("quotes-below");

    const wrap = document.createElement("div");
    wrap.className = "people-intro";
    wrap.innerHTML = `
      <div class="people-card">
        <p class="people-name">${plain(PERSONA.c.name)}</p>
        <p class="people-role">${plain(PERSONA.c.role)}</p>
        <p class="people-line">${plain(D.complainant.summary)}</p>
        <img src="${bust("./" + D.complainant.image)}" alt="" />
      </div>
      <div class="people-card">
        <p class="people-name">${plain(PERSONA.a.name)}</p>
        <p class="people-role">${plain(PERSONA.a.role)}</p>
        <p class="people-line">${plain(D.accused.summary)}</p>
        <img src="${bust("./" + D.accused.image)}" alt="" />
      </div>`;
    sceneTrack.appendChild(wrap);
  }

  function renderChaos(stageIdx) {
    if (viewMode !== "before" || stageIdx < 3) {
      chaosLayer.classList.add("is-hidden");
      chaosLayer.innerHTML = "";
      return;
    }
    chaosLayer.classList.remove("is-hidden");
    const labels = [];
    if (stageIdx >= 3) labels.push("Another trip to court");
    if (stageIdx >= 4) labels.push("Costs pile up");
    if (stageIdx >= 5) labels.push("Waiting at court");
    if (stageIdx >= 6) labels.push("Next date, again");
    chaosLayer.innerHTML = labels
      .map((t) => `<span class="chaos-chip">${plain(t)}</span>`)
      .join("");
  }

  function quoteCardsHtml(items) {
    return items
      .map(
        (item) =>
          `<div class="quote-card"><p class="quote-who">${item.who}</p><p class="quote-text">${item.text}</p></div>`
      )
      .join("");
  }

  function renderQuoteRail(st) {
    quoteRail.innerHTML = "";
    quoteBelow.innerHTML = "";
    quoteRail.classList.add("is-hidden");
    quoteBelow.classList.add("is-hidden");
    sceneRow.classList.remove("quotes-below");
    app.classList.remove("has-quotes-below");

    const items = [];
    if (st.complainantQuote?.text) {
      items.push({ who: plain(PERSONA.c.role), text: plain(st.complainantQuote.text) });
    }
    if (st.accusedQuote?.text) {
      items.push({
        who: plain(st.accusedQuote.speaker?.split(",")[0] || "Accused's lawyer"),
        text: plain(st.accusedQuote.text),
      });
    }
    if (!items.length) return;

    const totalChars = items.reduce((n, i) => n + i.text.length, 0);
    const useBelow = items.length > 1 || totalChars > 140;

    if (useBelow) {
      sceneRow.classList.add("quotes-below");
      app.classList.add("has-quotes-below");
      quoteBelow.classList.remove("is-hidden");
      quoteBelow.innerHTML = quoteCardsHtml(items);
    } else {
      quoteRail.classList.remove("is-hidden");
      quoteRail.innerHTML = quoteCardsHtml(items);
    }
  }

  function renderSceneStage(stageIdx) {
    clearPeopleIntro();
    storyScene.classList.remove("is-people");
    actorC.classList.remove("is-hidden");
    actorA.classList.remove("is-hidden");

    actorCImg.src = bust(`./${D.complainant.image}`);
    actorAImg.src = bust(`./${D.accused.image}`);
    actorCImg.alt = PERSONA.c.name;
    actorAImg.alt = PERSONA.a.name;

    const walk = stageIdx / Math.max(1, STAGE_N - 1);
    const xC = 16 + walk * 28;
    const xA = 56 + walk * 26;
    actorC.style.left = `${xC}%`;
    actorA.style.left = `${xA}%`;
    actorC.style.transform = "translateX(-50%)";
    actorA.style.transform = "translateX(-50%)";
    const mid = (xC + xA) / 2;
    sceneProps.style.left = `${mid}%`;
    sceneProps.style.transform = "translateX(-50%)";

    const arts = iconsForStage(stageIdx, viewMode);
    sceneProps.innerHTML = arts
      .map(
        (a) =>
          `<img class="prop-icon" src="${bust(`./assets/icons/${a.icon}.svg`)}" alt="${plain(a.name)}" title="${plain(a.name)}"/>`
      )
      .join("");

    renderChaos(stageIdx);
    renderQuoteRail(D.stages[stageIdx]);
  }

  function fitStageLayout() {
    if (!app.classList.contains("step-stage") || storyScene.classList.contains("is-people")) {
      return;
    }
    const sceneH = storyScene.clientHeight;
    if (sceneH < 80) return;
    const quote = app.classList.contains("has-quotes-below");
    const tight = quote && app.classList.contains("has-intervention");
    const target = quote ? 200 : 240;
    const floor = tight ? 178 : quote ? 180 : 200;
    const scale = tight ? 0.52 : 0.58;
    const imgH = Math.min(target, Math.max(floor, Math.floor(sceneH * scale)));
    actorCImg.style.height = `${imgH}px`;
    actorAImg.style.height = `${imgH}px`;
    const propPct = Math.min(46, 20 + (imgH / sceneH) * 42);
    sceneProps.style.bottom = `${propPct}%`;
  }

  function renderStep() {
    const step = D.presentation[stepIndex];
    const isPeople = step.id === "people";
    const isCompare = step.id === "compare";
    const stageIdx = step.stage != null ? step.stage : -1;
    const isStage = !isPeople && !isCompare && stageIdx >= 0;

    app.classList.toggle("step-people", isPeople);
    app.classList.toggle("step-compare", isCompare);
    app.classList.toggle("step-stage", isStage);
    app.classList.toggle("view-before", viewMode === "before");
    app.classList.toggle("view-after", viewMode === "after");
    sceneRow.classList.toggle("is-people-only", isPeople);

    viewBefore.classList.toggle("on", viewMode === "before");
    viewAfter.classList.toggle("on", viewMode === "after");

    progressEl.textContent = `${stepIndex + 1} of ${D.presentation.length}`;
    btnBack.disabled = stepIndex === 0 || transitionLock;
    btnNext.disabled = stepIndex === D.presentation.length - 1 || transitionLock;

    if (stageVisual) {
      stageVisual.classList.toggle("is-hidden", isCompare);
    }

    if (isPeople) {
      storyTitle.textContent = plain(step.title);
      storyLead.textContent =
        "Two ordinary people get pulled into a cheque bounce case. Here is who they are.";
      renderPeopleStep();
      interventionBanner.classList.add("is-hidden");
      storyCharts.style.display = "none";
      compareWrap.classList.add("is-hidden");
    } else if (isCompare) {
      storyTitle.textContent = plain(step.title);
      storyLead.textContent =
        "Solid lines are before. Dashed lines are after First Step.";
      storyScene.classList.remove("is-people");
      interventionBanner.classList.add("is-hidden");
      quoteRail.classList.add("is-hidden");
      chaosLayer.classList.add("is-hidden");
      storyCharts.style.display = "none";
      compareWrap.classList.remove("is-hidden");
      compareWrap.querySelectorAll(".compare-charts .chart-label").forEach((el, i) => {
        el.textContent = plain(i === 0 ? PERSONA.c.name : PERSONA.a.name);
      });
      renderChart(chartCompareC, "c", viewMode, STAGE_N - 1, true);
      renderChart(chartCompareA, "a", viewMode, STAGE_N - 1, true);
    } else {
      const st = D.stages[stageIdx];
      storyTitle.textContent = stageTitle(stageIdx, viewMode);
      storyLead.textContent = stageLead(st, viewMode, stageIdx);
      renderSceneStage(stageIdx);
      storyCharts.style.display = "grid";
      compareWrap.classList.add("is-hidden");
      document.getElementById("chart-label-c").textContent = plain(PERSONA.c.name);
      document.getElementById("chart-label-a").textContent = plain(PERSONA.a.name);
      renderChart(chartC, "c", viewMode, stageIdx, false);
      renderChart(chartA, "a", viewMode, stageIdx, false);
      const inv = viewMode === "after" && INTERVENTION_LINES[stageIdx];
      if (inv) {
        interventionBanner.textContent = `What we add here: ${inv}`;
        interventionBanner.classList.remove("is-hidden");
      } else {
        interventionBanner.classList.add("is-hidden");
      }
      app.classList.toggle(
        "has-intervention",
        !interventionBanner.classList.contains("is-hidden")
      );
      requestAnimationFrame(fitStageLayout);
    }
    writeUrl();
  }

  window.addEventListener("resize", () => requestAnimationFrame(fitStageLayout));

  function goStep(nextIndex) {
    if (transitionLock) return;
    const i = Math.max(0, Math.min(D.presentation.length - 1, nextIndex));
    if (i === stepIndex) return;
    transitionLock = true;
    storyMain.classList.add("is-fading");
    window.setTimeout(() => {
      stepIndex = i;
      renderStep();
      storyMain.classList.remove("is-fading");
      transitionLock = false;
      btnBack.disabled = stepIndex === 0;
      btnNext.disabled = stepIndex === D.presentation.length - 1;
    }, 300);
  }

  function setView(mode) {
    if (mode === viewMode || transitionLock) return;
    viewMode = mode;
    storyMain.classList.add("is-fading");
    window.setTimeout(() => {
      renderStep();
      storyMain.classList.remove("is-fading");
    }, 260);
  }

  btnBack.addEventListener("click", () => goStep(stepIndex - 1));
  btnNext.addEventListener("click", () => goStep(stepIndex + 1));
  viewBefore.addEventListener("click", () => setView("before"));
  viewAfter.addEventListener("click", () => setView("after"));

  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") goStep(stepIndex - 1);
    if (e.key === "ArrowRight") goStep(stepIndex + 1);
  });

  const urlView = new URLSearchParams(location.search).get("view");
  if (urlView === "after") viewMode = "after";
  stepIndex = parseStepFromUrl();
  renderStep();
})();