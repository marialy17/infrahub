import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Sin esto, Turbopack sube directorios buscando la raíz del workspace y
  // puede toparse con un lockfile ajeno fuera del repo (ver warning
  // "ignored pnpm-lock.yaml ... outside the current Git repository") y
  // resolver una raíz equivocada. infrahub no es un monorepo — la raíz es
  // el propio directorio del proyecto.
  turbopack: {
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
