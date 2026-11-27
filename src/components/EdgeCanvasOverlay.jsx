import React, { useEffect, useRef } from 'react';

export function EdgeCanvasOverlay({ workspaceRef, pointerBufRef, metrics, enabled }) {
  const canvasRef = useRef(null);
  const metricsRef = useRef(metrics);
  metricsRef.current = metrics;

  useEffect(() => {
    if (!enabled) return undefined;
    const canvas = canvasRef.current;
    const ws = workspaceRef.current;
    if (!canvas || !ws) return undefined;

    const ctx = canvas.getContext('2d');
    let rafId;

    const resize = () => {
      const rect = ws.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(ws);

    const getStrokeColor = (f) => {
      if (f >= 0.7) return { rgb: '244, 63, 94', hex: '#F43F5E' }; // Rose
      if (f >= 0.4) return { rgb: '245, 158, 11', hex: '#F59E0B' }; // Amber
      return { rgb: '56, 189, 248', hex: '#38BDF8' }; // Cyan
    };

    const render = () => {
      const rect = ws.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      const now = Date.now();
      const pts = (pointerBufRef.current || []).filter((p) => now - p.t <= 3200);
      const { frictionScore, tortuosity, hoverTension } = metricsRef.current;
      const col = getStrokeColor(frictionScore);

      // 1. Draw smooth fading cursor ribbon trail
      if (pts.length >= 2) {
        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1];
          const p1 = pts[i];
          const age = (now - p1.t) / 3200;
          const alpha = Math.max(0, (1 - age) * 0.8);

          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(${col.rgb}, ${alpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(1.2, (1 - age) * 4.5);
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      // 2. Draw pulsing dwell radar rings when cursor is active inside workspace
      const latest = pts[pts.length - 1];
      if (latest && now - latest.t < 2400) {
        const pulse = (Math.sin(now / 260) + 1) / 2;
        const baseRadius = latest.isDense ? 18 + hoverTension * 16 : 11;

        ctx.beginPath();
        ctx.arc(latest.x, latest.y, baseRadius + pulse * 10, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${col.rgb}, ${latest.isDense ? 0.55 : 0.3})`;
        ctx.lineWidth = latest.isDense ? 2 : 1.2;
        ctx.stroke();

        if (latest.isDense) {
          ctx.beginPath();
          ctx.arc(latest.x, latest.y, baseRadius + 14 + pulse * 12, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${col.rgb}, 0.22)`;
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        // Core dot
        ctx.beginPath();
        ctx.arc(latest.x, latest.y, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = col.hex;
        ctx.fill();

        // 3. Sleek floating edge telemetry micro-tag beside cursor
        const label = `EDGE LOCAL · Tortuosity ${tortuosity.toFixed(1)}x · F(t) ${frictionScore.toFixed(2)}`;
        ctx.font = '600 10.5px "JetBrains Mono", monospace';
        const textW = ctx.measureText(label).width;
        const boxW = textW + 16;
        const boxH = 22;

        let bx = latest.x + 16;
        let by = latest.y - 28;
        if (bx + boxW > rect.width - 10) bx = latest.x - boxW - 14;
        if (by < 10) by = latest.y + 16;

        ctx.fillStyle = 'rgba(7, 19, 36, 0.88)';
        ctx.strokeStyle = `rgba(${col.rgb}, 0.65)`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(bx, by, boxW, boxH, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#F1F5F9';
        ctx.fillText(label, bx + 8, by + 14.5);
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [enabled, workspaceRef, pointerBufRef]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-20 h-full w-full rounded-2xl"
      aria-hidden="true"
    />
  );
}
