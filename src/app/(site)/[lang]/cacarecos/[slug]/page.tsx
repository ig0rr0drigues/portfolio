import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { ProjectView } from '@/components/ProjectView'
import { getArchive, getProject } from '@/lib/data'
import { imageUrl } from '@/lib/image'
import { isLang, L, ui, type Lang } from '@/lib/i18n'

export const revalidate = 60
// Peças novas publicadas no painel ganham página sem precisar refazer o site.
export const dynamicParams = true

type Props = { params: Promise<{ lang: string; slug: string }> }

export async function generateStaticParams() {
  const items = await getArchive()
  return items.flatMap((p) => [{ lang: 'pt', slug: p.slug }, { lang: 'en', slug: p.slug }])
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: raw, slug } = await params
  const lang: Lang = isLang(raw) ? raw : 'pt'
  const p = await getProject(slug)
  if (!p) return {}
  const cover = imageUrl(p.cover, 1200, 1200 / 630)
  return {
    title: p.title,
    description: (L(p.seoDescription, lang) || L(p.description, lang)).slice(0, 160) || undefined,
    openGraph: cover ? { images: [{ url: cover, width: 1200, height: 630 }] } : undefined,
  }
}

export default async function ArchiveItemPage({ params }: Props) {
  const { lang: raw, slug } = await params
  const lang: Lang = isLang(raw) ? raw : 'pt'
  const [p, all] = await Promise.all([getProject(slug), getArchive()])
  if (!p) notFound()
  // Projeto que voltou para Trabalhos: o link leva para o endereço certo.
  if (p.section !== 'archive') permanentRedirect(`/${lang}/projetos/${slug}`)
  return (
    <ProjectView
      p={p}
      all={all}
      lang={lang}
      basePath={`/${lang}/cacarecos`}
      backHref={`/${lang}/cacarecos`}
      backLabel={ui[lang].archiveBack}
      nextLabel={ui[lang].archiveNext}
    />
  )
}
