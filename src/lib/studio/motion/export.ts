import { record } from "../record";

const fps = 30;
export async function encode(
  canvas: HTMLCanvasElement,
  draw: (time: number) => void,
  duration: number,
  signal: AbortSignal,
  mode: (type: string) => void,
) {
  if ("VideoEncoder" in window) {
    const {
      canEncodeVideo,
      CanvasSource,
      BufferTarget,
      Output,
      Mp4OutputFormat,
      WebMOutputFormat,
      QUALITY_HIGH,
    } = await import("mediabunny");
    const config = {
      width: canvas.width,
      height: canvas.height,
      frameRate: fps,
      quality: QUALITY_HIGH,
    };
    for (const codec of ["avc", "vp9"] as const) {
      signal.throwIfAborted();
      if (!(await canEncodeVideo(codec, config))) continue;
      const mp4 = codec === "avc";
      const output = new Output({
        target: new BufferTarget(),
        format: mp4 ? new Mp4OutputFormat() : new WebMOutputFormat(),
      });
      const source = new CanvasSource(canvas, {
        codec,
        quality: QUALITY_HIGH,
        keyFrameInterval: 2,
      });
      output.addVideoTrack(source, { frameRate: fps });
      mode((mp4 ? "MP4" : "WebM") + " · ৩০ ফ্রেম/সেকেন্ড");
      let submitted = 0;
      try {
        await output.start();
        for (let i = 0; i < Math.round(duration * fps); i++) {
          signal.throwIfAborted();
          draw(i / fps);
          await source.add(i / fps, 1 / fps);
          submitted++;
          if (i % 6 === 5)
            await new Promise<void>((done) => setTimeout(done, 0));
        }
        signal.throwIfAborted();
        await output.finalize();
        const bytes = output.target.buffer;
        if (!bytes?.byteLength) throw Error("Empty export");
        return new Blob([bytes], { type: mp4 ? "video/mp4" : "video/webm" });
      } catch (error) {
        await output.cancel().catch(() => {});
        if (signal.aborted || submitted > 0) throw error;
      }
    }
  }
  mode("লাইভ রেকর্ডিং · ট্যাবটি খোলা রাখুন");
  return record(canvas, draw, duration, signal);
}
