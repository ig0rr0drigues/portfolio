import Link from 'next/link'
import { BackToTop } from '@/components/BackToTop'
import { Blocks } from '@/components/Blocks'
import { FluidText } from '@/components/FluidText'
import { Lines } from '@/components/RichText'
import { L, paragraphs, ui, type Lang } from '@/lib/i18n'
import type { Project, ProjectCard } from '@/lib/types'

/*
  Página de um projeto ou de uma peça do Arquivo: título, descrição, ficha técnica,
  blocos de conteúdo e o link para o próximo da mesma seção.
*/
type Props = {
  p: Project
  all: ProjectCard[]
  lang: Lang
  basePath: string
  backHref: string
  backLabel: string
  nextLabel: string
}

export function ProjectView({ p, all, lang, basePath, backHref, backLabel, nextLabel }: Props) {
  const t = ui[lang]
  const i = all.findIndex((x) => x.slug === p.slug)
  const next = all.length > 1 ? all[(i + 1) % all.length] : null
  const type = L(p.type, lang)
  const role = L(p.role, lang)
  const tagline = L(p.tagline, lang)
  const desc = paragraphs(L(p.description, lang))
  const team = (p.team || []).filter((m) => m.name)
  const recognition = (p.recognition || []).filter(Boolean)
  const meta = [type, p.year ? String(p.year) : '', p.client].filter(Boolean) as string[]
  const hasCredits = !!(role || p.client || p.agency || p.year || team.length || recognition.length)

  // A primeira imagem ou vídeo do case sobe para logo abaixo do título (primeira tela).
  const blocks = p.content || []
  const first = blocks[0]
  const hero = first && first._type !== 'textBlock' ? first : null
  const rest = hero ? blocks.slice(1) : blocks
  const heroImages = !hero ? 0 : hero._type === 'imageBlock' ? 1 : hero._type === 'imagePairBlock' ? 2 : hero._type === 'imageGridBlock' ? (hero.images || []).length : 0

  const isArchive = basePath.endsWith('/cacarecos')
  const listLabel = isArchive ? t.archive : t.work

  return (
    <div className="project-shell">
      {/* Lista lateral com todos os cases da seção (aparece em telas largas). */}
      <nav className="case-nav" aria-label={listLabel}>
        <p className="rotulo case-nav__label">{listLabel}</p>
        <ol className="case-nav__list">
          {all.map((x) => {
            const current = x.slug === p.slug
            return (
              <li key={x.slug}>
                <Link href={`${basePath}/${x.slug}`} className={`case-nav__link${current ? ' is-current' : ''}`} aria-current={current ? 'page' : undefined}>
                  {x.title}
                </Link>
              </li>
            )
          })}
        </ol>
      </nav>
    <article className="project-main">
      {/* Abertura compacta: título e uma linha de informações. A arte vem logo abaixo, na primeira tela. */}
      <header className="wrap project-head">
        <Link className="back" href={backHref}>
          <span aria-hidden="true">←</span> {backLabel}
        </Link>
        <h1 className="project-title">
          <span className="rise">
            <span>
              <FluidText text={p.title} />
            </span>
          </span>
        </h1>
        {tagline && (
          <p className="project-tagline reveal" style={{ '--d': '120ms' } as React.CSSProperties}>
            {tagline}
          </p>
        )}
        {meta.length > 0 && (
          <p className="project-type reveal" style={{ '--d': '200ms' } as React.CSSProperties}>
            {meta.join(' · ')}
          </p>
        )}
      </header>

      {hero && <Blocks blocks={[hero]} lang={lang} title={p.title} />}

      {desc.length > 0 && (
        <div className="block-boxes project-intro">
          <section className="box box--lead reveal">
            <div className="box__body">
              {desc.map((d, j) => (
                <p key={j}>
                  <Lines text={d} />
                </p>
              ))}
            </div>
          </section>
        </div>
      )}

      <Blocks blocks={rest} lang={lang} title={p.title} start={heroImages} eagerFirst={!hero} />

      {/* Ficha técnica no fim do case */}
      {hasCredits && (
        <section className="wrap project-credits" aria-label={t.credits}>
          <p className="rotulo project-credits__label">{t.credits}</p>
          <dl className="credits reveal">
            {role && (
              <div>
                <dt className="rotulo">{t.role}</dt>
                <dd>{role}</dd>
              </div>
            )}
            {p.client && (
              <div>
                <dt className="rotulo">{t.client}</dt>
                <dd>{p.client}</dd>
              </div>
            )}
            {p.agency && (
              <div>
                <dt className="rotulo">{t.agency}</dt>
                <dd>{p.agency}</dd>
              </div>
            )}
            {p.year && (
              <div>
                <dt className="rotulo">{t.year}</dt>
                <dd>{p.year}</dd>
              </div>
            )}
            {team.length > 0 && (
              <div className="wide">
                <dt className="rotulo">{t.team}</dt>
                <dd>
                  {team.map((m, j) => (
                    <span key={j} className="credits__person">
                      {(() => {
                        const r = lang === 'en' && m.roleEn ? m.roleEn : m.role
                        return r ? <><span className="credits__role">{r}</span> {m.name}</> : m.name
                      })()}
                    </span>
                  ))}
                </dd>
              </div>
            )}
            {recognition.length > 0 && (
              <div className="wide">
                <dt className="rotulo">{t.recognition}</dt>
                <dd>
                  {recognition.map((r, j) => (
                    <span key={j} style={{ display: 'block' }}>
                      {r}
                    </span>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </section>
      )}

      {next && next.slug !== p.slug && (
        <Link className="wrap next reveal" href={`${basePath}/${next.slug}`}>
          <span className="rotulo">{nextLabel}</span>
          <br />
          <span className="next__title">
            <FluidText text={next.title} /> →
          </span>
        </Link>
      )}
      <BackToTop label={t.toTop} />
    </article>
    </div>
  )
}
