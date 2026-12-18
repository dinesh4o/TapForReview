import * as THREE from "three";
import QRCode from "qrcode";
import type { Product } from "../data/products";

const faceTextureCache = new Map<string, THREE.CanvasTexture>();

function drawGoogleG(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.translate(cx, cy);
  const strokeW = r * 0.42;
  const rad = r * 0.78;
  ctx.lineWidth = strokeW;
  ctx.lineCap = "butt";

  ctx.beginPath();
  ctx.strokeStyle = "#4285F4";
  ctx.arc(0, 0, rad, -0.08, Math.PI * 0.28);
  ctx.stroke();

  ctx.beginPath();
  ctx.strokeStyle = "#34A853";
  ctx.arc(0, 0, rad, Math.PI * 0.27, Math.PI * 0.86);
  ctx.stroke();

  ctx.beginPath();
  ctx.strokeStyle = "#FBBC05";
  ctx.arc(0, 0, rad, Math.PI * 0.85, Math.PI * 1.18);
  ctx.stroke();

  ctx.beginPath();
  ctx.strokeStyle = "#EA4335";
  ctx.arc(0, 0, rad, Math.PI * 1.17, Math.PI * 1.82);
  ctx.stroke();

  ctx.fillStyle = "#4285F4";
  ctx.fillRect(0, -strokeW * 0.46, rad + strokeW * 0.48, strokeW * 0.92);
  ctx.restore();
}

