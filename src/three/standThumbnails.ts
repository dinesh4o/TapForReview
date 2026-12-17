import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Product } from "../data/products";
import { buildLStandMesh } from "./standGeometry";
import { getStandFaceTexture } from "./standTextures";

const thumbCache = new Map<string, string>();
let pendingPromise: Promise<Record<string, string>> | null = null;

/**
 * Generates crisp miniature 3D snapshots directly from the white L-stand geometry
 * with no shadow physics or stone block.
 */
export async function generateStandThumbnails(products: Product[]): Promise<Record<string, string>> {
  if (products.every((p) => thumbCache.has(p.id))) {
    const out: Record<string, string> = {};
    products.forEach((p) => {
      out[p.id] = thumbCache.get(p.id)!;
    });
    return out;
  }

  if (pendingPromise) return pendingPromise;

  pendingPromise = (async () => {
    const size = 768;
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(size, size);
    renderer.setPixelRatio(1);
    renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const scene = new THREE.Scene();
    scene.environment = envTex;
    scene.environmentIntensity = 0.56;

    const camera = new THREE.PerspectiveCamera(25, 1, 0.1, 20);
    camera.position.set(1.42, 1.32, 4.95);
    camera.lookAt(0, 0.90, 0.05);

    const key = new THREE.DirectionalLight(0xfffaf3, 1.35);
    key.position.set(-2.6, 4.2, 3.6);
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xf3f6fc, 0.72);
    fill.position.set(3.2, 2.2, 2.2);
    scene.add(fill);

    const { group, shadowMesh, faceMaterial } = buildLStandMesh(null);
    shadowMesh.visible = false;
    group.rotation.y = -0.34;
    scene.add(group);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const result: Record<string, string> = {};
    for (const p of products) {
      const tex = await getStandFaceTexture(p);
      tex.anisotropy = maxAniso;
      faceMaterial.map = tex;
      faceMaterial.needsUpdate = true;
      renderer.render(scene, camera);
      const url = renderer.domElement.toDataURL("image/png");
      thumbCache.set(p.id, url);
      result[p.id] = url;
    }

    pmrem.dispose();
    envTex.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    pendingPromise = null;
    return result;
  })();

  return pendingPromise;
}
