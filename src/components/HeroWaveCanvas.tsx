import { useEffect, useRef } from 'react';
import { useTheme } from '@/hooks/use-theme';

interface TokenSprite {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

interface WaveParticle {
  row: number;
  u: number;
  slopeOffset: number;
  speed: number;
  size: number;
  phase: number;
  twinkleSpeed: number;
  brightness: number;
  isCrest: boolean;
  tone: 'peach' | 'violet' | 'white';
}

interface WaveGlyph {
  row: number;
  u: number;
  slopeOffset: number;
  speed: number;
  scale: number;
  phase: number;
  tokenIdx: number;
  toneIdx: number;
  alpha: number;
}

const CODE_TOKENS = [
  'C#',
  '.NET',
  'async',
  'await',
  '=>',
  '{ }',
  'API',
  '200 OK',
  'LINQ',
  'EF Core',
  'SQL',
  'JSON',
  '::',
  '</>',
  'Azure',
  'REST',
  'GET',
  '0x4F',
  'update()',
  '[ ]',
];

function createTokenSprites(isDark: boolean): TokenSprite[][] {
  const palettes = isDark
    ? ['rgba(255, 224, 194, 0.95)', 'rgba(206, 174, 255, 0.92)', 'rgba(255, 246, 236, 0.95)']
    : ['rgba(92, 54, 38, 0.85)', 'rgba(176, 86, 48, 0.85)', 'rgba(55, 42, 34, 0.85)'];

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const fontSize = 11;
  const font = `500 ${fontSize}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;

  return palettes.map((color) =>
    CODE_TOKENS.map((token) => {
      const off = document.createElement('canvas');
      const ctx = off.getContext('2d');
      if (!ctx) return { canvas: off, width: 24, height: 14 };

      ctx.font = font;
      const metrics = ctx.measureText(token);
      const padX = 4;
      const w = Math.ceil(metrics.width + padX * 2);
      const h = 16;

      off.width = Math.ceil(w * dpr);
      off.height = Math.ceil(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = font;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = color;
      ctx.fillText(token, padX, h / 2);

      return { canvas: off, width: w, height: h };
    }),
  );
}

// Deterministic pseudo-random generator so wave particle layout stays balanced across reloads
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HeroWaveCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isNarrow = window.innerWidth < 768;

    const ROWS = isNarrow ? 20 : 28;
    const COLS = isNarrow ? 42 : 64;
    const PARTICLE_COUNT = isNarrow ? 180 : 360;
    const GLYPH_COUNT = isNarrow ? 55 : 115;

    const rand = mulberry32(20261214);

    const particles: WaveParticle[] = Array.from({ length: PARTICLE_COUNT }, () => {
      const isCrest = rand() < 0.24;
      const tonePick = rand();
      return {
        row: Math.floor(rand() * (ROWS - 1)) + 1,
        u: rand(),
        slopeOffset: isCrest ? (rand() - 0.5) * 4 : rand() * 34,
        speed: 0.005 + rand() * 0.011,
        size: isCrest ? 1.1 + rand() * 1.9 : 0.6 + rand() * 1.35,
        phase: rand() * Math.PI * 2,
        twinkleSpeed: 1.2 + rand() * 2.4,
        brightness: isCrest ? 0.65 + rand() * 0.35 : 0.25 + rand() * 0.55,
        isCrest,
        tone: tonePick < 0.42 ? 'peach' : tonePick < 0.78 ? 'violet' : 'white',
      };
    });

    const glyphs: WaveGlyph[] = Array.from({ length: GLYPH_COUNT }, () => ({
      row: Math.floor(2 + rand() * (ROWS - 3)),
      u: rand(),
      slopeOffset: 4 + rand() * 26,
      speed: 0.004 + rand() * 0.009,
      scale: 0.72 + rand() * 0.35,
      phase: rand() * Math.PI * 2,
      tokenIdx: Math.floor(rand() * CODE_TOKENS.length),
      toneIdx: Math.floor(rand() * 3),
      alpha: 0.25 + rand() * 0.5,
    }));

    const particlesByRow: WaveParticle[][] = Array.from({ length: ROWS }, () => []);
    for (const p of particles) particlesByRow[p.row].push(p);

    const glyphsByRow: WaveGlyph[][] = Array.from({ length: ROWS }, () => []);
    for (const g of glyphs) glyphsByRow[g.row].push(g);

    const tokenSprites = createTokenSprites(isDark);

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const pointer = { x: 0.5, y: 0.6, targetX: 0.5, targetY: 0.6, active: 0, targetActive: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      pointer.targetX = (e.clientX - rect.left) / rect.width;
      pointer.targetY = (e.clientY - rect.top) / rect.height;
      pointer.targetActive = 1;
    };

    const handlePointerLeave = () => {
      pointer.targetActive = 0;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('resize', resize);

    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    observer.observe(canvas);

    const rowPointsX = new Float32Array(COLS + 1);
    const rowPointsY = new Float32Array(COLS + 1);

    const computeWaveY = (nx: number, z: number, time: number) => {
      const zCurve = Math.pow(z, 1.42);
      const baseY = height * (0.28 + zCurve * 0.72);
      const ampScale = (0.38 + z * 0.78) * Math.min(height * 0.24, 155);

      // Multi-octave rolling swells creating dramatic peaks & valleys like ocean ridges
      const swellA = Math.sin(nx * 5.2 + time * 0.55 + z * 2.1);
      const swellB = Math.cos(nx * 8.6 - time * 0.38 + z * 3.4) * 0.52;
      const swellC = Math.sin(nx * 14.5 + time * 0.75 - z * 4.2) * 0.22;
      const envelope = 0.72 + 0.28 * Math.sin(nx * Math.PI);

      let pointerLift = 0;
      if (pointer.active > 0.01) {
        const dx = nx - pointer.x;
        const dy = 0.28 + zCurve * 0.72 - pointer.y;
        const distSq = dx * dx + dy * dy * 1.8;
        pointerLift = Math.exp(-distSq * 14) * pointer.active * 28 * (0.35 + z * 0.65);
      }

      const elevation = (swellA + swellB + swellC) * 0.58 * ampScale * envelope + pointerLift;
      return baseY - elevation;
    };

    let raf = 0;
    let time = 1.4;
    let lastNow = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      if (isVisible || prefersReduced) {
        if (!prefersReduced) {
          time += dt * 0.55;
        }

        pointer.x += (pointer.targetX - pointer.x) * 0.06;
        pointer.y += (pointer.targetY - pointer.y) * 0.06;
        pointer.active += (pointer.targetActive - pointer.active) * 0.06;

        ctx.clearRect(0, 0, width, height);

        // 1. Atmospheric Horizon Glow (cool violet left + warm peach/amber right)
        const warmGlow = ctx.createRadialGradient(
          width * 0.67,
          height * 0.34,
          0,
          width * 0.67,
          height * 0.34,
          Math.max(width * 0.48, 320),
        );
        if (isDark) {
          warmGlow.addColorStop(0, 'rgba(255, 198, 146, 0.34)');
          warmGlow.addColorStop(0.38, 'rgba(225, 128, 86, 0.14)');
          warmGlow.addColorStop(1, 'rgba(225, 128, 86, 0)');
        } else {
          warmGlow.addColorStop(0, 'rgba(232, 146, 98, 0.22)');
          warmGlow.addColorStop(0.45, 'rgba(232, 168, 122, 0.08)');
          warmGlow.addColorStop(1, 'rgba(232, 168, 122, 0)');
        }
        ctx.fillStyle = warmGlow;
        ctx.fillRect(0, 0, width, height);

        const coolGlow = ctx.createRadialGradient(
          width * 0.22,
          height * 0.38,
          0,
          width * 0.22,
          height * 0.38,
          Math.max(width * 0.44, 280),
        );
        if (isDark) {
          coolGlow.addColorStop(0, 'rgba(155, 108, 248, 0.24)');
          coolGlow.addColorStop(0.45, 'rgba(105, 68, 192, 0.09)');
          coolGlow.addColorStop(1, 'rgba(105, 68, 192, 0)');
        } else {
          coolGlow.addColorStop(0, 'rgba(182, 140, 118, 0.14)');
          coolGlow.addColorStop(0.5, 'rgba(182, 140, 118, 0)');
        }
        ctx.fillStyle = coolGlow;
        ctx.fillRect(0, 0, width, height);

        // 2. Back-to-Front Painter's Algorithm Contour Rows
        for (let r = 0; r < ROWS; r++) {
          const z = r / (ROWS - 1);
          let minY = height;

          for (let c = 0; c <= COLS; c++) {
            const u = c / COLS;
            const x = (u * 1.08 - 0.04) * width;
            const y = computeWaveY(u, z, time);
            rowPointsX[c] = x;
            rowPointsY[c] = y;
            if (y < minY) minY = y;
          }

          // Build smooth quadratic Bezier contour path
          ctx.beginPath();
          ctx.moveTo(rowPointsX[0], rowPointsY[0]);
          for (let c = 1; c < COLS; c++) {
            const mx = (rowPointsX[c] + rowPointsX[c + 1]) * 0.5;
            const my = (rowPointsY[c] + rowPointsY[c + 1]) * 0.5;
            ctx.quadraticCurveTo(rowPointsX[c], rowPointsY[c], mx, my);
          }
          ctx.lineTo(rowPointsX[COLS], rowPointsY[COLS]);

          // Fill underneath to occlude background rows
          ctx.save();
          ctx.lineTo(width + 20, height + 20);
          ctx.lineTo(-20, height + 20);
          ctx.closePath();

          const fillGrad = ctx.createLinearGradient(0, minY, 0, Math.min(height, minY + height * 0.42));
          if (isDark) {
            const topAlpha = 0.72 + z * 0.24;
            fillGrad.addColorStop(0, `rgba(26, 17, 34, ${topAlpha})`);
            fillGrad.addColorStop(0.35, 'rgba(14, 10, 21, 0.96)');
            fillGrad.addColorStop(1, 'rgba(8, 6, 13, 0.99)');
          } else {
            const topAlpha = 0.75 + z * 0.2;
            fillGrad.addColorStop(0, `rgba(246, 238, 228, ${topAlpha})`);
            fillGrad.addColorStop(0.5, 'rgba(249, 244, 237, 0.96)');
            fillGrad.addColorStop(1, 'rgba(251, 247, 242, 0.99)');
          }
          ctx.fillStyle = fillGrad;
          ctx.fill();
          ctx.restore();

          // Re-trace just the top contour ridge for glow + crisp line
          ctx.beginPath();
          ctx.moveTo(rowPointsX[0], rowPointsY[0]);
          for (let c = 1; c < COLS; c++) {
            const mx = (rowPointsX[c] + rowPointsX[c + 1]) * 0.5;
            const my = (rowPointsY[c] + rowPointsY[c + 1]) * 0.5;
            ctx.quadraticCurveTo(rowPointsX[c], rowPointsY[c], mx, my);
          }
          ctx.lineTo(rowPointsX[COLS], rowPointsY[COLS]);

          const ridgeGrad = ctx.createLinearGradient(0, 0, width, 0);
          const ridgeAlpha = 0.16 + Math.pow(z, 1.3) * 0.68;

          if (isDark) {
            ridgeGrad.addColorStop(0, `rgba(182, 134, 255, ${ridgeAlpha * 0.85})`);
            ridgeGrad.addColorStop(0.38, `rgba(224, 176, 238, ${ridgeAlpha * 0.9})`);
            ridgeGrad.addColorStop(0.68, `rgba(255, 212, 172, ${ridgeAlpha})`);
            ridgeGrad.addColorStop(1, `rgba(255, 184, 136, ${ridgeAlpha * 0.85})`);
          } else {
            ridgeGrad.addColorStop(0, `rgba(165, 112, 90, ${ridgeAlpha * 0.55})`);
            ridgeGrad.addColorStop(0.5, `rgba(205, 114, 74, ${ridgeAlpha * 0.65})`);
            ridgeGrad.addColorStop(1, `rgba(195, 138, 72, ${ridgeAlpha * 0.55})`);
          }

          // Soft atmospheric bloom along ridge
          if (z > 0.25) {
            ctx.strokeStyle = ridgeGrad;
            ctx.lineWidth = 3.5 + z * 4.5;
            ctx.globalAlpha = isDark ? 0.16 + z * 0.16 : 0.08 + z * 0.08;
            ctx.stroke();
          }

          // Crisp luminous contour line
          ctx.globalAlpha = 1;
          ctx.strokeStyle = ridgeGrad;
          ctx.lineWidth = 0.8 + z * 1.15;
          ctx.stroke();

          // 3. Per-row Code Glyphs (naturally occluded by closer wave rows)
          const rowGlyphs = glyphsByRow[r];
          for (let i = 0; i < rowGlyphs.length; i++) {
            const g = rowGlyphs[i];
            const u = (g.u + time * g.speed) % 1;
            const colFloat = u * COLS;
            const colIdx = Math.min(COLS - 1, Math.max(0, Math.floor(colFloat)));
            const frac = colFloat - colIdx;

            const px = rowPointsX[colIdx] + (rowPointsX[colIdx + 1] - rowPointsX[colIdx]) * frac;
            const py = rowPointsY[colIdx] + (rowPointsY[colIdx + 1] - rowPointsY[colIdx]) * frac + g.slopeOffset * (0.45 + z * 0.75);

            const dx = rowPointsX[colIdx + 1] - rowPointsX[colIdx];
            const dy = rowPointsY[colIdx + 1] - rowPointsY[colIdx];
            const angle = Math.atan2(dy, dx);

            const sprite = tokenSprites[g.toneIdx][g.tokenIdx];
            const depthScale = (0.62 + z * 0.58) * g.scale;
            const shimmer = 0.72 + 0.28 * Math.sin(time * 2.1 + g.phase);

            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(angle);
            ctx.globalAlpha = g.alpha * (0.3 + z * 0.7) * shimmer;
            ctx.drawImage(
              sprite.canvas,
              (-sprite.width * depthScale) / 2,
              (-sprite.height * depthScale) / 2,
              sprite.width * depthScale,
              sprite.height * depthScale,
            );
            ctx.restore();
          }

          // 4. Per-row Shimmering Particles & Crest Sparkles
          const rowParticles = particlesByRow[r];
          for (let i = 0; i < rowParticles.length; i++) {
            const p = rowParticles[i];
            const u = (p.u + time * p.speed) % 1;
            const colFloat = u * COLS;
            const colIdx = Math.min(COLS - 1, Math.max(0, Math.floor(colFloat)));
            const frac = colFloat - colIdx;

            const px = rowPointsX[colIdx] + (rowPointsX[colIdx + 1] - rowPointsX[colIdx]) * frac;
            const py = rowPointsY[colIdx] + (rowPointsY[colIdx + 1] - rowPointsY[colIdx]) * frac + p.slopeOffset * (0.4 + z * 0.8);

            const twinkle = 0.5 + 0.5 * Math.sin(time * p.twinkleSpeed + p.phase);
            const alpha = p.brightness * (0.28 + z * 0.72) * (0.45 + 0.55 * twinkle);
            const radius = p.size * (0.55 + z * 0.65);

            let rgb = '255, 240, 224';
            if (isDark) {
              if (p.tone === 'peach') rgb = '255, 206, 162';
              else if (p.tone === 'violet') rgb = '204, 166, 255';
            } else {
              if (p.tone === 'peach') rgb = '202, 102, 58';
              else if (p.tone === 'violet') rgb = '136, 98, 82';
              else rgb = '82, 58, 44';
            }

            if (p.isCrest && z > 0.35) {
              ctx.fillStyle = `rgba(${rgb}, ${alpha * 0.28})`;
              ctx.beginPath();
              ctx.arc(px, py, radius * 3.2, 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
            ctx.beginPath();
            ctx.arc(px, py, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        ctx.globalAlpha = 1;
      }

      if (!prefersReduced) {
        raf = requestAnimationFrame(drawFrame);
      }
    };

    if (prefersReduced) {
      drawFrame(performance.now());
    } else {
      raf = requestAnimationFrame(drawFrame);
    }

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('resize', resize);
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] min-h-[380px] w-full select-none"
      style={{
        maskImage:
          'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.65) 18%, black 38%, black 88%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.65) 18%, black 38%, black 88%, transparent 100%)',
      }}
    />
  );
};

export default HeroWaveCanvas;
