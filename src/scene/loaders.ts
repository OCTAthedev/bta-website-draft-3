import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

let singletonLoader: GLTFLoader | null = null;

/**
 * Single shared GLTFLoader configured with MeshoptDecoder (~1 GB/s SIMD decode).
 * Prevents leaking Web Workers across components/routes.
 */
export function getSharedGltfLoader(): GLTFLoader {
  if (!singletonLoader) {
    singletonLoader = new GLTFLoader();
    singletonLoader.setMeshoptDecoder(MeshoptDecoder);
  }
  return singletonLoader;
}
