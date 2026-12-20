export function recordingType() {
  if (
    typeof MediaRecorder === "undefined" ||
    !HTMLCanvasElement.prototype.captureStream
  )
    return;
  return [
    "video/mp4;codecs=avc1.42001f",
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
  ].find((type) => MediaRecorder.isTypeSupported(type));
}

// Record in real time. Abort if the tab is hidden because background tabs throttle animation.
export async function record(
  canvas: HTMLCanvasElement,
  draw: (time: number) => void,
  duration: number,
  signal: AbortSignal,
) {
  const mimeType = recordingType();
  if (!mimeType) throw new Error("Recording unsupported");
  const stream = canvas.captureStream(30);
  try {
    return await new Promise<Blob>((resolve, reject) => {
      const recorder = new MediaRecorder(stream, {
        mimeType,
        videoBitsPerSecond: 4_000_000,
      });
      const chunks: Blob[] = [];
      let frame = 0;
      function stop() {
        cancelAnimationFrame(frame);
        signal.removeEventListener("abort", abort);
        document.removeEventListener("visibilitychange", visibility);
        if (recorder.state !== "inactive") recorder.stop();
      }
      function abort() {
        reject(new DOMException("Cancelled", "AbortError"));
        stop();
      }
      function visibility() {
        if (document.hidden) abort();
      }
      recorder.ondataavailable = ({ data }) => {
        if (data.size) chunks.push(data);
      };
      recorder.onerror = () => {
        reject(new Error("Recording failed"));
        stop();
      };
      recorder.onstop = () => {
        stop();
        if (!chunks.length) reject(new Error("Empty recording"));
        else resolve(new Blob(chunks, { type: mimeType.split(";")[0] }));
      };
      signal.throwIfAborted();
      recorder.start();
      signal.addEventListener("abort", abort);
      document.addEventListener("visibilitychange", visibility);
      const start = performance.now();
      function tick() {
        try {
          const elapsed = (performance.now() - start) / 1000;
          draw(Math.min(elapsed, duration));
          if (elapsed >= duration) stop();
          else frame = requestAnimationFrame(tick);
        } catch (error) {
          reject(error);
          stop();
        }
      }
      tick();
    });
  } finally {
    stream.getTracks().forEach((track) => track.stop());
  }
}
