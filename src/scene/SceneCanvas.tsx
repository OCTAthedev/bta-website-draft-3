'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { HeaderSurface, useSceneStore } from '@/store/useSceneStore';
import { createStudioEnvironment } from './studioEnv';
import { createHeroGlassScene } from './objects/HeroGlassScene';
import { createChromeRingsObject } from './objects/ChromeRingsObject';
import { createGlassPrismObject } from './objects/GlassPrismObject';
import { createNeonRingObject } from './objects/NeonRingObject';

gsap.registerPlugin(ScrollTrigger);

const VALID_SURFACES = new Set<HeaderSurface>([
  'carbon',
  'navy',
  'cream',
  'lime',
  'orange',
  'white',
]);

/**
 * Single Persistent WebGL 2 Canvas mounted once at RootLayout:
 * - Strictly 1 WebGL context across all 6 routes (iOS Safari Jetsam safe).
 * - Unified gsap.ticker clock driving Lenis (`autoRaf: false`, `syncTouch: false`),
 *   ScrollTrigger, Hero Option A optical refraction (`HeroGlassScene`), and anchored 3D models.
 * - True 0-draw-call GPU sleep whenever no 3D object intersects the viewport.
 */
export function SceneCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    useSceneStore.getState().setReducedMotion(reducedMotion);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    // Anchored 3D overlay scene (1 Three.js unit == 1 CSS pixel at Z=0)
    const overlayScene = new THREE.Scene();
    const envTex = createStudioEnvironment(renderer);
    overlayScene.environment = envTex;

    const overlayCamera = new THREE.PerspectiveCamera(38, 1, 10, 4000);
    const ambient = new THREE.AmbientLight('#F2F6FF', 0.65);
    const keyLight = new THREE.DirectionalLight('#FFFFFF', 2.4);
    keyLight.position.set(420, 520, 620);
    const limeRim = new THREE.PointLight('#C6FE33', 1.4, 1600);
    limeRim.position.set(500, 260, 260);
    const coolFill = new THREE.PointLight('#9FC5FF', 1.1, 1500);
    coolFill.position.set(-460, -240, 260);
    overlayScene.add(ambient, keyLight, limeRim, coolFill);

    let warmedUp = false;
    const warmUp = () => {
      if (warmedUp) return;
      warmedUp = true;
      const compile = (
        renderer as THREE.WebGLRenderer & {
          compileAsync?: (s: THREE.Scene, c: THREE.Camera) => Promise<void>;
        }
      ).compileAsync;

      const heroTargets = heroGlass.getCompileTargets();
      if (typeof compile === 'function') {
        Promise.all([
          compile.call(renderer, heroTargets.scene, heroTargets.camera).catch(() => {}),
          compile.call(renderer, overlayScene, overlayCamera).catch(() => {}),
        ]).finally(() => {
          useSceneStore.getState().setPreloaderReady(true);
        });
      } else {
        renderer.compile(heroTargets.scene, heroTargets.camera);
        renderer.compile(overlayScene, overlayCamera);
        useSceneStore.getState().setPreloaderReady(true);
      }
    };

    const heroGlass = createHeroGlassScene(renderer, warmUp);
    const chromeRings = createChromeRingsObject();
    const glassPrism = createGlassPrismObject();
    const neonRing = createNeonRingObject();
    overlayScene.add(chromeRings.group, glassPrism.group, neonRing.group);

    const syncViewport = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, w <= 768 ? 1.5 : 2.0);

      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);

      overlayCamera.aspect = w / h;
      const fovRad = THREE.MathUtils.degToRad(overlayCamera.fov);
      overlayCamera.position.set(0, 0, h / (2 * Math.tan(fovRad * 0.5)));
      overlayCamera.updateProjectionMatrix();

      heroGlass.resize(w, h, dpr);
      useSceneStore.getState().setViewport(w, h);
    };

    syncViewport();
    window.addEventListener('resize', syncViewport, { passive: true });

    // Redraw FBO headline cleanly once webfont finishes loading + refresh waterfall stops
    if (document.fonts) {
      document.fonts.ready.then(() => {
        heroGlass.redrawHeadline();
        heroGlass.refreshStops();
      }).catch(() => {});
    }

    const onRefreshWaterfall = () => heroGlass.refreshStops();
    ScrollTrigger.addEventListener('refresh', onRefreshWaterfall);
    window.addEventListener('bta-refresh-waterfall', onRefreshWaterfall);

    let ptrX = 0;
    let ptrY = 0;
    const onPointerMove = (e: PointerEvent) => {
      ptrX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      ptrY = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      useSceneStore.getState().setGpuPaused(true);
    };
    const onContextRestored = () => {
      useSceneStore.getState().setGpuPaused(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    // Unified single-clock Lenis + GSAP ScrollTrigger (Figma Global Spec: lerp 0.08, 1.2s ease)
    ScrollTrigger.config({ ignoreMobileResize: true });
    const lenis = new Lenis({
      autoRaf: false,
      syncTouch: false,
      smoothWheel: !reducedMotion,
      lerp: 0.08,
    });

    // Cubic-bezier(0.76, 0, 0.24, 1) easeInOutQuart/Quint feel matching Figma Global Spec
    const figmaEase = (t: number) =>
      t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

    useSceneStore.getState().setLenis({
      stop: () => lenis.stop(),
      start: () => lenis.start(),
      scrollTo: (target, opts) => {
        lenis.scrollTo(target, {
          immediate: opts?.immediate ?? reducedMotion,
          offset: opts?.offset ?? 0,
          duration: 1.2,
          easing: figmaEase,
        });
      },
    });

    lenis.on(
      'scroll',
      (instance: { scroll: number; velocity: number; progress: number }) => {
        useSceneStore
          .getState()
          .setScroll(instance.scroll, instance.velocity, instance.progress);
        ScrollTrigger.update();
      }
    );

    gsap.ticker.lagSmoothing(0);

    let prevTime = performance.now();
    let wasRendering = false;

    const onTick = (timeSec: number) => {
      if (document.hidden) return;
      lenis.raf(timeSec * 1000);

      const now = performance.now();
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;

      const st = useSceneStore.getState();
      if (st.gpuPaused) return;

      const liveY = window.scrollY;
      if (Math.abs(liveY - st.scrollY) > 0.5) {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        st.setScroll(liveY, st.scrollVelocity, liveY / maxScroll);
      }

      const isHome = pathnameRef.current === '/';
      const heroDrew = heroGlass.updateAndRender(renderer, dt, ptrX, ptrY, isHome);

      const vChrome = chromeRings.update(dt, ptrX, ptrY);
      const vPrism = glassPrism.update(dt, ptrX, ptrY);
      const vNeon = neonRing.update(dt, ptrX, ptrY);
      const overlayVisible = vChrome || vPrism || vNeon;

      if (overlayVisible) {
        if (heroDrew) {
          renderer.autoClear = false;
          renderer.clearDepth();
          renderer.render(overlayScene, overlayCamera);
          renderer.autoClear = true;
        } else {
          renderer.setRenderTarget(null);
          renderer.setClearColor(0x000000, 0);
          renderer.clear();
          renderer.render(overlayScene, overlayCamera);
        }
      }

      if (heroDrew || overlayVisible) {
        wasRendering = true;
      } else if (wasRendering) {
        renderer.setRenderTarget(null);
        renderer.setClearColor(0x000000, 0);
        renderer.clear();
        wasRendering = false;
      }
    };

    gsap.ticker.add(onTick);
    const warmFallback = window.setTimeout(warmUp, 1100);

    return () => {
      window.clearTimeout(warmFallback);
      gsap.ticker.remove(onTick);
      useSceneStore.getState().setLenis(null);
      lenis.destroy();
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('pointermove', onPointerMove);
      ScrollTrigger.removeEventListener('refresh', onRefreshWaterfall);
      window.removeEventListener('bta-refresh-waterfall', onRefreshWaterfall);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      heroGlass.dispose();
      chromeRings.dispose();
      glassPrism.dispose();
      neonRing.dispose();
      overlayScene.environment = null;
      envTex.dispose();
      renderer.renderLists.dispose();
      renderer.dispose();
    };
  }, []);

  // Route-scoped zero-thrash 5-surface adaptive Header detector
  useEffect(() => {
    if (pathname === '/inscriere') {
      useSceneStore.getState().setHeaderSurface('white');
      return;
    }

    const ctx = gsap.context(() => {
      const els = Array.from(
        document.querySelectorAll<HTMLElement>('[data-header-surface]')
      );

      const syncSurface = () => {
        const probeY = 38;
        let detected: HeaderSurface = 'carbon';
        for (const el of els) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= probeY && rect.bottom >= probeY) {
            const raw = el.dataset.headerSurface as HeaderSurface | undefined;
            if (raw && VALID_SURFACES.has(raw)) {
              detected = raw;
            }
          }
        }
        useSceneStore.getState().setHeaderSurface(detected);
      };

      els.forEach((sec) => {
        ScrollTrigger.create({
          trigger: sec,
          start: 'top 38px',
          end: 'bottom 38px',
          refreshPriority: -10,
          onEnter: syncSurface,
          onEnterBack: syncSurface,
          onLeave: syncSurface,
          onLeaveBack: syncSurface,
        });
      });

      ScrollTrigger.addEventListener('refresh', syncSurface);
      syncSurface();
      ScrollTrigger.refresh();

      return () => {
        ScrollTrigger.removeEventListener('refresh', syncSurface);
      };
    });

    const settle = window.setTimeout(() => ScrollTrigger.refresh(), 220);

    return () => {
      window.clearTimeout(settle);
      ctx.revert();
    };
  }, [pathname]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      tabIndex={-1}
      className="pointer-events-none fixed inset-0 z-[35] h-full w-full"
    />
  );
}
