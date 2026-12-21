import type { NextConfig } from "next";
const config: NextConfig = {
  serverExternalPackages: [
    "better-auth",
    "@better-auth/kysely-adapter",
    "pg",
    "@huggingface/transformers",
    "onnxruntime-node",
  ],
  outputFileTracingIncludes: {
    "/api/studio/render": [
      "./media/**/*",
      "./node_modules/@ffmpeg-installer/linux-x64/ffmpeg",
    ],
    "/api/studio/plan": [
      "./.models/e5/**/*",
      // Transformers resolves its native backend with createRequire at runtime.
      "./node_modules/onnxruntime-node/package.json",
      "./node_modules/onnxruntime-node/dist/*.js",
      "./node_modules/onnxruntime-common/package.json",
      "./node_modules/onnxruntime-common/dist/cjs/**/*.js",
      "./node_modules/onnxruntime-common/dist/cjs/package.json",
      "./node_modules/onnxruntime-node/bin/napi-v*/linux/x64/{libonnxruntime.so.1,onnxruntime_binding.node}",
    ],
  },
  outputFileTracingExcludes: {
    "/api/studio/plan": [
      "./node_modules/onnxruntime-node/bin/napi-v*/{win32,darwin}/**",
      "./node_modules/onnxruntime-node/bin/napi-v*/linux/arm64/**",
      "./node_modules/onnxruntime-node/bin/**/libonnxruntime_providers*",
      "./node_modules/onnxruntime-web/dist/*wasm*",
    ],
  },
  devIndicators: false,
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  async headers() {
    return [
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
    ];
  },
};
export default config;
