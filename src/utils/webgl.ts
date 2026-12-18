let cachedWebGLResult: boolean | null = null;

export function isWebGLAvailable(): boolean {
  if (cachedWebGLResult !== null) return cachedWebGLResult;
  if (typeof window === "undefined" || typeof document === "undefined") {
    cachedWebGLResult = false;
    return false;
  }

  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");
    cachedWebGLResult = Boolean(gl);
    return cachedWebGLResult;
  } catch {
    cachedWebGLResult = false;
    return false;
  }
}

export function resetWebGLProbeCache() {
  cachedWebGLResult = null;
}
