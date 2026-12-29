import * as THREE from 'three';
import { mergeVertices, mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { siteContent } from '@/data/content';
import { useSceneStore } from '@/store/useSceneStore';
import { getSharedGltfLoader } from '../loaders';

const BG_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

/**
 * High-Contrast Offscreen Studio Environment for the 7-Stop Reflective Waterfall Sphere:
 * - Captures crisp studio lights, bright white/lime/cyan softboxes, AND the real aligned Hero V2
 *   typography (`AI COD. / ÎȚI LIPSEȘTE / BUSINESSUL.`) at Stop 01 + giant Lime `“` at Stop 05!
 * - Fed directly into the ORIGINAL 2-pass 6-channel RYGCBV chromatic refraction + reflective glass shader
 *   so the 3D sphere keeps its signature liquid-crystal contrast, rainbow dispersion, and mirror-like
 *   highlights across ALL 7 stops on the Home page!
 */
const BG_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uTex;
uniform sampler2D uQuoteTex;
uniform float uTime;
uniform vec3 uCausticColor;
uniform vec3 uSecondaryColor;
uniform float uHeroTextAlpha;
uniform float uQuoteAlpha;
uniform float uDarkCore;
varying vec2 vUv;

void main() {
  // Deep high-contrast dark obsidian studio backdrop for punchy multi-spectral crystal reflections
  vec3 bg = vec3(0.012, 0.014, 0.018);

  // Rich multi-spectral chromatic studio key glows (balanced so specular highlights stay crisp, not washed green)
  vec2 c1 = vec2(0.78 + sin(uTime * 0.48) * 0.09, 0.72 + cos(uTime * 0.36) * 0.07);
  float d1 = length((vUv - c1) * vec2(1.15, 1.05));
  bg += uCausticColor * smoothstep(0.52, 0.0, d1) * mix(0.46, 0.32, uDarkCore);

  vec2 c2 = vec2(0.22 + cos(uTime * 0.42) * 0.08, 0.28 + sin(uTime * 0.44) * 0.07);
  float d2 = length((vUv - c2) * vec2(1.15, 1.05));
  bg += uSecondaryColor * smoothstep(0.52, 0.0, d2) * mix(0.44, 0.22, uDarkCore);

  // Crisp bright studio softbox bands for mirror-like crystal reflections
  float softboxTop = smoothstep(0.30, 0.0, length((vUv - vec2(0.36, 0.84)) * vec2(0.75, 1.85)));
  bg += vec3(1.0, 0.99, 0.96) * softboxTop * mix(0.54, 0.32, uDarkCore);

  float softboxSide = smoothstep(0.26, 0.0, length((vUv - vec2(0.84, 0.32)) * vec2(1.6, 0.75)));
  bg += mix(vec3(0.95, 0.99, 1.0), uCausticColor, 0.55) * softboxSide * 0.46;

  // High-contrast vertical studio rim strips
  float stripe = smoothstep(0.055, 0.0, abs(fract(vUv.x * 6.0 + uTime * 0.03) - 0.5));
  bg += vec3(0.95, 0.98, 1.0) * stripe * 0.08 * (1.0 - uDarkCore * 0.6);

  // Stop 01 (Hero V2): Full crisp aligned typography refracted with rainbow dispersion inside the crystal!
  if (uHeroTextAlpha > 0.01) {
    vec4 txt = texture2D(uTex, vUv);
    bg = mix(bg, txt.rgb, txt.a * uHeroTextAlpha);
  }

  // Stop 05 (Testimonial Quote Lens): Giant luminous Lime quotation mark refracted cleanly inside the lens!
  if (uQuoteAlpha > 0.01) {
    vec4 qt = texture2D(uQuoteTex, vUv);
    bg = mix(bg, qt.rgb * 1.45, qt.a * uQuoteAlpha);
  }

  gl_FragColor = vec4(bg, 1.0);
}
`;

const GLASS_VERT = /* glsl */ `
varying vec3 vNormal;
varying vec3 vEye;
void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vec4 mvPos = viewMatrix * worldPos;
  gl_Position = projectionMatrix * mvPos;
  vNormal = normalize(normalMatrix * normal);
  vEye = normalize(mvPos.xyz);
}
`;

/**
 * EXACT ORIGINAL Option A 2-Pass Screen-Space Refraction + 6-Channel RYGCBV Chromatic Dispersion
 * & Glossy Specular/Fresnel Reflections — outputting full-contrast solid crystal (`uOpacity = 1.0`)
 * cleanly over transparent WebGL alpha so the reflective sphere flows seamlessly across all 7 stops!
 */
const GLASS_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform float uIorR, uIorY, uIorG, uIorC, uIorB, uIorP;
uniform float uRefractPower;
uniform float uChromatic;
uniform float uSaturation;
uniform float uShininess;
uniform float uDiffuseness;
uniform float uFresnelPower;
uniform float uBackside;
uniform float uOpacity;
uniform float uDarkCore;
uniform vec3 uRimColor;
uniform vec3 uLight;
uniform vec2 uPointer;
varying vec3 vNormal;
varying vec3 vEye;

#define LOOP 12

vec3 sat(vec3 rgb, float adj) {
  const vec3 W = vec3(0.2125, 0.7154, 0.0721);
  vec3 intensity = vec3(dot(rgb, W));
  return mix(intensity, rgb, adj);
}

float specular(vec3 light, float shininess, float diffuseness, vec3 n, vec3 eye) {
  vec3 lightVector = normalize(-light);
  vec3 halfVector = normalize(eye + lightVector);
  float NdotL = dot(n, lightVector);
  float NdotH = dot(n, halfVector);
  float kDiffuse = max(0.0, NdotL);
  float kSpecular = pow(max(NdotH, 0.0), shininess);
  return kSpecular + kDiffuse * diffuseness;
}

float fresnel(vec3 eye, vec3 n, float power) {
  return pow(clamp(1.0 + dot(eye, n), 0.0, 1.0), power);
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec3 n = normalize(vNormal);
  if (uBackside > 0.5) n = -n;
  vec3 eye = normalize(vEye);

  vec3 color = vec3(0.0);
  for (int i = 0; i < LOOP; i++) {
    float slide = float(i) / float(LOOP) * 0.048;

    vec3 rR = refract(eye, n, 1.0 / uIorR);
    vec3 rY = refract(eye, n, 1.0 / uIorY);
    vec3 rG = refract(eye, n, 1.0 / uIorG);
    vec3 rC = refract(eye, n, 1.0 / uIorC);
    vec3 rB = refract(eye, n, 1.0 / uIorB);
    vec3 rP = refract(eye, n, 1.0 / uIorP);

    vec2 uvR = clamp(uv + rR.xy * (uRefractPower + slide * 1.0) * uChromatic, 0.002, 0.998);
    vec2 uvY = clamp(uv + rY.xy * (uRefractPower + slide * 1.0) * uChromatic, 0.002, 0.998);
    vec2 uvG = clamp(uv + rG.xy * (uRefractPower + slide * 2.0) * uChromatic, 0.002, 0.998);
    vec2 uvC = clamp(uv + rC.xy * (uRefractPower + slide * 2.5) * uChromatic, 0.002, 0.998);
    vec2 uvB = clamp(uv + rB.xy * (uRefractPower + slide * 3.0) * uChromatic, 0.002, 0.998);
    vec2 uvP = clamp(uv + rP.xy * (uRefractPower + slide * 1.0) * uChromatic, 0.002, 0.998);

    vec3 sY = texture2D(uTexture, uvY).rgb;
    vec3 sC = texture2D(uTexture, uvC).rgb;
    vec3 sP = texture2D(uTexture, uvP).rgb;

    float r = texture2D(uTexture, uvR).x * 0.5;
    float y = (sY.x * 2.0 + sY.y * 2.0 - sY.z) / 6.0;
    float g = texture2D(uTexture, uvG).y * 0.5;
    float c = (sC.y * 2.0 + sC.z * 2.0 - sC.x) / 6.0;
    float b = texture2D(uTexture, uvB).z * 0.5;
    float p = (sP.z * 2.0 + sP.x * 2.0 - sP.y) / 6.0;

    float R = r + (2.0 * p + 2.0 * y - c) / 3.0;
    float G = g + (2.0 * y + 2.0 * c - p) / 3.0;
    float B = b + (2.0 * c + 2.0 * p - y) / 3.0;

    color += vec3(R, G, B);
  }
  color /= float(LOOP);
  color = sat(color, uSaturation);

  // Subtle dark obsidian core at Stop 06 (Closing CTA) so white/lime CTA text pops sharply
  color = mix(color, color * 0.45 + vec3(0.02, 0.025, 0.025), uDarkCore * 0.72);

  // EXACT original dual studio specular reflections
  vec3 keyLight = normalize(uLight + vec3(-uPointer.x * 0.65, -uPointer.y * 0.55, 0.0));
  float spec = specular(keyLight, uShininess, uDiffuseness, n, -eye);
  spec += specular(vec3(1.0, 0.9, -0.9), uShininess * 0.55, uDiffuseness * 0.5, n, -eye) * 0.65;
  color += vec3(0.97, 0.99, 1.0) * spec * (uBackside > 0.5 ? 0.35 : 0.98);

  // EXACT original Fresnel reflective rim (vividly shifts to Cyan on Stop 03!)
  float f = fresnel(eye, n, uFresnelPower);
  vec3 rimTint = mix(vec3(0.96, 0.99, 1.0), uRimColor, 0.56);
  color = mix(color, rimTint, f * (uBackside > 0.5 ? 0.24 : 0.62));

  color += vec3(0.012, 0.016, 0.02);

  gl_FragColor = vec4(color, uOpacity);
}
`;

