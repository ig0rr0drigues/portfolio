import type { Metadata, Viewport } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import localFont from 'next/font/local'
import { notFound } from 'next/navigation'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { revealBootScript, ScrollReveal } from '@/components/ScrollReveal'
import { getSettings } from '@/lib/data'
import { isLang, L, langs, type Lang } from '@/lib/i18n'
import '../globals.css'

// Fontes: Inter para textos e Space Grotesk nos títulos (teste no lugar da Unbounded).
// A Space Grotesk é variável (pesos 300 a 700 num arquivo só), o que permite a animação de peso no hover.
const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' })
const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-grotesk', display: 'swap' })
// TESTE: PIXO RETO (fonte do Igor) nos títulos. Caracteres que ela não tem (ý, @, setas) caem na Space Grotesk.
// O peso declarado como faixa evita que o navegador "engorde" a fonte artificialmente.
const pixo = localFont({ src: '../../fonts/PixoReto-Regular.otf', variable: '--font-pixo', weight: '100 900', display: 'swap' })

export const revalidate = 60

export function generateStaticParams() {
  return langs.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  const l = isLang(lang) ? lang : 'pt'
  const settings = await getSettings()
  const role = L(settings?.role, l) || (l === 'pt' ? 'Diretor de Arte' : 'Art Director')
  return {
    title: { default: `Igor Rodrigues — ${role}`, template: '%s — Igor Rodrigues' },
    description: L(settings?.intro, l) || undefined,
    alternates: { languages: { 'pt-BR': '/pt', en: '/en' } },
  }
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f4f2ee' },
    { media: '(prefers-color-scheme: dark)', color: '#0e0e0d' },
  ],
}

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params
  if (!isLang(raw)) notFound()
  const lang = raw as Lang
  const settings = await getSettings()
  return (
    <html lang={lang === 'pt' ? 'pt-BR' : 'en'} className={`${inter.variable} ${grotesk.variable} ${pixo.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: revealBootScript }} />
      </head>
      <body>
        <ScrollReveal />
        <Header lang={lang} />
        <main>{children}</main>
        <Footer lang={lang} settings={settings} />
      </body>
    </html>
  )
}
