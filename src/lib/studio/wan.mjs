export const looks = {
  cinema: [
    "সিনেমাটিক",
    "Cinematic science documentary, natural light, subtle film grain, slow tracking shot.",
  ],
  ink: [
    "কালি ও জলরং",
    "Animated watercolor on textured paper, fluid ink outlines and soft washes.",
  ],
  clay: [
    "ক্লে অ্যানিমেশন",
    "Handcrafted clay stop motion, miniature set, tactile details and softbox lighting.",
  ],
  retro: [
    "রেট্রো সাই-ফাই",
    "Retro science fiction, saturated neon, deep blue shadows, analog film.",
  ],
};
function node(class_type, inputs) {
  return { class_type, inputs };
}
export function workflow(prompt, look, portrait, seed) {
  if (!Object.hasOwn(looks, look) || !prompt.trim() || prompt.length > 1200)
    throw new Error("Invalid shot");
  return {
    1: node("UNETLoader", {
      unet_name: "wan2.1_t2v_1.3B_fp16.safetensors",
      weight_dtype: "default",
    }),
    2: node("CLIPLoader", {
      clip_name: "umt5_xxl_fp8_e4m3fn_scaled.safetensors",
      type: "wan",
      device: "default",
    }),
    3: node("VAELoader", { vae_name: "wan_2.1_vae.safetensors" }),
    4: node("CLIPTextEncode", {
      clip: ["2", 0],
      text: looks[look][1] + " " + prompt.trim(),
    }),
    5: node("CLIPTextEncode", {
      clip: ["2", 0],
      text: "text, logos, watermark, still image, motion blur, unstable camera, distortion",
    }),
    6: node("EmptyHunyuanLatentVideo", {
      width: portrait ? 432 : 768,
      height: portrait ? 768 : 432,
      length: 65,
      batch_size: 1,
    }),
    7: node("ModelSamplingSD3", { model: ["1", 0], shift: 8 }),
    8: node("KSampler", {
      model: ["7", 0],
      positive: ["4", 0],
      negative: ["5", 0],
      latent_image: ["6", 0],
      seed,
      steps: 25,
      cfg: 6,
      sampler_name: "uni_pc",
      scheduler: "simple",
      denoise: 1,
    }),
    9: node("VAEDecodeTiled", {
      samples: ["8", 0],
      vae: ["3", 0],
      tile_size: 256,
      overlap: 64,
      temporal_size: 32,
      temporal_overlap: 8,
    }),
    10: node("CreateVideo", { images: ["9", 0], fps: 16 }),
    11: node("SaveVideo", {
      video: ["10", 0],
      filename_prefix: "kokkhopoth/shot",
      format: "mp4",
      codec: "h264",
    }),
  };
}

export function outputFile(record) {
  if (record?.status?.status_str === "error") throw Error("Generation failed");
  const output = record?.outputs?.["11"];
  const file = (output?.images ?? output?.videos ?? output?.gifs)?.[0];
  if (!file) {
    if (record?.status?.completed) throw Error("Missing video");
    return null;
  }
  if (
    file.type !== "output" ||
    file.subfolder !== "kokkhopoth" ||
    !/^shot[_0-9-]+\.mp4$/.test(file.filename)
  )
    throw Error("Unexpected output");
  return new URLSearchParams({
    filename: file.filename,
    subfolder: file.subfolder,
    type: "output",
  });
}
