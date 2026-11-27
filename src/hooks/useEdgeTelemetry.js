import { useEffect, useRef, useState, useCallback } from 'react';

const clamp = (val, min, max) => Math.min(max, Math.max(min, val));

export function useEdgeTelemetry({
  workspaceRef,
  tauBaseDemoSec = 25,
  densityScore = 1.3,
  failedAttempts = 0,
  paused = false,
  onAutoThreshold,
}) {
  const [metrics, setMetrics] = useState({
    activeDwellSec: 0,
    tortuosity: 1.0,
    hoverTension: 0,
    hoverZone: 'Idle / Scanning',
    scrollFlips: 0,
    sDwell: 0,
    sCursor: 0,
    sScroll: 0,
    sAttempt: 0,
    frictionScore: 0,
    rawEventCount: 0,
    isWindowFocused: true,
    isSimulating: false,
  });

  // Mutable high-frequency refs kept strictly in volatile client RAM
  const pointerBufRef = useRef([]); // { x, y, t, isDense, zoneLabel }
  const scrollBufRef = useRef([]); // { dir, t }
  const lastScrollYRef = useRef(0);
  const lastMouseSampleRef = useRef(0);
  const lastActivityRef = useRef(Date.now());
  const activeDwellMsRef = useRef(0);
  const rawEventCountRef = useRef(0);
  const hoverStartRef = useRef(null);
  const hoverAnchorRef = useRef(null);
  const simulatedBoostRef = useRef(0);
  const autoFiredRef = useRef(false);
  const simTimerRef = useRef(null);

  const failedAttemptsRef = useRef(failedAttempts);
  failedAttemptsRef.current = failedAttempts;

  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  const onAutoThresholdRef = useRef(onAutoThreshold);
  onAutoThresholdRef.current = onAutoThreshold;

  const resetTelemetry = useCallback(() => {
    if (simTimerRef.current) {
      clearInterval(simTimerRef.current);
      simTimerRef.current = null;
    }
    pointerBufRef.current = [];
    scrollBufRef.current = [];
    activeDwellMsRef.current = 0;
    rawEventCountRef.current = 0;
    hoverStartRef.current = null;
    hoverAnchorRef.current = null;
    simulatedBoostRef.current = 0;
    autoFiredRef.current = false;
    lastActivityRef.current = Date.now();
    setMetrics({
      activeDwellSec: 0,
      tortuosity: 1.0,
      hoverTension: 0,
      hoverZone: 'Normal Flow',
      scrollFlips: 0,
      sDwell: 0,
      sCursor: 0,
      sScroll: 0,
      sAttempt: 0,
      frictionScore: 0,
      rawEventCount: 0,
      isWindowFocused: true,
      isSimulating: false,
    });
  }, []);

  const simulateStruggle = useCallback(() => {
    if (simTimerRef.current) clearInterval(simTimerRef.current);
    const el = workspaceRef.current;
    const denseEl = el?.querySelector('[data-dense="true"]');
    const wsRect = el?.getBoundingClientRect();
    const targetRect = denseEl?.getBoundingClientRect();

    const cx = targetRect && wsRect ? targetRect.left - wsRect.left + targetRect.width * 0.45 : 340;
    const cy = targetRect && wsRect ? targetRect.top - wsRect.top + targetRect.height * 0.48 : 240;

    let step = 0;
    setMetrics((m) => ({ ...m, isSimulating: true }));

    simTimerRef.current = setInterval(() => {
      step += 1;
      const now = Date.now();
      lastActivityRef.current = now;

      // Synthetic erratic circling path inside the dense block so the live canvas trail animates dramatically
      const angle = step * 0.95;
      const radius = 26 + (step % 4) * 10;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle * 1.4) * (radius * 0.65);

      pointerBufRef.current.push({
        x,
        y,
        t: now,
        isDense: true,
        zoneLabel: 'Dense Concept Block (Hesitation)',
      });
      rawEventCountRef.current += 3;

      if (step % 4 === 0) {
        scrollBufRef.current.push({ dir: step % 8 === 0 ? 1 : -1, t: now });
        rawEventCountRef.current += 1;
      }

      activeDwellMsRef.current += 1400;
      simulatedBoostRef.current = Math.min(0.45, step * 0.025);

      if (step >= 22) {
        clearInterval(simTimerRef.current);
        simTimerRef.current = null;
        setMetrics((m) => ({ ...m, isSimulating: false }));
      }
    }, 70);
  }, [workspaceRef]);

  // Attach real DOM mouse & scroll listeners
  useEffect(() => {
    const el = workspaceRef.current;
    if (!el) return undefined;

    const handleMouseMove = (e) => {
      const now = Date.now();
      lastActivityRef.current = now;
      if (now - lastMouseSampleRef.current < 45) return; // ~20 Hz edge throttle
      lastMouseSampleRef.current = now;

      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;

      const denseNode = e.target?.closest?.('[data-dense="true"]');
      const isDense = Boolean(denseNode);
      const zoneLabel = denseNode?.getAttribute('data-zone-label') || (isDense ? 'Dense Content Block' : 'Workspace');

      pointerBufRef.current.push({ x, y, t: now, isDense, zoneLabel });
      rawEventCountRef.current += 1;

      // Track localized micro-hover on dense block
      if (isDense) {
        if (!hoverAnchorRef.current) {
          hoverAnchorRef.current = { x, y };
          hoverStartRef.current = now;
        } else {
          const dist = Math.hypot(x - hoverAnchorRef.current.x, y - hoverAnchorRef.current.y);
          if (dist > 75) {
            hoverAnchorRef.current = { x, y };
            hoverStartRef.current = now;
          }
        }
      } else {
        hoverAnchorRef.current = null;
        hoverStartRef.current = null;
      }
    };

    const handleScroll = (scrollTop) => {
      const now = Date.now();
      lastActivityRef.current = now;
      const delta = scrollTop - lastScrollYRef.current;
      if (Math.abs(delta) < 12) return;
      const dir = delta > 0 ? 1 : -1;
      lastScrollYRef.current = scrollTop;
      scrollBufRef.current.push({ dir, t: now });
      rawEventCountRef.current += 1;
    };

    const onElScroll = () => handleScroll(el.scrollTop);
    const onWinScroll = () => handleScroll(window.scrollY);
    const onKeyDown = () => {
      lastActivityRef.current = Date.now();
      rawEventCountRef.current += 1;
    };

    el.addEventListener('mousemove', handleMouseMove, { passive: true });
    el.addEventListener('scroll', onElScroll, { passive: true });
    window.addEventListener('scroll', onWinScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });

    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('scroll', onElScroll);
      window.removeEventListener('scroll', onWinScroll);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [workspaceRef]);

  // Core 250ms edge telemetry aggregator
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const visible = !document.hidden;
      const recentlyActive = now - lastActivityRef.current < 60000;

      if (visible && recentlyActive && !pausedRef.current) {
        activeDwellMsRef.current += 250;
      }

      // Prune sliding windows (10s)
      pointerBufRef.current = pointerBufRef.current.filter((p) => now - p.t <= 10000);
      scrollBufRef.current = scrollBufRef.current.filter((s) => now - s.t <= 10000);

      // Decay simulated boost gently over time
      if (simulatedBoostRef.current > 0 && !simTimerRef.current) {
        simulatedBoostRef.current = Math.max(0, simulatedBoostRef.current - 0.004);
      }

      // 1. Cursor Tortuosity over last 5s
      const recentPtr = pointerBufRef.current.filter((p) => now - p.t <= 5000);
      let pathLen = 0;
      for (let i = 1; i < recentPtr.length; i++) {
        pathLen += Math.hypot(recentPtr[i].x - recentPtr[i - 1].x, recentPtr[i].y - recentPtr[i - 1].y);
      }
      let netDisp = 0;
      if (recentPtr.length >= 2) {
        const first = recentPtr[0];
        const last = recentPtr[recentPtr.length - 1];
        netDisp = Math.hypot(last.x - first.x, last.y - first.y);
      }
      const tortuosity = pathLen > 110 ? clamp(pathLen / Math.max(netDisp, 25), 1.0, 9.5) : 1.0;

      // Dense micro-hover tension
      let hoverTension = 0;
      if (hoverStartRef.current) {
        const hoverSec = (now - hoverStartRef.current) / 1000;
        hoverTension = clamp((hoverSec - 2.5) / 6.0, 0, 1);
      }
      const lastPt = recentPtr[recentPtr.length - 1];
      const hoverZone = lastPt?.isDense ? lastPt.zoneLabel : 'Normal Flow';

      const sCursor = clamp((tortuosity - 1.5) / 3.5 + hoverTension * 0.5 + simulatedBoostRef.current * 0.6, 0, 1);

      // 2. Scroll thrashing (direction flips in 10s)
      let flips = 0;
      for (let i = 1; i < scrollBufRef.current.length; i++) {
        if (scrollBufRef.current[i].dir !== scrollBufRef.current[i - 1].dir) {
          flips += 1;
        }
      }
      const sScroll = clamp(flips / 4, 0, 1);

      // 3. Active Dwell Excess
      const activeDwellSec = activeDwellMsRef.current / 1000;
      const dwellOverrun = Math.max(0, (activeDwellSec - tauBaseDemoSec) / tauBaseDemoSec);
      const sDwell = clamp(dwellOverrun * densityScore, 0, 1);

      // 4. Failed Attempt Friction
      const sAttempt = clamp(failedAttemptsRef.current / 3, 0, 1);

      // 5. Composite Friction F(t)
      const frictionScore = clamp(
        0.35 * sDwell + 0.25 * sCursor + 0.2 * sScroll + 0.2 * sAttempt + simulatedBoostRef.current * 0.35,
        0,
        1
      );

      setMetrics((prev) => ({
        ...prev,
        activeDwellSec: Number(activeDwellSec.toFixed(1)),
        tortuosity: Number(tortuosity.toFixed(2)),
        hoverTension: Number(hoverTension.toFixed(2)),
        hoverZone,
        scrollFlips: flips,
        sDwell: Number(sDwell.toFixed(2)),
        sCursor: Number(sCursor.toFixed(2)),
        sScroll: Number(sScroll.toFixed(2)),
        sAttempt: Number(sAttempt.toFixed(2)),
        frictionScore: Number(frictionScore.toFixed(2)),
        rawEventCount: rawEventCountRef.current,
        isWindowFocused: visible,
      }));

      if (frictionScore >= 0.7 && !autoFiredRef.current && !pausedRef.current) {
        autoFiredRef.current = true;
        onAutoThresholdRef.current?.({
          frictionScore,
          failedAttempts: failedAttemptsRef.current,
          hoverTension,
          scrollFlips: flips,
        });
      }
    }, 250);

    return () => clearInterval(interval);
  }, [tauBaseDemoSec, densityScore]);

  return {
    metrics,
    pointerBufRef,
    resetTelemetry,
    simulateStruggle,
    allowAutoTriggerAgain: () => {
      autoFiredRef.current = false;
    },
  };
}
