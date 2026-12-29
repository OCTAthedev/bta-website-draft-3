import { create } from 'zustand';

export type HeaderSurface = 'carbon' | 'navy' | 'cream' | 'lime' | 'orange' | 'white';

export type SceneAnchorId =
  | 'hero-glass'
  | 'bento-chrome'
  | 'despre-prism'
  | 'notfound-neon';

export interface AnchorRect {
  active: boolean;
  docTop: number;
  left: number;
  width: number;
  height: number;
}

export interface LenisHandle {
  stop: () => void;
  start: () => void;
  scrollTo: (
    target: number | string | HTMLElement,
    opts?: { immediate?: boolean; offset?: number }
  ) => void;
}

export interface WaterfallBeadState {
  active: boolean;
  /** Document-space X/Y coordinates of the active point along the Roadmap SVG curve */
  docX: number;
  docY: number;
}

export interface WaterfallMagnetState {
  x: number;
  y: number;
  pressed: boolean;
}

const emptyAnchor = (): AnchorRect => ({
  active: false,
  docTop: 0,
  left: 0,
  width: 0,
  height: 0,
});

export function isLightSurface(surface: HeaderSurface): boolean {
  return (
    surface === 'cream' ||
    surface === 'lime' ||
    surface === 'orange' ||
    surface === 'white'
  );
}

interface SceneState {
  viewportWidth: number;
  viewportHeight: number;
  scrollY: number;
  scrollVelocity: number;
  scrollProgress: number;
  reducedMotion: boolean;
  gpuPaused: boolean;
  preloaderReady: boolean;
  preloaderDone: boolean;
  headerSurface: HeaderSurface;
  menuOpen: boolean;

  // Anchors measured strictly on mount / ResizeObserver / route change (ZERO per-frame DOM reads)
  anchors: Record<SceneAnchorId, AnchorRect>;

  // Hero / Waterfall 3D Glass Swirl Sphere interaction
  orbDragging: boolean;
  orbDragDeltaX: number;
  orbDragDeltaY: number;
  orbSpinPulse: number; // +1 or -1 for 90deg impulse
  orbFullSpinPulse: number; // +1 for 360deg Testimonial quote lens roll (700ms)

  // Waterfall 7-stop coordination on Acasă
  waterfallActiveStop: number; // 1..7
  waterfallBead: WaterfallBeadState;
  waterfallMagnet: WaterfallMagnetState;

  // Bento Chrome Rings exploded-view scrub (kept for compatibility)
  chromeExplodeProgress: number;
  chromeHovered: boolean;

  // Despre Glass Prism active archetype scatter (kept for compatibility)
  prismDisperseTarget: number;

  lenis: LenisHandle | null;

  setViewport: (w: number, h: number) => void;
  setScroll: (y: number, velocity: number, progress: number) => void;
  setReducedMotion: (v: boolean) => void;
  setGpuPaused: (v: boolean) => void;
  setPreloaderReady: (v: boolean) => void;
  setPreloaderDone: (v: boolean) => void;
  setHeaderSurface: (surface: HeaderSurface) => void;
  setMenuOpen: (open: boolean) => void;
  setAnchor: (id: SceneAnchorId, rect: AnchorRect) => void;
  clearAnchor: (id: SceneAnchorId) => void;
  pushOrbDrag: (dx: number, dy: number, dragging: boolean) => void;
  consumeOrbDrag: () => { dx: number; dy: number };
  triggerOrbSpin: (dir: number) => void;
  consumeOrbSpin: () => number;
  triggerOrbFullSpin: () => void;
  consumeOrbFullSpin: () => number;
  setWaterfallActiveStop: (stop: number) => void;
  setWaterfallBead: (bead: WaterfallBeadState) => void;
  setWaterfallMagnet: (magnet: WaterfallMagnetState) => void;
  setChromeExplodeProgress: (p: number) => void;
  setChromeHovered: (v: boolean) => void;
  setPrismDisperseTarget: (p: number) => void;
  setLenis: (handle: LenisHandle | null) => void;
}

