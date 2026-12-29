import * as THREE from 'three';
import { siteContent } from '@/data/content';
import { useSceneStore } from '@/store/useSceneStore';
import { getSharedGltfLoader } from '../loaders';

export interface Anchored3DObject {
  group: THREE.Group;
  update: (dt: number, ptrX: number, ptrY: number) => boolean;
  dispose: () => void;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(0.0001, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * BTA 3D Family 2 — CROM (`chrome-rings-assembly-meshopt.glb`):
 * - Loads our sculpted 3-ring Blender asset (`ChromeRing_Outer`, `ChromeRing_Mid`, `ChromeRing_Inner`).
 * - Scrubs the baked 60-frame collision-free `Explode` animation smoothly on scroll & hover
 *   for the Ovra-inspired Bento exploded technical showcase!
 */
export function createChromeRingsObject(): Anchored3DObject {
  const group = new THREE.Group();
  group.visible = false;

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#EEF4FF'),
    metalness: 1.0,
    roughness: 0.045,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    envMapIntensity: 2.55,
  });

  let loadedScene: THREE.Object3D | null = null;
  let mixer: THREE.AnimationMixer | null = null;
  let clipDuration = 0;
  let disposed = false;

  const loader = getSharedGltfLoader();
  loader.load(siteContent.assets.models.chromeRings, (gltf) => {
    if (disposed) return;
    const root = gltf.scene;

    // Normalize asset bounding box to unit diameter so 1 unit == 1 CSS px anchor scale
    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const norm = 1 / maxDim;

    root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
        else mesh.material?.dispose();
        mesh.material = chromeMat;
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

  let smoothExplode = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;
  let spinY = 0;

  const update = (dt: number, ptrX: number, ptrY: number): boolean => {
    const st = useSceneStore.getState();
    const anchor = st.anchors['bento-chrome'];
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
    const targetExplode = Math.max(
      st.chromeExplodeProgress,
      st.chromeHovered ? 0.92 : 0
    );
    smoothExplode += (targetExplode - smoothExplode) * alpha;
    smoothPtrX += (ptrX - smoothPtrX) * alpha;
    smoothPtrY += (ptrY - smoothPtrY) * alpha;

    // Scrub the baked Blender 0..60 Explode clip cleanly in lockstep
    if (mixer && clipDuration > 0) {
      mixer.setTime(THREE.MathUtils.clamp(smoothExplode, 0, 0.999) * clipDuration);
    }

    const enterT = smoothstep(-80, 120, st.viewportHeight - screenTop);
    const exitT = smoothstep(-80, 120, screenTop + anchor.height);
    const env = Math.min(enterT, exitT);

    const cx = anchor.left + anchor.width * 0.5 - st.viewportWidth * 0.5;
    const cy = -(screenTop + anchor.height * 0.5 - st.viewportHeight * 0.5);
    const scalePx =
      Math.min(anchor.width, anchor.height) *
      (0.88 + smoothExplode * 0.08) *
      (0.76 + env * 0.24);

    group.position.set(cx, cy, 0);
    group.scale.setScalar(scalePx);

    if (!st.reducedMotion) {
      spinY += dt * (0.28 + smoothExplode * 0.35);
      group.rotation.y = spinY + smoothPtrX * 0.35;
      group.rotation.x = -smoothPtrY * 0.25;
    }

    return true;
  };

  const dispose = () => {
    disposed = true;
    mixer?.stopAllAction();
    if (loadedScene) {
      loadedScene.traverse((o) => {
        if ((o as THREE.Mesh).isMesh) {
          (o as THREE.Mesh).geometry?.dispose();
        }
      });
    }
    chromeMat.dispose();
  };

  return { group, update, dispose };
}