interface MeasuredStop {
  stop: number;
  docX: number;
  docY: number;
  size: number;
  caustic: THREE.Color;
  secondary: THREE.Color;
  darkCore: number;
  opacity: number;
}

const STOP_STYLES: Record<
  number,
  { caustic: string; secondary: string; darkCore: number; opacity: number; defaultSize: number }
> = {
  1: { caustic: '#c6fe33', secondary: '#24b4ff', darkCore: 0.0, opacity: 1.0, defaultSize: 510 },
  2: { caustic: '#c6fe33', secondary: '#40d0ff', darkCore: 0.06, opacity: 1.0, defaultSize: 245 },
  3: { caustic: '#00dcff', secondary: '#1c6bff', darkCore: 0.04, opacity: 1.0, defaultSize: 185 },
  4: { caustic: '#c6fe33', secondary: '#00dcff', darkCore: 0.0, opacity: 0.88, defaultSize: 28 },
  5: { caustic: '#c6fe33', secondary: '#fff7dc', darkCore: 0.0, opacity: 0.88, defaultSize: 220 },
  6: { caustic: '#c6fe33', secondary: '#00dcff', darkCore: 0.85, opacity: 1.0, defaultSize: 236 },
  7: { caustic: '#78e830', secondary: '#c6fe33', darkCore: 0.2, opacity: 0.0, defaultSize: 64 },
};

