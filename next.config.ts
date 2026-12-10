import type { NextConfig } from "next";

const IMMUTABLE = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Photos in public/photos are pre-sized self-hosted copies (480/800/1200 px plus the original, see
  // scripts/build-photo-variants.mjs). A custom loader maps each srcset width to one of them, so next/image
  // emits real srcset/sizes without running sharp on the small Render instance.
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes: [480, 800, 1200, 1800],
    imageSizes: [160, 320],
  },
  // Static images never change under the same name (a new picture gets a new file name), so they can be cached for a year.
  async headers() {
    return [
      { source: "/photos/:path*", headers: IMMUTABLE },
      { source: "/:path*.(svg|png|jpg|jpeg|webp|avif|gif|ico)", headers: IMMUTABLE },
    ];
  },
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
