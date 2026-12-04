import type { NextConfig } from "next";

/**
 * Cabeçalhos de segurança que valem para TODAS as respostas.
 * O Content-Security-Policy das páginas é montado por requisição em
 * src/proxy.ts (precisa de um nonce novo a cada visita). As rotas da API
 * recebem aqui um CSP fixo e mínimo, porque só devolvem JSON.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  // Não anuncia "X-Powered-By: Next.js".
  poweredByHeader: false,
  reactStrictMode: true,

  // CSP com nonce exige páginas renderizadas por requisição; Cache Components
  // (que gera um "shell" estático sem nonce) fica desligado. Ver docs/decisoes-fase4.md.
  cacheComponents: false,

  images: {
    // Só a CDN de imagens da RAWG, e só o caminho de mídia.
    remotePatterns: [{ protocol: "https", hostname: "media.rawg.io", pathname: "/media/**" }],
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/api/:path*",
        headers: [{ key: "Content-Security-Policy", value: "default-src 'none'; frame-ancestors 'none'" }],
      },
    ];
  },
};

export default nextConfig;
