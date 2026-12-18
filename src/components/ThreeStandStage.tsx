import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import QRCode from "qrcode";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { QrCode, Wifi } from "lucide-react";
import type { Product } from "../data/products";
import { isWebGLAvailable } from "../utils/webgl";
import { buildLStandMesh, type StandFormFactor } from "../three/standGeometry";
import {
  getCustomStandFaceTexture,
  getStandFaceTexture,
  type CustomCardDesign,
} from "../three/standTextures";

interface ThreeStandStageProps {
  product: Product;
  isMobile: boolean;
  customDesign?: CustomCardDesign;
  centered?: boolean;
}

export function ThreeStandStage({
  product,
  isMobile,
  customDesign,
  centered = false,
}: ThreeStandStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(() => !isWebGLAvailable());
  const [fallbackQrUrl, setFallbackQrUrl] = useState("");

  const sceneRefs = useRef<{
    setProduct: (p: Product) => void;
    setCustomDesign: (d: CustomCardDesign) => void;
    triggerTransition: (dir: number) => void;
    refreshLayout: () => void;
  } | null>(null);

  const prevIdRef = useRef(product.id);
  const prevFormRef = useRef<StandFormFactor>(product.formFactor);
  const centeredRef = useRef(centered);
  centeredRef.current = centered;

  useEffect(() => {
    if (!webglUnavailable) return;
    let active = true;
    const url = customDesign
      ? customDesign.destinationUrl.trim() || "https://tapforreview.in"
      : product.qrUrl;
    QRCode.toDataURL(url, {
      margin: 1,
      width: 240,
      color: { dark: "#141413", light: "#FFFFFF" },
    })
      .then((res) => {
        if (active) setFallbackQrUrl(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [webglUnavailable, customDesign, product.qrUrl]);

  useEffect(() => {
    if (webglUnavailable) return;
    const el = containerRef.current;
    if (!el) return;
    let disposed = false;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = false;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const scene = new THREE.Scene();
    scene.environment = envTex;
    scene.environmentIntensity = 0.56;

    const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 30);

    const updateCamera = (w: number, h: number) => {
      const aspect = Math.max(0.5, w / Math.max(1, h));
      camera.aspect = aspect;
      if (centeredRef.current) {
        const distZ = aspect < 1.05 ? 7.45 : 6.75;
        camera.position.set(0.0, 1.32, distZ);
        camera.lookAt(0, 0.84, 0.05);
      } else if (w < 820) {
        camera.position.set(0.45, 1.38, 6.2);
        camera.lookAt(0, 0.88, 0.05);
      } else {
        camera.position.set(0.38, 1.46, 6.45);
        camera.lookAt(-0.46, 0.88, 0.05);
      }
      camera.updateProjectionMatrix();
    };

    const hemi = new THREE.HemisphereLight(0xffffff, 0xeae7e2, 0.65);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffaf3, 1.32);
    keyLight.position.set(-3.8, 5.2, 4.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf3f6fc, 0.72);
    rimLight.position.set(3.8, 2.4, 2.4);
    scene.add(rimLight);

    const pivotGroup = new THREE.Group();
    pivotGroup.rotation.y = -0.32;
    scene.add(pivotGroup);

    let stand = buildLStandMesh(null, customDesign ? "stand" : product.formFactor);
    pivotGroup.add(stand.group);
    prevFormRef.current = customDesign ? "stand" : product.formFactor;

    const rebuildFormFactorIfNeeded = (nextForm: StandFormFactor) => {
      if (prevFormRef.current === nextForm) return;
      pivotGroup.remove(stand.group);
      stand = buildLStandMesh(null, nextForm);
      pivotGroup.add(stand.group);
      prevFormRef.current = nextForm;
    };

    const applyTexture = async (p: Product) => {
      rebuildFormFactorIfNeeded(p.formFactor);
      const tex = await getStandFaceTexture(p);
      if (disposed) return;
      stand.faceMaterial.map = tex;
      stand.faceMaterial.needsUpdate = true;
      renderer.render(scene, camera);
    };

    const applyCustomTexture = async (d: CustomCardDesign) => {
      rebuildFormFactorIfNeeded("stand");
      const tex = await getCustomStandFaceTexture(d);
      if (disposed) return;
      stand.faceMaterial.map = tex;
      stand.faceMaterial.needsUpdate = true;
      renderer.render(scene, camera);
    };

    if (customDesign) {
      applyCustomTexture(customDesign);
    } else {
      applyTexture(product);
    }

    let targetRotY = -0.32;
    let curRotY = -0.32;
    let targetRotX = 0;
    let curRotX = 0;
    let hoverX = 0;
    let hoverY = 0;
    let standSpinOffset = 0;
    let standLift = 0;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    const resize = () => {
      if (disposed) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      renderer.setSize(rect.width, rect.height);
      updateCamera(rect.width, rect.height);
      renderer.render(scene, camera);
    };

    sceneRefs.current = {
      setProduct: (p) => {
        applyTexture(p);
      },
      setCustomDesign: (d) => {
        applyCustomTexture(d);
      },
      triggerTransition: (dir) => {
        standSpinOffset = dir * 0.48;
        standLift = 0.07;
      },
      refreshLayout: resize,
    };

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      if (!disposed) setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      if (disposed) return;
      if (customDesign) applyCustomTexture(customDesign);
      else applyTexture(product);
      resize();
    };
    renderer.domElement.addEventListener("webglcontextlost", onContextLost);
    renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
      setHasInteracted(true);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      hoverX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 0.14;
      hoverY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 0.06;

      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetRotY = THREE.MathUtils.clamp(targetRotY + dx * 0.0085, -1.25, 0.85);
      targetRotX = THREE.MathUtils.clamp(targetRotX + dy * 0.004, -0.22, 0.25);
    };

    const onPointerUp = () => {
      isDragging = false;
      targetRotY = -0.32;
      targetRotX = 0;
    };

    const onPointerLeave = () => {
      hoverX = 0;
      hoverY = 0;
      if (isDragging) {
        isDragging = false;
        targetRotY = -0.32;
        targetRotX = 0;
      }
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerUp);
    el.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    let t = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      t += 0.016;

      const damp = isDragging ? 0.22 : 0.065;
      curRotY += (targetRotY + hoverX - curRotY) * damp;
      curRotX += (targetRotX + hoverY - curRotX) * damp;

      standSpinOffset += (0 - standSpinOffset) * 0.1;
      standLift += (0 - standLift) * 0.11;

      pivotGroup.rotation.y = curRotY;
      pivotGroup.rotation.x = curRotX;
      stand.group.rotation.y = standSpinOffset;
      stand.group.position.y = standLift + Math.sin(t * 1.3) * 0.005;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
      renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerUp);
      el.removeEventListener("pointerleave", onPointerLeave);
      pmrem.dispose();
      envTex.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      sceneRefs.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglUnavailable]);

  useEffect(() => {
    sceneRefs.current?.refreshLayout();
  }, [centered]);

  useEffect(() => {
    if (customDesign && sceneRefs.current) {
      sceneRefs.current.setCustomDesign(customDesign);
    }
  }, [customDesign]);

  useEffect(() => {
    if (!customDesign && prevIdRef.current !== product.id && sceneRefs.current) {
      sceneRefs.current.triggerTransition(1);
      sceneRefs.current.setProduct(product);
      prevIdRef.current = product.id;
    }
  }, [product, customDesign]);

  if (webglUnavailable) {
    const headline1 = customDesign
      ? customDesign.headlineLine1 || "Tap or Scan"
      : product.headline[0];
    const headline2 = customDesign
      ? customDesign.headlineLine2 || "to Connect"
      : product.headline[1];
    const brandTop = customDesign
      ? customDesign.brandName.trim() || "YOUR BRAND"
      : product.shortName;
    const isNfc = customDesign ? customDesign.hasNfc : product.hasNfc;
    const initials = brandTop
      .split(/\s+/)
      .map((w) => w[0] || "")
      .join("")
      .slice(0, 2)
      .toUpperCase();

    return (
      <div className="stage-3d-fallback" aria-label={`${product.name} preview`}>
        <div className="fallback-stand-card">
          {customDesign?.logoDataUrl ? (
            <img
              src={customDesign.logoDataUrl}
              alt="Custom brand logo"
              className="fallback-stand-logo"
            />
          ) : (
            <div className="fallback-monogram">{initials || "T"}</div>
          )}
          <div className="fallback-brand-name">{brandTop}</div>
          <div className="fallback-headline">
            <span>{headline1}</span>
            <span>{headline2}</span>
          </div>
          {fallbackQrUrl && (
            <img src={fallbackQrUrl} alt={`${product.name} QR preview`} className="fallback-qr" />
          )}
          <div className="fallback-foot">
            {isNfc ? (
              <>
                <Wifi size={14} /> <span>Tap NFC or Scan QR</span>
              </>
            ) : (
              <>
                <QrCode size={14} /> <span>Scan QR Code (Non-NFC)</span>
              </>
            )}
          </div>
        </div>
        <div className="fallback-stand-base" />
      </div>
    );
  }

  return (
    <>
      <div
        ref={containerRef}
        className="stage-3d-canvas"
        aria-label={`Interactive 3D model of ${product.name}`}
        role="img"
      />
      {!hasInteracted && !isMobile && (
        <span className="stage-3d-hint" aria-hidden="true">
          Drag 3D
        </span>
      )}
    </>
  );
}