export interface HeroGlassController {
  resize: (w: number, h: number, dpr: number) => void;
  redrawHeadline: () => void;
  refreshStops: () => void;
  updateAndRender: (
    renderer: THREE.WebGLRenderer,
    dt: number,
    ptrX: number,
    ptrY: number,
    isHomeRoute: boolean
  ) => boolean;
  getCompileTargets: () => { scene: THREE.Scene; camera: THREE.Camera };
  dispose: () => void;
}

export function createHeroGlassScene(
  renderer: THREE.WebGLRenderer,
  onModelReady: () => void
): HeroGlassController {
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  // Offscreen Hero V2 refracted headline canvas
  const textCanvas = document.createElement('canvas');
  const tctx = textCanvas.getContext('2d')!;
  const textTexture = new THREE.CanvasTexture(textCanvas);
  textTexture.colorSpace = THREE.SRGBColorSpace;
  textTexture.minFilter = THREE.LinearFilter;
  textTexture.magFilter = THREE.LinearFilter;
  textTexture.generateMipmaps = false;

  // Offscreen Stop 05 Quote Lens canvas (giant glowing Lime quotation mark)
  const quoteCanvas = document.createElement('canvas');
  quoteCanvas.width = 512;
  quoteCanvas.height = 512;
  const qctx = quoteCanvas.getContext('2d')!;
  const quoteTexture = new THREE.CanvasTexture(quoteCanvas);
  quoteTexture.colorSpace = THREE.SRGBColorSpace;
  quoteTexture.minFilter = THREE.LinearFilter;
  quoteTexture.magFilter = THREE.LinearFilter;
  quoteTexture.generateMipmaps = false;

  const drawQuoteTex = () => {
    qctx.clearRect(0, 0, 512, 512);
    qctx.shadowColor = 'rgba(198, 254, 51, 0.85)';
    qctx.shadowBlur = 24;
    qctx.fillStyle = '#C6FE33';
    qctx.font = '800 400px "Barlow Condensed", Impact, sans-serif';
    qctx.textAlign = 'center';
    qctx.textBaseline = 'middle';
    qctx.fillText('“', 256, 330);
    quoteTexture.needsUpdate = true;
    renderer.initTexture(quoteTexture);
  };
  drawQuoteTex();

  const bgScene = new THREE.Scene();
  const bgMat = new THREE.ShaderMaterial({
    uniforms: {
      uTex: { value: textTexture },
      uQuoteTex: { value: quoteTexture },
      uTime: { value: 0 },
      uCausticColor: { value: new THREE.Color('#c6fe33') },
      uSecondaryColor: { value: new THREE.Color('#fd6021') },
      uHeroTextAlpha: { value: 1 },
      uQuoteAlpha: { value: 0 },
      uDarkCore: { value: 0 },
    },
    vertexShader: BG_VERT,
    fragmentShader: BG_FRAG,
    depthTest: false,
    depthWrite: false,
  });
  const bgGeo = new THREE.PlaneGeometry(2, 2);
  const bgQuad = new THREE.Mesh(bgGeo, bgMat);
  bgQuad.frustumCulled = false;
  bgScene.add(bgQuad);

  const makeUniforms = () => ({
    uTexture: { value: null as THREE.Texture | null },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uIorR: { value: 1.15 },
    uIorY: { value: 1.16 },
    uIorG: { value: 1.18 },
    uIorC: { value: 1.21 },
    uIorB: { value: 1.23 },
    uIorP: { value: 1.24 },
    uRefractPower: { value: 0.34 },
    uChromatic: { value: 0.56 },
    uSaturation: { value: 1.18 },
    uShininess: { value: 88.0 },
    uDiffuseness: { value: 0.024 },
    uFresnelPower: { value: 4.3 },
    uBackside: { value: 0 },
    uOpacity: { value: 1.0 },
    uDarkCore: { value: 0 },
    uRimColor: { value: new THREE.Color('#c6fe33') },
    uLight: { value: new THREE.Vector3(-0.9, 1.0, 1.0) },
    uPointer: { value: new THREE.Vector2(0, 0) },
  });

  const frontMat = new THREE.ShaderMaterial({
    vertexShader: GLASS_VERT,
    fragmentShader: GLASS_FRAG,
    uniforms: makeUniforms(),
    side: THREE.FrontSide,
    transparent: true,
    depthWrite: true,
  });
  const backMat = new THREE.ShaderMaterial({
    vertexShader: GLASS_VERT,
    fragmentShader: GLASS_FRAG,
    uniforms: makeUniforms(),
    side: THREE.BackSide,
  });
  backMat.uniforms.uBackside.value = 1;
  backMat.uniforms.uRefractPower.value = 0.24;

  const supportsHalfFloat =
    renderer.capabilities.isWebGL2 &&
    (renderer.extensions.has('EXT_color_buffer_half_float') ||
      renderer.extensions.has('EXT_color_buffer_float'));

  const rtOpts: THREE.RenderTargetOptions = {
    type: supportsHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
  };
  const rtBack = new THREE.WebGLRenderTarget(1, 1, rtOpts);
  const rtFront = new THREE.WebGLRenderTarget(1, 1, rtOpts);
  backMat.uniforms.uTexture.value = rtBack.texture;
  frontMat.uniforms.uTexture.value = rtFront.texture;

  const scene = new THREE.Scene();
  const pivot = new THREE.Group();
  const spinner = new THREE.Group();
  pivot.add(spinner);
  scene.add(pivot);

  let orbMesh: THREE.Mesh | null = null;
  let disposed = false;

  const prepareGeometry = (geo: THREE.BufferGeometry) => {
    let g = new THREE.BufferGeometry();
    g.setAttribute('position', geo.attributes.position.clone());
    if (geo.index) g.setIndex(geo.index.clone());
    g = mergeVertices(g, 1e-4);
    g.computeVertexNormals();
    return g;
  };

  const attachGeometry = (geometry: THREE.BufferGeometry) => {
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!;
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    geometry.translate(-center.x, -center.y, -center.z);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    geometry.scale(1 / maxDim, 1 / maxDim, 1 / maxDim);

    orbMesh = new THREE.Mesh(geometry, frontMat);
    spinner.add(orbMesh);
    onModelReady();
  };

  const loader = getSharedGltfLoader();
  loader.load(
    siteContent.assets.models.glassSphere,
    (gltf) => {
      if (disposed) return;
      const parts: THREE.BufferGeometry[] = [];
      gltf.scene.updateMatrixWorld(true);
      gltf.scene.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          const m = o as THREE.Mesh;
          if (m.geometry?.attributes?.position) {
            const g = prepareGeometry(m.geometry);
            g.applyMatrix4(m.matrixWorld);
            parts.push(g);
          }
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
          else m.material?.dispose();
        }
      });
      const merged =
        parts.length === 1 ? parts[0] : parts.length > 1 ? mergeGeometries(parts, false) : null;
      if (merged) {
        attachGeometry(merged);
      } else {
        attachGeometry(new THREE.TorusKnotGeometry(0.36, 0.14, 140, 28, 2, 3));
      }
    },
    undefined,
    () => {
      if (disposed) return;
      attachGeometry(new THREE.TorusKnotGeometry(0.36, 0.14, 140, 28, 2, 3));
    }
  );

  let curW = 1440;
  let curH = 900;
  let curDpr = 1;
  let visH = 5;
  let visW = 8;
  let measuredStops: MeasuredStop[] = [];
  let lastMeasureTime = 0;

  const refreshStops = () => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-waterfall-stop]'));
    if (!els.length) {
      measuredStops = [];
      return;
    }

    const scrollY = window.scrollY;
    const list: MeasuredStop[] = [];

    for (const el of els) {
      const stopNum = Number(el.dataset.waterfallStop);
      if (!Number.isFinite(stopNum)) continue;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;

      const style = STOP_STYLES[stopNum] ?? STOP_STYLES[1];
      const explicitSize = Number(el.dataset.waterfallSize || 0);
      const rawSize =
        explicitSize > 0
          ? explicitSize
          : Math.min(rect.width, rect.height) > 20
            ? Math.min(rect.width, rect.height)
            : style.defaultSize;

      const size = Math.min(rawSize, curW * 0.72);
      const docX = rect.left + rect.width * 0.5;
      const docY =
        stopNum === 7
          ? rect.top + scrollY + 86
          : rect.top + scrollY + rect.height * 0.5;

      list.push({
        stop: stopNum,
        docX,
        docY,
        size,
        caustic: new THREE.Color(style.caustic),
        secondary: new THREE.Color(style.secondary),
        darkCore: style.darkCore,
        opacity: style.opacity,
      });
    }

    list.sort((a, b) => a.stop - b.stop);
    measuredStops = list;
    lastMeasureTime = performance.now();
  };

  // Render crisp Hero V2 left-aligned letters right where the right-third sphere overlaps & refracts them!
  const drawHeadline = () => {
    const w = curW;
    const h = curH;
    const dpr = curDpr;
    textCanvas.width = Math.max(1, Math.round(w * dpr));
    textCanvas.height = Math.max(1, Math.round(h * dpr));
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    tctx.clearRect(0, 0, w, h);

    const computedDisplay = getComputedStyle(document.documentElement)
      .getPropertyValue('--font-display')
      .trim();
    const displayStack = `'Tek Arabic Condensed', ${computedDisplay || '"Barlow Condensed"'}, "Arial Narrow", Impact, sans-serif`;

    // Bold high-contrast refracted typography bands directly behind the right-third glass sphere (Hero V2)
    const fs = Math.min(h * 0.24, w * 0.16);
    tctx.font = `800 ${Math.round(fs)}px ${displayStack}`;
    tctx.textAlign = 'center';
    tctx.textBaseline = 'middle';

    const cx = w * 0.73;
    const cy = h * 0.48;
    const gap = fs * 0.96;

    tctx.fillStyle = '#FFF7DC';
    tctx.fillText('AI COD.', cx, cy - gap);
    tctx.fillText('LIPSEȘTE', cx, cy);
    tctx.fillStyle = '#C6FE33';
    tctx.fillText('BUSINESSUL.', cx, cy + gap);

    textTexture.needsUpdate = true;
    renderer.initTexture(textTexture);
  };

  const resize = (w: number, h: number, dpr: number) => {
    curW = Math.max(1, w);
    curH = Math.max(1, h);
    curDpr = dpr;

    camera.aspect = curW / curH;
    camera.updateProjectionMatrix();

    const bw = Math.max(1, Math.round(curW * dpr));
    const bh = Math.max(1, Math.round(curH * dpr));
    rtBack.setSize(bw, bh);
    rtFront.setSize(bw, bh);
    frontMat.uniforms.uResolution.value.set(bw, bh);
    backMat.uniforms.uResolution.value.set(bw, bh);

    visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    visW = visH * camera.aspect;

    drawHeadline();
    refreshStops();
  };

  const initQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.16, 0.38, -0.08));
  spinner.quaternion.copy(initQ);

  const axisX = new THREE.Vector3(1, 0, 0);
  const axisY = new THREE.Vector3(0, 1, 0);
  const qTmp = new THREE.Quaternion();
  const tmpColorA = new THREE.Color();
  const tmpColorB = new THREE.Color();

  const vel = { x: 0, y: 0 };
  let idleTimer = 0.8;
  let spinRemaining = 0;
  let fullSpinRemaining = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;
  let smoothScreenX = 1040;
  let smoothScreenY = 440;
  let smoothSize = 470;
  let hasSmoothedInit = false;
  let elapsed = 0;
  let introClock = -1;
  let introComplete = false;
  let oceanSplashed = false;

  const applyRot = (dx: number, dy: number) => {
    qTmp.setFromAxisAngle(axisY, dx);
    spinner.quaternion.premultiply(qTmp);
    qTmp.setFromAxisAngle(axisX, dy);
    spinner.quaternion.premultiply(qTmp);
  };

  const dwellGlide = (rawT: number): number => {
    const start = 0.2;
    const end = 0.8;
    if (rawT <= start) return 0;
    if (rawT >= end) return 1;
    const u = (rawT - start) / (end - start);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  };

  const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -9 * Math.max(0, t)));

  const updateAndRender = (
    r: THREE.WebGLRenderer,
    dt: number,
    ptrX: number,
    ptrY: number,
    isHomeRoute: boolean
  ): boolean => {
    if (!isHomeRoute) {
      oceanSplashed = false;
      return false;
    }

    const st = useSceneStore.getState();
    if (measuredStops.length < 5 && performance.now() - lastMeasureTime > 350) {
      refreshStops();
    }

    if (!st.reducedMotion) {
      elapsed += dt;
    }
    bgMat.uniforms.uTime.value = elapsed;

    if (st.reducedMotion) {
      introComplete = true;
    } else if (st.preloaderDone && !introComplete) {
      if (introClock < 0) introClock = 0;
      introClock += dt;
      if (introClock >= 1.1) introComplete = true;
    }
    const orbEntrance =
      st.reducedMotion || introComplete
        ? 1
        : introClock < 0.14
          ? 0
          : easeOutExpo((introClock - 0.14) / 0.72);

    const scrollY = st.scrollY;
    const viewMidY = scrollY + curH * 0.5;

    let targetScreenX = curW * (curW < 768 ? 0.5 : 0.74);
    let targetScreenY = curH * 0.48 - scrollY;
    let targetSize = Math.min(curW * 0.34, 470);
    let darkCore = 0.0;
    let opacity = 1.0;
    let heroTextAlpha = 1.0;
    let quoteAlpha = 0.0;
    let activeStop = 1;
    tmpColorA.set('#c6fe33');
    tmpColorB.set('#fd6021');

    if (measuredStops.length >= 2) {
      let segIdx = 0;
      for (let i = 0; i < measuredStops.length - 1; i++) {
        if (viewMidY >= measuredStops[i].docY) {
          segIdx = i;
        }
      }

      const a = measuredStops[segIdx];
      const b = measuredStops[Math.min(measuredStops.length - 1, segIdx + 1)];

      const span = Math.max(1, b.docY - a.docY);
      const rawT = THREE.MathUtils.clamp((viewMidY - a.docY) / span, 0, 1);
      const g = st.reducedMotion ? (rawT < 0.5 ? 0 : 1) : dwellGlide(rawT);

      const bead = st.waterfallBead;
      const ax = a.stop === 4 && bead.active ? bead.docX : a.docX;
      const ay = a.stop === 4 && bead.active ? bead.docY : a.docY;
      const bx = b.stop === 4 && bead.active ? bead.docX : b.docX;
      const by = b.stop === 4 && bead.active ? bead.docY : b.docY;

      const aScreenY = ay - scrollY;
      const bScreenY = by - scrollY;

      const arcDir = segIdx % 2 === 0 ? -1 : 1;
      const arcPx = Math.sin(g * Math.PI) * Math.min(54, curW * 0.045) * arcDir;

      targetScreenX = THREE.MathUtils.lerp(ax, bx, g) + arcPx;
      targetScreenY = THREE.MathUtils.lerp(aScreenY, bScreenY, g);
      targetSize = THREE.MathUtils.lerp(a.size, b.size, g);

      tmpColorA.copy(a.caustic).lerp(b.caustic, g);
      tmpColorB.copy(a.secondary).lerp(b.secondary, g);
      darkCore = THREE.MathUtils.lerp(a.darkCore, b.darkCore, g);
      opacity = THREE.MathUtils.lerp(a.opacity, b.opacity, g);

      activeStop = g < 0.5 ? a.stop : b.stop;
      heroTextAlpha = a.stop === 1 ? 1 - g : 0;
      quoteAlpha = a.stop === 5 ? 1 - g : b.stop === 5 ? g : 0;

      if (b.stop === 7 && g > 0.58) {
        if (!oceanSplashed) {
          oceanSplashed = true;
          window.dispatchEvent(
            new CustomEvent('bta-ocean-splash', {
              detail: { xNorm: targetScreenX / Math.max(1, curW), strength: 1.55 },
            })
          );
        }
      } else if (b.stop < 7 || g < 0.25) {
        oceanSplashed = false;
      }

      if (activeStop === 6) {
        targetScreenX += st.waterfallMagnet.x;
        targetScreenY += st.waterfallMagnet.y;
        if (st.waterfallMagnet.pressed) {
          targetSize *= 0.97;
        }
      }
    }

    st.setWaterfallActiveStop(activeStop);

    if (!hasSmoothedInit || st.reducedMotion) {
      smoothScreenX = targetScreenX;
      smoothScreenY = targetScreenY;
      smoothSize = targetSize;
      hasSmoothedInit = true;
    } else {
      const followAlpha = 1 - Math.exp(-14 * dt);
      smoothScreenX += (targetScreenX - smoothScreenX) * followAlpha;
      smoothScreenY += (targetScreenY - smoothScreenY) * followAlpha;
      smoothSize += (targetSize - smoothSize) * followAlpha;
    }

    if (
      opacity < 0.015 ||
      orbEntrance < 0.01 ||
      smoothScreenY < -smoothSize ||
      smoothScreenY > curH + smoothSize
    ) {
      r.setRenderTarget(null);
      r.setClearColor(0x000000, 0);
      r.clear();
      return false;
    }

    const ptrAlpha = 1 - Math.exp(-6.4 * dt);
    smoothPtrX += (ptrX - smoothPtrX) * ptrAlpha;
    smoothPtrY += (ptrY - smoothPtrY) * ptrAlpha;
    frontMat.uniforms.uPointer.value.set(smoothPtrX, smoothPtrY);
    backMat.uniforms.uPointer.value.set(smoothPtrX, smoothPtrY);

    const floatY =
      st.reducedMotion || activeStop === 4
        ? 0
        : Math.sin(elapsed * 1.15) * (activeStop === 1 ? 9 : 3.5);
    const breatheScale =
      st.reducedMotion || activeStop === 4
        ? 1
        : 1 + Math.sin(elapsed * 0.85) * 0.02;

    const worldX = (smoothScreenX / Math.max(1, curW) - 0.5) * visW;
    const worldY = (0.5 - (smoothScreenY + floatY) / Math.max(1, curH)) * visH;
    const entranceScale = 0.85 + 0.15 * orbEntrance;
    const worldScale = (smoothSize / Math.max(1, curH)) * visH * entranceScale * breatheScale;

    pivot.position.set(worldX, worldY, 0);
    pivot.scale.setScalar(worldScale);

    bgMat.uniforms.uCausticColor.value.copy(tmpColorA);
    bgMat.uniforms.uSecondaryColor.value.copy(tmpColorB);
    bgMat.uniforms.uHeroTextAlpha.value = heroTextAlpha;
    bgMat.uniforms.uQuoteAlpha.value = quoteAlpha;
    bgMat.uniforms.uDarkCore.value = darkCore;

    frontMat.uniforms.uRimColor.value.copy(tmpColorA);
    frontMat.uniforms.uDarkCore.value = darkCore;
    frontMat.uniforms.uOpacity.value = opacity * orbEntrance;

    const { dx, dy } = st.consumeOrbDrag();
    const spinDir = st.consumeOrbSpin();
    const fullSpinCount = st.consumeOrbFullSpin();

    if (spinDir !== 0) {
      spinRemaining += (Math.PI / 2) * spinDir;
      vel.x = 0;
      vel.y = 0;
    }
    if (fullSpinCount > 0 && !st.reducedMotion) {
      fullSpinRemaining += Math.PI * 2 * fullSpinCount;
    }

    const f = dt * 60;
    if (st.orbDragging) {
      const rx = dx * 0.0085;
      const ry = dy * 0.0085;
      applyRot(rx, ry);
      vel.x = rx / Math.max(f, 0.5);
      vel.y = ry / Math.max(f, 0.5);
      idleTimer = 0;
    } else if (Math.abs(fullSpinRemaining) > 0.002) {
      const step = fullSpinRemaining * Math.min(1, dt * 6.8);
      applyRot(step, step * 0.18);
      fullSpinRemaining -= step;
    } else if (Math.abs(spinRemaining) > 0.0005) {
      const step = spinRemaining * Math.min(1, 0.095 * f);
      applyRot(step, 0);
      spinRemaining -= step;
    } else {
      applyRot(vel.x * f, vel.y * f);
      const damp = Math.pow(0.94, f);
      vel.x *= damp;
      vel.y *= damp;
      if (!st.reducedMotion) {
        idleTimer += dt;
        const blend = Math.min(1, Math.max(0, idleTimer - 0.4));
        const scrollSpin = THREE.MathUtils.clamp(st.scrollVelocity * 0.0007, -0.04, 0.04);
        applyRot(0.0032 * f * blend + scrollSpin, 0.0011 * f * blend);
      }
    }

    // 2-Pass Offscreen Optical Refraction Capture
    r.setRenderTarget(rtBack);
    r.setClearColor(0x000000, 1);
    r.clear();
    r.render(bgScene, camera);

    if (orbMesh) {
      r.setRenderTarget(rtFront);
      r.setClearColor(0x000000, 1);
      r.clear();
      r.render(bgScene, camera);
      orbMesh.material = backMat;
      r.autoClear = false;
      r.render(scene, camera);
      r.autoClear = true;
    }

    // Final Transparent Screen Pass — ONLY the full-contrast glossy reflective crystal sphere draws!
    r.setRenderTarget(null);
    r.setClearColor(0x000000, 0);
    r.clear();
    if (orbMesh) {
      orbMesh.material = frontMat;
      r.autoClear = false;
      r.clearDepth();
      r.render(scene, camera);
      r.autoClear = true;
    }

    return true;
  };

  const dispose = () => {
    disposed = true;
    bgGeo.dispose();
    bgMat.dispose();
    textTexture.dispose();
    quoteTexture.dispose();
    frontMat.dispose();
    backMat.dispose();
    rtBack.dispose();
    rtFront.dispose();
    if (orbMesh) {
      orbMesh.geometry.dispose();
    }
  };

  return {
    resize,
    redrawHeadline: drawHeadline,
    refreshStops,
    updateAndRender,
    getCompileTargets: () => ({ scene, camera }),
    dispose,
  };
}
