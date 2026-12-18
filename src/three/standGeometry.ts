import * as THREE from "three";

export type StandFormFactor = "stand" | "square" | "card";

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
  grad.addColorStop(0, "rgba(20, 20, 19, 0.22)");
  grad.addColorStop(0.45, "rgba(20, 20, 19, 0.09)");
  grad.addColorStop(1, "rgba(20, 20, 19, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

let contactTexCache: THREE.CanvasTexture | null = null;

/**
 * Builds crisp 3D hardware tailored to exact product form factor:
 * - "stand": freestanding L-stand display (Google Display, WhatsApp, IG, FB, QR Stand, Custom)
 * - "square": 100x100 mm flush-mount square plaque (Google Review Square Smart Tap)
 * - "card": sleek slim CR80 PVC review card (Smart Tap Review Card)
 */
export function buildLStandMesh(
  faceTexture?: THREE.Texture | null,
  formFactor: StandFormFactor = "stand"
): StandMeshes {
  const group = new THREE.Group();

  const isSquare = formFactor === "square";
  const isCard = formFactor === "card";

  // Exact true 1:1 physical square aspect ratio for Google Review Square (100x100mm)
  const standW = isSquare ? 1.54 : isCard ? 0.96 : 1.14;
  const standH = isSquare ? 1.54 : isCard ? 1.52 : 1.94;
  const thickness = isCard ? 0.018 : isSquare ? 0.044 : 0.038;
  const cornerR = isSquare ? 0.068 : isCard ? 0.08 : 0.11;

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#F7F7F5"),
    roughness: isCard ? 0.34 : 0.2,
    metalness: 0.05,
    clearcoat: isCard ? 0.45 : 0.72,
    clearcoatRoughness: 0.14,
    envMapIntensity: 0.9,
  });

  const faceMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#FFFFFF"),
    map: faceTexture ?? null,
    roughness: 0.48,
    metalness: 0.01,
    clearcoat: 0.14,
    clearcoatRoughness: 0.24,
    envMapIntensity: 0.35,
  });

  const cardPivot = new THREE.Group();
  const baseElevation = isSquare ? 0.11 : isCard ? 0.14 : 0.032;
  const leanAngle = isSquare ? -0.02 : isCard ? -0.1 : -0.195;
  cardPivot.position.set(0, baseElevation, formFactor === "stand" ? 0.22 : 0.04);
  cardPivot.rotation.x = leanAngle;

  const bevelSize = isCard ? 0.008 : 0.013;
  const plateShape = createRoundedRectShape(standW, standH, cornerR, cornerR);
  const plateGeo = new THREE.ExtrudeGeometry(plateShape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: bevelSize,
    bevelSize,
    bevelSegments: 5,
    curveSegments: 22,
  });
  plateGeo.center();

  const plateMesh = new THREE.Mesh(plateGeo, bodyMat);
  plateMesh.position.y = standH / 2;
  cardPivot.add(plateMesh);

  const faceW = standW - 0.022;
  const faceH = standH - 0.022;
  const faceShape = createRoundedRectShape(faceW, faceH, cornerR * 0.88, cornerR * 0.88);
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
  faceMesh.position.set(0, standH / 2, thickness / 2 + bevelSize + 0.001);
  cardPivot.add(faceMesh);

  group.add(cardPivot);

  const baseGroup = new THREE.Group();
  if (formFactor === "stand") {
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

    const heelGeo = new THREE.CylinderGeometry(0.028, 0.028, standW - 0.06, 16);
    heelGeo.rotateZ(Math.PI / 2);
    const heelMesh = new THREE.Mesh(heelGeo, bodyMat);
    heelMesh.position.set(0, 0.036, 0.205);
    baseGroup.add(heelMesh);
  }
  group.add(baseGroup);

  if (!contactTexCache) contactTexCache = createSoftContactTexture();
  const shadowGeo = new THREE.PlaneGeometry(isSquare ? 1.75 : 2.2, isSquare ? 1.15 : 1.55);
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
