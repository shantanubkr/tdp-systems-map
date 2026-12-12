/** Camera pan/zoom, ported from the root systems map canvas (flyTo / fit). */
window.JourneyCamera = function (rootEl, worldEl, worldSize, inset) {
  const DEFAULT_MS = 860;
  const DEFAULT_PAD = 56;
  const MAX_K = 1.55;
  const MAX_SOLO = 3.2;

  let state = { x: 0, y: 0, k: 0.05 };
  let anim = 0;
  let hold = null;
  let onTick = null;

  function view() {
    const r = rootEl.getBoundingClientRect();
    const ins = inset || {};
    const L = ins.left ?? 0;
    const T = ins.top ?? 0;
    const R = ins.right ?? 0;
    const B = ins.bottom ?? 0;
    return {
      vw: Math.max(80, r.width - L - R),
      vh: Math.max(80, r.height - T - B),
      L,
      T,
    };
  }

  function scaleFor(box, pad) {
    const { vw, vh } = view();
    return Math.min(
      (vw - pad * 2) / Math.max(1, box.w),
      (vh - pad * 2) / Math.max(1, box.h)
    );
  }

  function targetForBox(box, k) {
    const { L, T, vw, vh } = view();
    return {
      k,
      x: L + vw / 2 - (box.x + box.w / 2) * k,
      y: T + vh / 2 - (box.y + box.h / 2) * k,
    };
  }

  function targetForPoint(cx, cy, k) {
    const { L, T, vw, vh } = view();
    return {
      k,
      x: L + vw / 2 - cx * k,
      y: T + vh / 2 - cy * k,
    };
  }

  function clampScale(k, solo) {
    const cap = solo ? MAX_SOLO : MAX_K;
    return Math.min(k, cap);
  }

  function apply(s) {
    state = s;
    worldEl.style.transform = `translate(${s.x}px, ${s.y}px) scale(${s.k})`;
  }

  function easeInOutQuad(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function flyTo(target, durationMs, tick) {
    cancelAnimationFrame(anim);
    const from = { ...state };
    const dur = durationMs ?? DEFAULT_MS;
    if (dur <= 0 || from.k <= 0) {
      apply(target);
      tick?.(1);
      return;
    }
    const t0 = performance.now();
    onTick = tick;
    function step(now) {
      const u = Math.min(1, (now - t0) / dur);
      const e = easeInOutQuad(u);
      const k =
        Math.exp(
          Math.log(Math.max(0.001, from.k)) +
            (Math.log(Math.max(0.001, target.k)) - Math.log(Math.max(0.001, from.k))) * e
        );
      apply({
        k,
        x: from.x + (target.x - from.x) * e,
        y: from.y + (target.y - from.y) * e,
      });
      onTick?.(e);
      if (u < 1) anim = requestAnimationFrame(step);
      else onTick = null;
    }
    anim = requestAnimationFrame(step);
  }

  function flyToBox(box, pad, ms, solo, tick) {
    hold = { mode: "box", box, pad, solo: !!solo };
    const k = clampScale(scaleFor(box, pad ?? DEFAULT_PAD), solo);
    flyTo(targetForBox(box, k), ms, tick);
  }

  /** Center a world point with explicit scale (stage zoom). */
  function flyToCenter(cx, cy, k, ms, tick) {
    hold = { mode: "center", cx, cy, k };
    const kk = clampScale(k, true);
    flyTo(targetForPoint(cx, cy, kk), ms, tick);
  }

  function fit(ms) {
    const box = { x: 0, y: 0, w: worldSize.w, h: worldSize.h };
    flyToBox(box, 30, ms ?? 600, false);
  }

  function resize() {
    if (!hold) return;
    if (hold.mode === "center") {
      flyToCenter(hold.cx, hold.cy, hold.k, 0);
    } else if (hold.box) {
      flyToBox(hold.box, hold.pad, 0, hold.solo);
    }
  }

  function getState() {
    return { ...state };
  }

  function setState(s) {
    apply(s);
  }

  function stop() {
    cancelAnimationFrame(anim);
    hold = null;
    onTick = null;
  }

  return { flyToBox, flyToCenter, fit, resize, getState, setState, stop, view };
};