/* Story mode: cheque bounce journey (Section 138). */
(function () {
  const D = window.JOURNEY_DATA;
  if (!D) return;

  const app = document.getElementById("app");
  const storyMain = document.getElementById("story-main");
  const storyTitle = document.getElementById("story-title");
  const storyLead = document.getElementById("story-lead");
  const storyScene = document.getElementById("story-scene");
  const sceneTrack = document.getElementById("scene-track");
  const actorC = document.getElementById("actor-c");
  const actorA = document.getElementById("actor-a");
  const actorCImg = document.getElementById("actor-c-img");
  const actorAImg = document.getElementById("actor-a-img");
  const actorCCap = document.getElementById("actor-c-cap");
  const actorACap = document.getElementById("actor-a-cap");
  const sceneProps = document.getElementById("scene-props");
  const sceneBubbles = document.getElementById("scene-bubbles");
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
    if (v >= 0.66) return getComputedStyle(document.documentElement).getPropertyValue("--fr-red").trim() || "#e33b2f";
    if (v >= 0.33) return getComputedStyle(document.documentElement).getPropertyValue("--fr-yellow").trim() || "#f5c518";
    return getComputedStyle(document.documentElement).getPropertyValue("--fr-green").trim() || "#2fad4a";
  }

  function frustrationSeries(which, viewKey, endIdx, opts) {
    const o = opts || {};
    const src = D[which === "c" ? "complainant" : "accused"].frustration;
    const key = viewKey === "after" ? "after" : "today";
    const out = [];
    for (let i = 0; i <= endIdx && i < STAGE_N; i++) {
      let v = src[key][i];
      if (viewKey === "after" && i >= AFTER_SYNC_FROM && !o.compare) {
        const c = D.complainant.frustration.after[i];
        const a = D.accused.frustration.after[i];
        v = (c + a) / 2;
      }
      out.push(v);
    }
    return out;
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

  function stageLead(st, view) {
    const line = view === "after" ? st.afterLine : st.beforeLine;
    return plain(line || st.whatHappens);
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
    const w = 800;
    const h = compare ? 190 : 200;
    const pad = { l: 48, r: 20, t: 16, b: 36 };
    const innerW = w - pad.l - pad.r;
    const innerH = h - pad.t - pad.b;
    const n = STAGE_N;
    const xAt = (i) => pad.l + (i / Math.max(1, n - 1)) * innerW;
    const yAt = (v) => pad.t + (1 - v) * innerH;

    let html = `<rect width="${w}" height="${h}" fill="#fffaf2" rx="8"/>`;
    html += `<text class="chart-legend-y" x="8" y="${pad.t + 14}">High</text>`;
    html += `<text class="chart-legend-y" x="8" y="${pad.t + innerH}">Low</text>`;
    for (let g = 0; g <= 4; g++) {
      const gy = pad.t + (g / 4) * innerH;
      html += `<line x1="${pad.l}" y1="${gy}" x2="${w - pad.r}" y2="${gy}" stroke="#5c000d18" stroke-width="1"/>`;
    }

    function drawSeries(vals, dash, opacity) {
      if (vals.length < 1) return "";
      let d = "";
      vals.forEach((v, i) => {
        const cmd = i === 0 ? "M" : "L";
        d += `${cmd}${xAt(i)} ${yAt(v)} `;
      });
      let seg = "";
      for (let i = 0; i < vals.length - 1; i++) {
        const mid = (vals[i] + vals[i + 1]) / 2;
        const col = frColor(mid);
        seg += `<path d="M${xAt(i)} ${yAt(vals[i])} L${xAt(i + 1)} ${yAt(vals[i + 1])}" fill="none" stroke="${col}" stroke-width="${compare ? 5 : 6}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"${dash ? ` stroke-dasharray="12 8"` : ""}/>`;
      }
      return seg;
    }

    if (compare) {
      const before = frustrationSeries(which, "before", STAGE_N - 1, { compare: true });
      const after = frustrationSeries(which, "after", STAGE_N - 1, { compare: true });
      html += drawSeries(before, false, 1);
      html += drawSeries(after, true, 0.95);
    } else {
      const vals = frustrationSeries(which, viewKey, endIdx);
      html += drawSeries(vals, viewKey === "after", 1);
      vals.forEach((v, i) => {
        html += `<circle cx="${xAt(i)}" cy="${yAt(v)}" r="7" fill="${frColor(v)}" stroke="#5c000d" stroke-width="2"/>`;
      });
    }

    const labelEnd = compare ? STAGE_N - 1 : endIdx;
    if (labelEnd >= 0) {
      html += `<text x="${xAt(labelEnd)}" y="${h - 6}" text-anchor="middle" font-size="18" font-weight="700" fill="#5c000d">Now</text>`;
    }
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
    sceneBubbles.innerHTML = "";

    const wrap = document.createElement("div");
    wrap.className = "people-intro";
    wrap.innerHTML = `
      <div class="people-card">
        <img src="${bust("./" + D.complainant.image)}" alt="" />
        <h3>${plain(D.complainant.title)}</h3>
        <p>${plain(D.complainant.summary)}</p>
      </div>
      <div class="people-card">
        <img src="${bust("./" + D.accused.image)}" alt="" />
        <h3>${plain(D.accused.title)}</h3>
        <p>${plain(D.accused.summary)}</p>
      </div>`;
    sceneTrack.appendChild(wrap);
  }

  function renderSceneStage(stageIdx) {
    clearPeopleIntro();
    storyScene.classList.remove("is-people");
    actorC.classList.remove("is-hidden");
    actorA.classList.remove("is-hidden");

    actorCImg.src = bust(`./${D.complainant.image}`);
    actorAImg.src = bust(`./${D.accused.image}`);
    actorCCap.textContent = D.complainant.title;
    actorACap.textContent = D.accused.title;

    const t = stageIdx / Math.max(1, STAGE_N - 1);
    const xC = 6 + t * 68;
    const xA = 12 + t * 62;
    actorC.style.left = `${xC}%`;
    actorA.style.left = `${xA}%`;
    actorC.style.top = "4%";
    actorA.style.bottom = "30%";
    actorCCap.textContent = "";
    actorACap.textContent = "";
    sceneProps.style.left = `${xC + 2}%`;

    const arts = iconsForStage(stageIdx, viewMode);
    sceneProps.innerHTML = arts
      .map(
        (a) =>
          `<img class="prop-icon" src="${bust(`./assets/icons/${a.icon}.svg`)}" alt="" title="${plain(a.name)}"/>`
      )
      .join("");

    sceneBubbles.innerHTML = "";
    const st = D.stages[stageIdx];
    if (st.complainantQuote?.text) {
      const b = document.createElement("div");
      b.className = "speech-bubble bubble-c";
      b.textContent = plain(st.complainantQuote.text);
      sceneBubbles.appendChild(b);
    }
    if (st.accusedQuote?.text) {
      const b = document.createElement("div");
      b.className = "speech-bubble bubble-a";
      b.textContent = plain(st.accusedQuote.text);
      sceneBubbles.appendChild(b);
    }
  }

  function renderStep() {
    const step = D.presentation[stepIndex];
    const isPeople = step.id === "people";
    const isCompare = step.id === "compare";
    const stageIdx = step.stage != null ? step.stage : -1;

    app.classList.toggle("step-people", isPeople);
    app.classList.toggle("step-compare", isCompare);
    app.classList.toggle("view-before", viewMode === "before");
    app.classList.toggle("view-after", viewMode === "after");

    viewBefore.classList.toggle("on", viewMode === "before");
    viewAfter.classList.toggle("on", viewMode === "after");

    progressEl.textContent = `${stepIndex + 1} of ${D.presentation.length}`;
    btnBack.disabled = stepIndex === 0 || transitionLock;
    btnNext.disabled = stepIndex === D.presentation.length - 1 || transitionLock;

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
        "Same case, two futures. Solid lines are before. Dashed lines are after First Step.";
      storyScene.classList.remove("is-people");
      interventionBanner.classList.add("is-hidden");
      storyCharts.style.display = "none";
      compareWrap.classList.remove("is-hidden");
      renderChart(chartCompareC, "c", viewMode, STAGE_N - 1, true);
      renderChart(chartCompareA, "a", viewMode, STAGE_N - 1, true);
    } else {
      const st = D.stages[stageIdx];
      storyTitle.textContent = stageTitle(stageIdx, viewMode);
      storyLead.textContent = stageLead(st, viewMode);
      renderSceneStage(stageIdx);
      storyCharts.style.display = "";
      compareWrap.classList.add("is-hidden");
      renderChart(chartC, "c", viewMode, stageIdx, false);
      renderChart(chartA, "a", viewMode, stageIdx, false);
      const inv = viewMode === "after" && INTERVENTION_LINES[stageIdx];
      if (inv) {
        interventionBanner.textContent = `What we add here: ${inv}`;
        interventionBanner.classList.remove("is-hidden");
      } else {
        interventionBanner.classList.add("is-hidden");
      }
    }
    writeUrl();
  }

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
    }, 320);
  }

  function setView(mode) {
    if (mode === viewMode || transitionLock) return;
    viewMode = mode;
    storyMain.classList.add("is-fading");
    window.setTimeout(() => {
      renderStep();
      storyMain.classList.remove("is-fading");
    }, 280);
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