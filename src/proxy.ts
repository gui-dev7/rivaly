import { NextResponse, type NextRequest } from "next/server";

/**
 * proxy.ts — Content-Security-Policy com nonce (Next.js 16: o antigo
 * "middleware" agora se chama "proxy").
 *
 * A cada requisição de página nasce um nonce aleatório. O Next.js lê o CSP
 * do cabeçalho da requisição e aplica o nonce sozinho nos scripts do
 * framework; qualquer <script> injetado por um atacante fica sem nonce e o
 * navegador recusa.
 *
 *   script-src  só scripts com o nonce desta resposta ('strict-dynamic'
 *               deixa esses scripts carregarem os chunks do próprio app)
 *   style-src   folhas da própria origem e <style> com nonce;
 *               style-src-attr 'unsafe-inline' libera SÓ atributos style=""
 *               (larguras de barras de progresso), nunca <style> ou script
 *   img-src     a própria origem, data:/blob: (SVGs gerados) e a CDN da RAWG
 *   connect-src só a própria API: o navegador nunca fala com a RAWG
 *   frame-src   só o player sem cookies do YouTube (vídeo da apresentação)
 */
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";

  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'nonce-${nonce}'`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data: blob: https://media.rawg.io",
    "font-src 'self'",
    `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
    "frame-src https://www.youtube-nocookie.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      // Tudo, menos a API (CSP próprio em next.config.ts) e arquivos estáticos.
      source: "/((?!api|_next/static|_next/image|icon.png|apple-icon.png|assets|fonts).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
