import * as THREE from "three";

export interface StandMeshes {
  group: THREE.Group;
  cardPivot: THREE.Group;
  baseGroup: THREE.Group;
  shadowMesh: THREE.Mesh;
  faceMaterial: THREE.MeshPhysicalMaterial;
}

function createRoundedRectShape(w: number, h: number, rTop: number, rBottom = 0.09): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;

  s.moveTo(-hw + rBottom, -hh);
  s.lineTo(hw - rBottom, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rBottom);
  s.lineTo(hw, hh - rTop);
  s.quadraticCurveTo(hw, hh, hw - rTop, hh);
  s.lineTo(-hw + rTop, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rTop);
  s.lineTo(-hw, -hh + rBottom);
  s.quadraticCurveTo(-hw, -hh, -hw + rBottom, -hh);
  return s;
}

function createSoftContactTexture(): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = S;
  c.height = S;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(S / 2, S / 2, 12, S / 2, S / 2, S / 2);
  grad.addColorStop(0, "rgba(20, 20, 19, 0.16)");
  grad.addColorStop(0.45, "rgba(20, 20, 19, 0.07)");
  grad.addColorStop(1, "rgba(20, 20, 19, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

let contactTexCache: THREE.CanvasTexture | null = null;

/**
 * Builds an exact glossy-white ceramic/acrylic NFC Smart Card with a removable L-stand base.
 * No shadow physics or stone block; uses a clean radial soft contact shadow only.
 */
export function buildLStandMesh(faceTexture?: THREE.Texture | null): StandMeshes {
  const group = new THREE.Group();

  const standW = 1.14;
  const standH = 1.94;
  const thickness = 0.038;

  // Glossy/satin pure white body matching the reference stand
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#F7F7F5"),
    roughness: 0.2,
    metalness: 0.06,
    clearcoat: 0.72,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.9,
  });

  // Front printed face material (balanced low glare so QR/text stay ultra-crisp)
  const faceMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#FFFFFF"),
    map: faceTexture ?? null,
    roughness: 0.48,
    metalness: 0.01,
    clearcoat: 0.24,
    clearcoatRoughness: 0.22,
    envMapIntensity: 0.4,
  });

  // Upright rounded card body
  const cardPivot = new THREE.Group();
  cardPivot.position.set(0, 0.032, 0.22);
  cardPivot.rotation.x = -0.195;

  const plateShape = createRoundedRectShape(standW, standH, 0.11, 0.095);
  const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.013,
    bevelSize: 0.013,
    bevelSegments: 5,
    curveSegments: 22,
  });
  plateGeo.center();

  const plateMesh = new THREE.Mesh(plateGeo, bodyMat);
  plateMesh.position.y = standH / 2;
  cardPivot.add(plateMesh);

  // Front artwork face overlay
  const faceW = standW - 0.022;
  const faceH = standH - 0.022;
  const faceShape = createRoundedRectShape(faceW, faceH, 0.098, 0.085);
  const faceGeo = new THREE.ShapeGeometry(faceShape, 22);

  const posAttr = faceGeo.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    uvArr[i * 2] = (x + faceW / 2) / faceW;
    uvArr[i * 2 + 1] = (y + faceH / 2) / faceH;
  }
  faceGeo.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));

  const faceMesh = new THREE.Mesh(faceGeo, faceMat);
  faceMesh.position.set(0, standH / 2, thickness / 2 + 0.0135);
  cardPivot.add(faceMesh);

  group.add(cardPivot);

  // Removable L-Stand Base Cradle (sleek curved white tray with subtle raised rim)
  const baseGroup = new THREE.Group();
  const footDepth = 0.72;
  const footThickness = 0.044;

  const footShape = createRoundedRectShape(standW + 0.02, footDepth, 0.09, 0.09);
  const footGeo = new THREE.ExtrudeGeometry(footShape, {
    depth: footThickness,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 5,
    curveSegments: 18,
  });
  footGeo.center();

  const footMesh = new THREE.Mesh(footGeo, bodyMat);
  footMesh.rotation.x = Math.PI / 2;
  footMesh.position.set(0, footThickness / 2 + 0.014, 0.22 - footDepth / 2 + 0.055);
  baseGroup.add(footMesh);

  // Subtle recessed inner deck on the removable base matching the reference photo lip
  const deckShape = createRoundedRectShape(standW - 0.06, footDepth - 0.1, 0.06, 0.06);
  const deckGeo = new THREE.ShapeGeometry(deckShape, 14);
  const deckMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#F1F0ED"),
    roughness: 0.45,
    metalness: 0.02,
  });
  const deckMesh = new THREE.Mesh(deckGeo, deckMat);
  deckMesh.rotation.x = -Math.PI / 2;
  deckMesh.position.set(0, footThickness + 0.029, footMesh.position.z - 0.01);
  baseGroup.add(deckMesh);

  // Smooth heel bridge joining card bottom to removable base
  const heelGeo = new THREE.CylinderGeometry(0.028, 0.028, standW - 0.06, 16);
  heelGeo.rotateZ(Math.PI / 2);
  const heelMesh = new THREE.Mesh(heelGeo, bodyMat);
  heelMesh.position.set(0, 0.036, 0.205);
  baseGroup.add(heelMesh);

  group.add(baseGroup);

  // Soft radial contact shadow (no shadow physics)
  if (!contactTexCache) contactTexCache = createSoftContactTexture();
  const shadowGeo = new THREE.PlaneGeometry(2.2, 1.55);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: contactTexCache,
    transparent: true,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.set(0, -0.002, -0.02);
  group.add(shadowMesh);

  return { group, cardPivot, baseGroup, shadowMesh, faceMaterial: faceMat };
}