function drawInstagramLogo(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.save();
  ctx.translate(cx, cy);
  const half = size / 2;
  const r = size * 0.24;

  const grad = ctx.createLinearGradient(-half, half, half, -half);
  grad.addColorStop(0, "#F58529");
  grad.addColorStop(0.35, "#DD2A7B");
  grad.addColorStop(0.72, "#8134AF");
  grad.addColorStop(1, "#515BD4");

  ctx.strokeStyle = grad;
  ctx.lineWidth = size * 0.095;
  ctx.beginPath();
  ctx.roundRect(-half, -half, size, size, r);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, size * 0.22, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(size * 0.27, -size * 0.27, size * 0.062, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWhatsAppLogo(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const WA_GREEN = "#008E26";
  ctx.save();
  ctx.translate(cx, cy);

  // Outer outline speech-bubble ring with sharp bottom-left tail (transparent interior)
  ctx.strokeStyle = WA_GREEN;
  ctx.lineWidth = r * 0.185;
  ctx.lineJoin = "miter";
  ctx.miterLimit = 6;
  const ringCx = r * 0.03;
  const ringCy = -r * 0.02;
  const ringR = r * 0.83;
  ctx.beginPath();
  ctx.arc(ringCx, ringCy, ringR, 2.66, 2.09, false);
  ctx.lineTo(-r * 0.93, r * 0.93);
  ctx.closePath();
  ctx.stroke();

  // Inner telephone handset silhouette, rotated +45 deg around center
  ctx.save();
  ctx.translate(ringCx, ringCy);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = WA_GREEN;
  ctx.beginPath();
  // Start at top-left outer ear shoulder
  ctx.moveTo(-r * 0.43, -r * 0.07);
  // Left ear outer corner to flat-rounded inner ear tip
  ctx.bezierCurveTo(-r * 0.44, -r * 0.24, -r * 0.34, -r * 0.27, -r * 0.26, -r * 0.27);
  ctx.bezierCurveTo(-r * 0.20, -r * 0.27, -r * 0.18, -r * 0.20, -r * 0.17, -r * 0.13);
  // Inner cradle curve connecting ear & mouth
  ctx.bezierCurveTo(-r * 0.15, -r * 0.01, -r * 0.08, r * 0.05, 0, r * 0.05);
  ctx.bezierCurveTo(r * 0.08, r * 0.05, r * 0.15, -r * 0.01, r * 0.17, -r * 0.13);
  // Inner mouth wall up to rounded tip & outer mouth shoulder
  ctx.bezierCurveTo(r * 0.18, -r * 0.20, r * 0.20, -r * 0.27, r * 0.26, -r * 0.27);
  ctx.bezierCurveTo(r * 0.34, -r * 0.27, r * 0.44, -r * 0.24, r * 0.43, -r * 0.07);
  // Outer lower spine curving smoothly back to left ear shoulder
  ctx.bezierCurveTo(r * 0.40, r * 0.29, -r * 0.40, r * 0.29, -r * 0.43, -r * 0.07);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawQRBadgeIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color = "#141414") {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  const h = size / 2;
  const arm = size * 0.28;
  // Minimal camera scan viewfinder brackets
  ctx.beginPath();
  // top-left
  ctx.moveTo(-h, -h + arm); ctx.lineTo(-h, -h); ctx.lineTo(-h + arm, -h);
  // top-right
  ctx.moveTo(h - arm, -h); ctx.lineTo(h, -h); ctx.lineTo(h, -h + arm);
  // bottom-right
  ctx.moveTo(h, h - arm); ctx.lineTo(h, h); ctx.lineTo(h - arm, h);
  // bottom-left
  ctx.moveTo(-h + arm, h); ctx.lineTo(-h, h); ctx.lineTo(-h, h - arm);
  ctx.stroke();

  // Inner small 2x2 scan squares
  ctx.fillStyle = color;
  const s = size * 0.17;
  ctx.fillRect(-s * 1.4, -s * 1.4, s, s);
  ctx.fillRect(s * 0.4, -s * 1.4, s, s);
  ctx.fillRect(-s * 1.4, s * 0.4, s, s);
  ctx.fillRect(s * 0.4, s * 0.4, s, s);
  ctx.restore();
}

function drawNFCWaves(ctx: CanvasRenderingContext2D, cx: number, cy: number, scale: number, color = "#141414") {
  ctx.save();
  // Visual arc bounding spans roughly [0..+38*scale] relative to origin; center it symmetrically at cx
  ctx.translate(cx - 19 * scale, cy);
  ctx.strokeStyle = color;
  ctx.lineCap = "round";

  const radii = [16, 30, 44, 58];
  radii.forEach((rad, i) => {
    ctx.lineWidth = 7 * scale;
    ctx.beginPath();
    ctx.arc(-18 * scale, 0, rad * scale, -0.58 - i * 0.03, 0.58 + i * 0.03);
    ctx.stroke();
  });
  ctx.restore();
}

function drawFacebookLogo(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = "#1877F2";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 ${Math.round(r * 1.45)}px Inter, Helvetica, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("f", r * 0.04, r * 0.14);
  ctx.restore();
}

export async function getStandFaceTexture(product: Product): Promise<THREE.CanvasTexture> {
  const cached = faceTextureCache.get(product.id);
  if (cached) return cached;

  const isSquare = product.formFactor === "square";
  const W = isSquare ? 1200 : 1024;
  const H = isSquare ? 1200 : 1720;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, "#FCFCFB");
  bgGrad.addColorStop(0.55, "#F6F6F4");
  bgGrad.addColorStop(1, "#EFEFED");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  if (isSquare) {
    // True 1:1 layout for 100x100 mm Google Review Square plaque
    drawGoogleG(ctx, W / 2, 175, 76);

    ctx.fillStyle = "#171716";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "500 56px Inter, Helvetica, Arial, sans-serif";
    ctx.fillText(product.headline[0], W / 2, 320);
    ctx.fillText(product.headline[1], W / 2, 386);

    const qrCanvas = document.createElement("canvas");
    await QRCode.toCanvas(qrCanvas, product.qrUrl, {
      width: 380,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#141414", light: "#00000000" },
    });
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(qrCanvas, (W - 380) / 2, 468, 380, 380);
    ctx.restore();

    drawNFCWaves(ctx, W / 2, 958, 1.0, "#141414");
    ctx.fillStyle = "#171716";
    ctx.font = "600 40px Inter, Helvetica, Arial, sans-serif";
    ctx.fillText("Tap or Scan", W / 2, 1082);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = 16;
    tex.needsUpdate = true;

    faceTextureCache.set(product.id, tex);
    return tex;
  }

  const logoY = 275;
  if (product.theme === "google") {
    drawGoogleG(ctx, W / 2, logoY, 108);
  } else if (product.theme === "instagram") {
    drawInstagramLogo(ctx, W / 2, logoY, 196);
  } else if (product.theme === "whatsapp") {
    drawWhatsAppLogo(ctx, W / 2, logoY, 102);
  } else if (product.theme === "facebook") {
    drawFacebookLogo(ctx, W / 2, logoY, 102);
  } else if (product.theme === "qr-only") {
    drawQRBadgeIcon(ctx, W / 2, logoY, 140, "#141414");
  } else {
    ctx.save();
    ctx.strokeStyle = "#181817";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(W / 2, logoY, 96, 0, Math.PI * 2);
    ctx.stroke();
    drawNFCWaves(ctx, W / 2 + 8, logoY, 1.05, "#181817");
    ctx.restore();
  }

  ctx.fillStyle = "#171716";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "500 78px Inter, Helvetica, Arial, sans-serif";
  ctx.fillText(product.headline[0], W / 2, 485);
  ctx.fillText(product.headline[1], W / 2, 578);

  const qrCanvas = document.createElement("canvas");
  await QRCode.toCanvas(qrCanvas, product.qrUrl, {
    width: 440,
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#141414", light: "#00000000" },
  });
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qrCanvas, (W - 440) / 2, 700, 440, 440);
  ctx.restore();

  if (product.hasNfc) {
    drawNFCWaves(ctx, W / 2, 1295, 1.32, "#141414");
    ctx.fillStyle = "#171716";
    ctx.font = "600 46px Inter, Helvetica, Arial, sans-serif";
    ctx.fillText("Tap or Scan", W / 2, 1465);
  } else {
    drawQRBadgeIcon(ctx, W / 2, 1295, 84, "#141414");
    ctx.fillStyle = "#171716";
    ctx.font = "600 46px Inter, Helvetica, Arial, sans-serif";
    ctx.fillText("Scan QR Code", W / 2, 1465);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 16;
  tex.needsUpdate = true;

  faceTextureCache.set(product.id, tex);
  return tex;
}

export interface CustomCardDesign {
  hasNfc: boolean;
  brandName: string;
  headlineLine1: string;
  headlineLine2: string;
  destinationUrl: string;
  logoDataUrl?: string | null;
}

export async function getCustomStandFaceTexture(design: CustomCardDesign): Promise<THREE.CanvasTexture> {
  const W = 1024;
  const H = 1720;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const ink = "#141413";

  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, "#FCFCFB");
  bgGrad.addColorStop(0.55, "#F6F6F4");
  bgGrad.addColorStop(1, "#EFEFED");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural hairline frame
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(64, 64, W - 128, H - 128, 60);
  ctx.stroke();
  ctx.restore();

  const logoY = 265;
  if (design.logoDataUrl) {
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const i = new Image();
        i.onload = () => resolve(i);
        i.onerror = reject;
        i.src = design.logoDataUrl!;
      });
      const maxW = 360;
      const maxH = 180;
      const sc = Math.min(maxW / img.width, maxH / img.height);
      const dw = img.width * sc;
      const dh = img.height * sc;
      ctx.drawImage(img, (W - dw) / 2, logoY - dh / 2, dw, dh);
    } catch {
      /* fallback */
    }
  } else {
    const initials = (design.brandName || "Your Brand")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase() ?? "")
      .join("") || "YB";

    ctx.save();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(W / 2, logoY, 88, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.font = "600 66px Inter, Helvetica, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials, W / 2, logoY + 4);
    ctx.restore();
  }

  if (design.brandName.trim()) {
    ctx.fillStyle = "#52504C";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 32px Inter, Helvetica, Arial, sans-serif";
    ctx.fillText(design.brandName.trim().toUpperCase(), W / 2, 410);
  }

  ctx.fillStyle = "#171716";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "500 72px Inter, Helvetica, Arial, sans-serif";
  ctx.fillText(design.headlineLine1 || (design.hasNfc ? "Tap or Scan" : "Scan QR"), W / 2, 515);
  ctx.fillText(design.headlineLine2 || "to Connect", W / 2, 602);

  const qrCanvas = document.createElement("canvas");
  const qrTarget = design.destinationUrl.trim() || "https://tapforreview.in";
  await QRCode.toCanvas(qrCanvas, qrTarget, {
    width: 430,
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#141414", light: "#00000000" },
  });
  ctx.drawImage(qrCanvas, (W - 430) / 2, 710, 430, 430);

  if (design.hasNfc) {
    drawNFCWaves(ctx, W / 2 + 12, 1295, 1.32, ink);
    ctx.fillStyle = "#2A2927";
    ctx.font = "500 46px Inter, Helvetica, Arial, sans-serif";
    ctx.fillText("Tap or Scan", W / 2, 1465);
  } else {
    drawQRBadgeIcon(ctx, W / 2, 1295, 82, ink);
    ctx.fillStyle = "#2A2927";
    ctx.font = "500 46px Inter, Helvetica, Arial, sans-serif";
    ctx.fillText("Scan QR Code", W / 2, 1465);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 16;
  tex.needsUpdate = true;
  return tex;
}