export const useSceneStore = create<SceneState>((set, get) => ({
  viewportWidth: 1440,
  viewportHeight: 900,
  scrollY: 0,
  scrollVelocity: 0,
  scrollProgress: 0,
  reducedMotion: false,
  gpuPaused: false,
  preloaderReady: false,
  preloaderDone: false,
  headerSurface: 'carbon',
  menuOpen: false,

  anchors: {
    'hero-glass': emptyAnchor(),
    'bento-chrome': emptyAnchor(),
    'despre-prism': emptyAnchor(),
    'notfound-neon': emptyAnchor(),
  },

  orbDragging: false,
  orbDragDeltaX: 0,
  orbDragDeltaY: 0,
  orbSpinPulse: 0,
  orbFullSpinPulse: 0,

  waterfallActiveStop: 1,
  waterfallBead: { active: false, docX: 0, docY: 0 },
  waterfallMagnet: { x: 0, y: 0, pressed: false },

  chromeExplodeProgress: 0,
  chromeHovered: false,
  prismDisperseTarget: 0,
  lenis: null,

  setViewport: (w, h) => set({ viewportWidth: w, viewportHeight: h }),
  setScroll: (scrollY, scrollVelocity, scrollProgress) =>
    set({ scrollY, scrollVelocity, scrollProgress }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setGpuPaused: (gpuPaused) => set({ gpuPaused }),
  setPreloaderReady: (preloaderReady) => set({ preloaderReady }),
  setPreloaderDone: (preloaderDone) => set({ preloaderDone }),
  setHeaderSurface: (headerSurface) =>
    set((s) => (s.headerSurface === headerSurface ? s : { headerSurface })),
  setMenuOpen: (menuOpen) => set({ menuOpen }),

  setAnchor: (id, rect) =>
    set((s) => ({
      anchors: { ...s.anchors, [id]: rect },
    })),

  clearAnchor: (id) =>
    set((s) => ({
      anchors: { ...s.anchors, [id]: emptyAnchor() },
    })),

  pushOrbDrag: (dx, dy, dragging) =>
    set((s) => ({
      orbDragging: dragging,
      orbDragDeltaX: s.orbDragDeltaX + dx,
      orbDragDeltaY: s.orbDragDeltaY + dy,
    })),

  consumeOrbDrag: () => {
    const { orbDragDeltaX, orbDragDeltaY } = get();
    if (orbDragDeltaX !== 0 || orbDragDeltaY !== 0) {
      set({ orbDragDeltaX: 0, orbDragDeltaY: 0 });
    }
    return { dx: orbDragDeltaX, dy: orbDragDeltaY };
  },

  triggerOrbSpin: (dir) => set({ orbSpinPulse: dir }),
  consumeOrbSpin: () => {
    const p = get().orbSpinPulse;
    if (p !== 0) set({ orbSpinPulse: 0 });
    return p;
  },

  triggerOrbFullSpin: () => set((s) => ({ orbFullSpinPulse: s.orbFullSpinPulse + 1 })),
  consumeOrbFullSpin: () => {
    const p = get().orbFullSpinPulse;
    if (p !== 0) set({ orbFullSpinPulse: 0 });
    return p;
  },

  setWaterfallActiveStop: (waterfallActiveStop) =>
    set((s) => (s.waterfallActiveStop === waterfallActiveStop ? s : { waterfallActiveStop })),

  setWaterfallBead: (waterfallBead) => set({ waterfallBead }),

  setWaterfallMagnet: (waterfallMagnet) => set({ waterfallMagnet }),

  setChromeExplodeProgress: (chromeExplodeProgress) =>
    set({ chromeExplodeProgress }),
  setChromeHovered: (chromeHovered) => set({ chromeHovered }),
  setPrismDisperseTarget: (prismDisperseTarget) => set({ prismDisperseTarget }),
  setLenis: (lenis) => set({ lenis }),
}));
