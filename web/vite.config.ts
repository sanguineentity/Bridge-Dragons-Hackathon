import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, normalizePath } from "vite";
import react from "@vitejs/plugin-react";
import { viteStaticCopy } from "vite-plugin-static-copy";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const cesiumBuildRoot = normalizePath(
  path.resolve(currentDir, "node_modules/cesium/Build/Cesium")
);

const geojsonPlugin = {
  name: "vite-plugin-geojson-json",
  transform(code: string, id: string) {
    if (id.endsWith(".geojson")) {
      return {
        code: `export default ${code};`,
        map: null,
      };
    }
  },
};

export default defineConfig({
  plugins: [
    react(),
    geojsonPlugin,
    viteStaticCopy({
      targets: [
        { src: `${cesiumBuildRoot}/Workers/*`, dest: "cesium/Workers" },
        { src: `${cesiumBuildRoot}/ThirdParty/*`, dest: "cesium/ThirdParty" },
        { src: `${cesiumBuildRoot}/Assets/*`, dest: "cesium/Assets" },
        { src: `${cesiumBuildRoot}/Widgets/*`, dest: "cesium/Widgets" },
      ],
    }),
  ],
  define: {
    CESIUM_BASE_URL: JSON.stringify("/cesium/"),
  },
  build: {
    assetsInlineLimit: (filePath) => (filePath.endsWith(".svg") ? false : undefined),
  },
  server: {
    fs: {
      allow: [path.resolve(currentDir, "..")],
    },
  },
});
