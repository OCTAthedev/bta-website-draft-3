'use client';

import { useEffect, useRef } from 'react';

export type AsciiShape = 'sphere' | 'prism' | 'rings';

interface AsciiObjectCanvasProps {
  shape: AsciiShape;
  mini?: boolean;
  className?: string;
}

const RAMP = ' .:-=+*#%@';

/**
 * `bta-draft-3` Proposal 02 · Despre Note 05 (`14:730` & `14:781`):
 * Real-time rotating 3D-shaded ASCII art renderer at 24fps (pauses offscreen, static under reduced motion).
 * - `sphere` (Magicianul): smooth Lambert + specular lit 3D sphere with orbiting light.
 * - `prism` (Înțeleptul): faceted 3D octahedron crystal rotating smoothly.
 * - `rings` (Creatorul): 3D torus / interlocked construction ring rotating in space.
 */
export function AsciiObjectCanvas({
  shape,
  mini = false,
  className = '',
}: AsciiObjectCanvasProps) {
  const preRef = useRef<HTMLPreElement | null>(null);
  const shapeRef = useRef<AsciiShape>(shape);
  shapeRef.current = shape;

  useEffect(() => {
    const pre = preRef.current;
    if (!pre) return;

    const cols = mini ? 30 : 48;
    const rows = mini ? 15 : 23;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let visible = true;
    let angle = 0.6;

    const render = (a: number) => {
      const s = shapeRef.current;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const cosB = Math.cos(a * 0.65);
      const sinB = Math.sin(a * 0.65);

      const lightX = Math.cos(a * 0.8) * 0.65 - 0.35;
      const lightY = -0.55;
      const lightZ = 0.78;
      const lLen = Math.hypot(lightX, lightY, lightZ) || 1;
      const lx = lightX / lLen;
      const ly = lightY / lLen;
      const lz = lightZ / lLen;

      const lines: string[] = [];

      if (s === 'sphere') {
        for (let r = 0; r < rows; r++) {
          let line = '';
          const y = ((r + 0.5) / rows) * 2 - 1;
          for (let c = 0; c < cols; c++) {
            const x = (((c + 0.5) / cols) * 2 - 1) * 1.12;
            const d2 = x * x + y * y;
            if (d2 <= 0.88) {
              const z = Math.sqrt(Math.max(0, 0.88 - d2));
              // Rotate normal slightly for gentle swirl texture
              const rx = x * cosA + z * sinA;
              const rz = -x * sinA + z * cosA;
              const dot = Math.max(0, (x * lx + y * ly + z * lz) / 0.94);
              const swirl = Math.sin(rx * 5.2 + y * 3.8 + rz * 2.2) * 0.08;
              const lum = Math.max(0.05, Math.min(0.99, Math.pow(dot, 1.15) + swirl + 0.08));
              line += RAMP[Math.floor(lum * (RAMP.length - 1))];
            } else {
              line += ' ';
            }
          }
          lines.push(line);
        }
      } else if (s === 'prism') {
        // 3D Octahedron / Diamond Crystal ray-tested against rotated L1 norm (|x|+|y|+|z| <= R)
        for (let r = 0; r < rows; r++) {
          let line = '';
          const sy = ((r + 0.5) / rows) * 2 - 1;
          for (let c = 0; c < cols; c++) {
            const sx = (((c + 0.5) / cols) * 2 - 1) * 1.12;
            let hit = false;
            let lum = 0;
            for (let t = 1.4; t >= -1.4; t -= 0.09) {
              // Rotate ray sample point into crystal local space
              const x1 = sx * cosA - t * sinA;
              const z1 = sx * sinA + t * cosA;
              const y2 = sy * cosB - z1 * sinB;
              const z2 = sy * sinB + z1 * cosB;
              if (Math.abs(x1) + Math.abs(y2) * 1.15 + Math.abs(z2) <= 1.02) {
                // Facet normal = sign of (x1, y2, z2)
                const nxL = x1 >= 0 ? 1 : -1;
                const nyL = y2 >= 0 ? 1.15 : -1.15;
                const nzL = z2 >= 0 ? 1 : -1;
                // Rotate normal back to camera space
                const ny1 = nyL * cosB + nzL * sinB;
                const nz1 = -nyL * sinB + nzL * cosB;
                const nxW = nxL * cosA + nz1 * sinA;
                const nzW = -nxL * sinA + nz1 * cosA;
                const nLen = Math.hypot(nxW, ny1, nzW) || 1;
                const dot = Math.max(0.08, (nxW * lx + ny1 * ly + nzW * lz) / nLen);
                lum = Math.min(0.99, dot * 0.92 + 0.1);
                hit = true;
                break;
              }
            }
            line += hit ? RAMP[Math.floor(lum * (RAMP.length - 1))] : ' ';
          }
          lines.push(line);
        }
      } else {
        // 3D Interlocked Torus Ring (Creatorul) rendered cleanly via z-buffer projection
        const buf = new Array<string>(cols * rows).fill(' ');
        const zBuf = new Float32Array(cols * rows).fill(-99);
        const R1 = 0.54;
        const R2 = 0.24;

        for (let theta = 0; theta < Math.PI * 2; theta += 0.14) {
          const ct = Math.cos(theta);
          const st = Math.sin(theta);
          for (let phi = 0; phi < Math.PI * 2; phi += 0.07) {
            const cp = Math.cos(phi);
            const sp = Math.sin(phi);

            const cx = R1 + R2 * ct;
            const cy = R2 * st;

            const x0 = cx * cp;
            const y0 = cy;
            const z0 = cx * sp;

            // Rotate torus in 3D
            const y1 = y0 * cosB - z0 * sinB;
            const z1 = y0 * sinB + z0 * cosB;
            const x2 = x0 * cosA + z1 * sinA;
            const z2 = -x0 * sinA + z1 * cosA;

            const nx0 = ct * cp;
            const ny0 = st;
            const nz0 = ct * sp;
            const ny1 = ny0 * cosB - nz0 * sinB;
            const nz1 = ny0 * sinB + nz0 * cosB;
            const nx2 = nx0 * cosA + nz1 * sinA;
            const nz2 = -nx0 * sinA + nz1 * cosA;

            const ooz = 1 / (2.25 - z2);
            const xp = Math.floor(cols * 0.5 + x2 * ooz * cols * 0.95);
            const yp = Math.floor(rows * 0.5 + y1 * ooz * rows * 1.05);

            if (xp >= 0 && xp < cols && yp >= 0 && yp < rows) {
              const idx = yp * cols + xp;
              if (ooz > zBuf[idx]) {
                zBuf[idx] = ooz;
                const dot = Math.max(0.08, nx2 * lx + ny1 * ly + nz2 * lz);
                const lum = Math.min(0.99, dot * 0.95 + 0.08);
                buf[idx] = RAMP[Math.floor(lum * (RAMP.length - 1))];
              }
            }
          }
        }

        for (let r = 0; r < rows; r++) {
          lines.push(buf.slice(r * cols, (r + 1) * cols).join(''));
        }
      }

      pre.textContent = lines.join('\n');
    };

    render(angle);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.01 }
    );
    io.observe(pre);

    let rafId = 0;
    let last = performance.now();
    const FRAME_MS = 1000 / 24;

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      if (reduced || !visible || document.hidden) return;
      if (now - last < FRAME_MS) return;
      const dt = Math.min((now - last) / 1000, 0.06);
      last = now;
      angle += dt * 0.95;
      render(angle);
    };

    if (!reduced) {
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
    };
  }, [mini, shape]);

  return (
    <pre
      ref={preRef}
      aria-hidden="true"
      className={`select-none font-mono font-bold leading-[1.08] tracking-tight text-[#f3e6c4]/90 ${
        mini ? 'text-[5.5px]' : 'text-[9px] sm:text-[11px]'
      } ${className}`}
    />
  );
}
