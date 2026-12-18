import React, { useEffect, useRef } from 'react';

export default function HeroCanvas({ blueprintMode }) {
  const canvasRef = useRef(null);
  const bpRef = useRef(blueprintMode);

  useEffect(() => {
    bpRef.current = blueprintMode;
  }, [blueprintMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let w = 0;
    let h = 0;
    let particles = [];

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      const count = Math.min(55, Math.floor(w / 28));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -0.2 - Math.random() * 0.5,
        size: Math.random() * 2 + 0.7,
        isSpark: Math.random() > 0.55,
        alpha: Math.random() * 0.6 + 0.25
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      const isBp = bpRef.current;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = isBp
          ? `rgba(56, 189, 248, ${p.alpha})`
          : p.isSpark
            ? `rgba(250, 204, 21, ${p.alpha})`
            : `rgba(14, 165, 233, ${p.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = isBp
              ? `rgba(56, 189, 248, ${(1 - dist / 110) * 0.22})`
              : `rgba(14, 165, 233, ${(1 - dist / 110) * 0.1})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 z-[2]" />;
}
