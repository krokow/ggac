import type { NextConfig } from 'next';

/**
 * Deux cibles :
 *  - DEPLOY_TARGET=pages : export statique pour la démo sur GitHub Pages (données d'exemple, sessions simulées)
 *  - par défaut : application Node complète (VPS)
 */
const isPages = process.env.DEPLOY_TARGET === 'pages';
const basePath = isPages ? process.env.PAGES_BASE_PATH ?? '/ggac' : '';

const nextConfig: NextConfig = {
  ...(isPages ? { output: 'export' as const, trailingSlash: true } : {}),
  basePath,
  images: { unoptimized: true },
  agentRules: false,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
    NEXT_PUBLIC_DEMO: isPages ? '1' : process.env.NEXT_PUBLIC_DEMO ?? '1',
  },
};

export default nextConfig;
