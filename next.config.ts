import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // O endereço raiz abre o site em português.
  async redirects() {
    return [
      { source: '/', destination: '/pt', permanent: false },
      // A seção Arquivo virou Cacarecos: links antigos continuam funcionando.
      { source: '/:lang(pt|en)/arquivo', destination: '/:lang/cacarecos', permanent: true },
      { source: '/:lang(pt|en)/arquivo/:slug', destination: '/:lang/cacarecos/:slug', permanent: true },
    ]
  },
}

export default nextConfig
