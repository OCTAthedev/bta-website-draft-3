import * as THREE from 'three';
import { siteContent } from '@/data/content';
import { useSceneStore } from '@/store/useSceneStore';
import { getSharedGltfLoader } from '../loaders';
import type { Anchored3DObject } from './ChromeRingsObject';

const PRISM_VERT = /* glsl */ `
varying vec3 vWorldPos;
varying vec3 vWorldNormal;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`;

const PRISM_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uPointer;
varying vec3 vWorldPos;
varying vec3 vWorldNormal;

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float NdotV = clamp(dot(N, V), 0.0, 1.0);
  float fresnel = pow(1.0 - NdotV, 2.3);

  vec3 key1 = normalize(vec3(0.5 + uPointer.x * 0.5, 0.75 + uPointer.y * 0.4, 0.6));
  vec3 key2 = normalize(vec3(-0.65, -0.35, 0.7));
  float s1 = pow(max(dot(N, normalize(V + key1)), 0.0), 72.0);
  float s2 = pow(max(dot(N, normalize(V + key2)), 0.0), 42.0);

  // Sharp prismatic edge dispersion (cyan / emerald-lime / gold glints matching Brandbook glass-prism.png)
  float phase = NdotV * 6.5 + dot(N.xy, vec2(3.8, -2.9)) + uTime * 0.25;
  vec3 spectrum = vec3(
    0.45 + 0.45 * cos(phase + 0.3),
    0.65 + 0.35 * cos(phase + 2.0),
    0.72 + 0.28 * cos(phase + 3.8)
  );

  vec3 base = mix(vec3(0.05, 0.09, 0.16), vec3(0.86, 0.94, 1.0), fresnel * 0.85);
  vec3 col = base + spectrum * (0.34 + fresnel * 0.65) * 0.62;
  col += vec3(0.98, 1.0, 1.0) * (s1 * 1.55 + s2 * 0.65);
  col += vec3(0.776, 0.996, 0.2) * pow(fresnel, 3.0) * 0.35;

  float alpha = clamp(0.46 + fresnel * 0.46 + s1 * 0.4, 0.46, 0.96);
  gl_FragColor = vec4(col, alpha);
}
`;

/**
 * BTA 3D Family 1 — STICLĂ (`glass-prism-cluster-meshopt.glb`):
 * Anchored to the `/despre` Brand Archetypes stage (`<SceneAnchor id="despre-prism" />`).
 * Scrubs the baked 60-frame droplet dispersion animation as visitors explore Magicianul / Înțeleptul / Creatorul!
 */
export function createGlassPrismObject(): Anchored3DObject {
  const group = new THREE.Group();
  group.visible = false;

  const mat = new THREE.ShaderMaterial({
    vertexShader: PRISM_VERT,
    fragmentShader: PRISM_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    },
    transparent: true,
    depthWrite: true,
  });

  let loadedScene: THREE.Object3D | null = null;
  let mixer: THREE.AnimationMixer | null = null;
  let clipDuration = 0;
  let disposed = false;

  getSharedGltfLoader().load(siteContent.assets.models.glassPrism, (gltf) => {
    if (disposed) return;
    const root = gltf.scene;
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const norm = 1 / (Math.max(size.x, size.y, size.z) || 1);

    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
        else m.material?.dispose();
        m.material = mat;
      }
    });

    const wrapper = new THREE.Group();
    root.position.copy(center).multiplyScalar(-norm);
    root.scale.setScalar(norm);
    wrapper.add(root);
    group.add(wrapper);
    loadedScene = wrapper;

    if (gltf.animations.length > 0) {
      mixer = new THREE.AnimationMixer(root);
      gltf.animations.forEach((clip) => {
        clipDuration = Math.max(clipDuration, clip.duration);
        const action = mixer!.clipAction(clip);
        action.play();
        action.paused = true;
      });
    }
  });

  let smoothDisperse = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;
  let elapsed = 0;

  const update = (dt: number, ptrX: number, ptrY: number): boolean => {
    const st = useSceneStore.getState();
    const anchor = st.anchors['despre-prism'];
    if (!anchor.active || anchor.width <= 0) {
      group.visible = false;
      return false;
    }

    const screenTop = anchor.docTop - st.scrollY;
    const visible =
      screenTop + anchor.height > -120 && screenTop < st.viewportHeight + 120;
    group.visible = visible;
    if (!visible) return false;

    const alpha = 1 - Math.exp(-6.322 * dt);
    smoothDisperse += (st.prismDisperseTarget - smoothDisperse) * alpha;
    smoothPtrX += (ptrX - smoothPtrX) * alpha;
    smoothPtrY += (ptrY - smoothPtrY) * alpha;

    if (mixer && clipDuration > 0) {
      mixer.setTime(THREE.MathUtils.clamp(smoothDisperse, 0, 0.999) * clipDuration);
    }

    const cx = anchor.left + anchor.width * 0.5 - st.viewportWidth * 0.5;
    const cy = -(screenTop + anchor.height * 0.5 - st.viewportHeight * 0.5);
    const scalePx = Math.min(anchor.width, anchor.height) * 0.84;

    group.position.set(cx, cy, 0);
    group.scale.setScalar(scalePx);
    mat.uniforms.uPointer.value.set(smoothPtrX, smoothPtrY);

    if (!st.reducedMotion) {
      elapsed += dt;
      mat.uniforms.uTime.value = elapsed;
      group.rotation.y = elapsed * 0.34 + smoothPtrX * 0.32;
      group.rotation.x = Math.sin(elapsed * 0.6) * 0.12 - smoothPtrY * 0.22;
    }

    return true;
  };

  const dispose = () => {
    disposed = true;
    mixer?.stopAllAction();
    if (loadedScene) {
      loadedScene.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry?.dispose();
      });
    }
    mat.dispose();
  };

  return { group, update, dispose };
}
