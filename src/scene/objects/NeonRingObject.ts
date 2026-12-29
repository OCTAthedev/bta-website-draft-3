import * as THREE from 'three';
import { siteContent } from '@/data/content';
import { useSceneStore } from '@/store/useSceneStore';
import { getSharedGltfLoader } from '../loaders';
import type { Anchored3DObject } from './ChromeRingsObject';

const NEON_VERT = /* glsl */ `
varying vec3 vNormalDir;
varying vec3 vViewDir;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vNormalDir = normalize(normalMatrix * normal);
  vViewDir = normalize(-mvPos.xyz);
  gl_Position = projectionMatrix * mvPos;
}
`;

const NEON_FRAG = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uPointer;
varying vec3 vNormalDir;
varying vec3 vViewDir;
varying vec2 vUv;

void main() {
  float fresnel = pow(1.0 - max(dot(normalize(vNormalDir), normalize(vViewDir)), 0.0), 1.85);
  float wave = 0.5 + 0.5 * sin(vUv.x * 6.28318 * 2.0 + uTime * 1.3);

  vec3 lime = vec3(0.776, 0.996, 0.200);   // #C6FE33
  vec3 orange = vec3(0.992, 0.376, 0.129); // #FD6021
  vec3 cream = vec3(1.000, 0.969, 0.863);  // #FFF7DC

  vec3 col = mix(lime, orange, wave * 0.52);
  col = mix(col, cream, fresnel * 0.65);
  col += lime * fresnel * (0.48 + length(uPointer) * 0.25);

  gl_FragColor = vec4(col, 0.96);
}
`;

/**
 * BTA 3D Family 3 — NEON (`neon-orbit-ring-meshopt.glb`):
 * Sculpted variable-thickness molten oval ring used on `/404` (`<SceneAnchor id="notfound-neon" />`).
 */
export function createNeonRingObject(): Anchored3DObject {
  const group = new THREE.Group();
  group.visible = false;

  const mat = new THREE.ShaderMaterial({
    vertexShader: NEON_VERT,
    fragmentShader: NEON_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    },
    transparent: true,
  });

  let loadedScene: THREE.Object3D | null = null;
  let disposed = false;

  getSharedGltfLoader().load(siteContent.assets.models.neonRing, (gltf) => {
    if (disposed) return;
    const root = gltf.scene;
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const norm = 1 / (Math.max(size.x, size.y, size.z) || 1);

    root.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        const m = o as THREE.Mesh;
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
  });

  let smoothPtrX = 0;
  let smoothPtrY = 0;

  const update = (dt: number, ptrX: number, ptrY: number): boolean => {
    const st = useSceneStore.getState();
    const anchor = st.anchors['notfound-neon'];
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
    smoothPtrX += (ptrX - smoothPtrX) * alpha;
    smoothPtrY += (ptrY - smoothPtrY) * alpha;

    const cx = anchor.left + anchor.width * 0.5 - st.viewportWidth * 0.5;
    const cy = -(screenTop + anchor.height * 0.5 - st.viewportHeight * 0.5);
    group.position.set(cx, cy, 0);
    group.scale.setScalar(Math.min(anchor.width, anchor.height) * 0.92);
    mat.uniforms.uPointer.value.set(smoothPtrX, smoothPtrY);

    if (!st.reducedMotion) {
      mat.uniforms.uTime.value += dt;
      group.rotation.y += dt * 0.42;
      group.rotation.x = Math.sin(mat.uniforms.uTime.value * 0.6) * 0.16 - smoothPtrY * 0.25;
      group.rotation.z = smoothPtrX * 0.2;
    }
    return true;
  };

  const dispose = () => {
    disposed = true;
    if (loadedScene) {
      loadedScene.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).geometry?.dispose();
      });
    }
    mat.dispose();
  };

  return { group, update, dispose };
}
