import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Product } from "../data/products";
import { isWebGLAvailable } from "../utils/webgl";
import { buildLStandMesh } from "./standGeometry";
import { getStandFaceTexture } from "./standTextures";

const thumbCache = new Map<string, string>();
let pendingPromise: Promise<Record<string, string>> | null = null;

/**
 * Generates crisp miniature 3D snapshots directly from the white L-stand geometry
 * with exact centered framing matching de73ca5. Exits with {} if WebGL is unavailable.
 */
export async function generateStandThumbnails(
  products: Product[]
): Promise<Record<string, string>> {
  if (!isWebGLAvailable()) {
    return {};
  }

  if (products.every((p) => thumbCache.has(p.id))) {
    const out: Record<string, string> = {};
    products.forEach((p) => {
      out[p.id] = thumbCache.get(p.id)!;
    });
    return out;
  }

  if (pendingPromise) return pendingPromise;

  pendingPromise = (async () => {
    let renderer: THREE.WebGLRenderer | null = null;
    let pmrem: THREE.PMREMGenerator | null = null;
    let envTex: THREE.Texture | null = null;

    try {
      const size = 512;
      renderer = new THREE.WebGLRenderer({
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

      pmrem = new THREE.PMREMGenerator(renderer);
      envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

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

      const maxAniso = renderer.capabilities.getMaxAnisotropy();
      const result: Record<string, string> = {};
      const standByForm = {
        stand: buildLStandMesh(null, "stand"),
        square: buildLStandMesh(null, "square"),
        card: buildLStandMesh(null, "card"),
      };
      Object.values(standByForm).forEach((s) => {
        s.shadowMesh.visible = false;
        s.group.rotation.y = -0.34;
        s.group.visible = false;
        scene.add(s.group);
      });

      for (const p of products) {
        const s = standByForm[p.formFactor ?? "stand"];
        const tex = await getStandFaceTexture(p);
        tex.anisotropy = maxAniso;
        s.faceMaterial.map = tex;
        s.faceMaterial.needsUpdate = true;
        s.group.visible = true;
        renderer.render(scene, camera);
        s.group.visible = false;
        const url = renderer.domElement.toDataURL("image/png");
        thumbCache.set(p.id, url);
        result[p.id] = url;
      }

      return result;
    } catch {
      return {};
    } finally {
      envTex?.dispose();
      pmrem?.dispose();
      renderer?.dispose();
      pendingPromise = null;
    }
  })();

  return pendingPromise;
}
