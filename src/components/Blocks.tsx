import { imageUrl, parseRatio, srcSet } from '@/lib/image'
import { L, ui, type Lang } from '@/lib/i18n'
import type { Block, SanityImg } from '@/lib/types'
import { VideoSet } from './VideoSet'
import { Vimeo, vimeoEmbedUrl } from './Vimeo'
import { pickRich, RichText } from './RichText'

function Img({ img, alt, sizes, ratio, eager }: { img: SanityImg; alt: string; sizes: string; ratio?: number; eager?: boolean }) {
  if (!img?.url) return null
  const w = img.w || 1600
  const h = ratio ? Math.round(w / ratio) : img.h || 900
  return (
    // A moldura (.media) arredonda os cantos e recorta o zoom da animação de entrada.
    <span className="media">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img
      src={imageUrl(img, 1600, ratio)}
      srcSet={srcSet(img, [800, 1600, 2400], ratio)}
      sizes={sizes}
      width={w}
      height={h}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
    </span>
  )
}

function Caption({ text }: { text: string }) {
  if (!text) return null
  return <p className="caption wrap">{text}</p>
}

export function Blocks({ blocks, lang, title, start = 0, eagerFirst = true }: { blocks: Block[]; lang: Lang; title: string; start?: number; eagerFirst?: boolean }) {
  const t = ui[lang]
  let n = start
  return (
    <div className="blocks">
      {groupTexts(blocks).map((item, i) => {
        if (Array.isArray(item)) {
          // Textos seguidos viram caixas lado a lado (duas por linha).
          return (
            <div key={item[0]._key} className="block-boxes">
              {item.map((b, j) => (
                <TextBox key={b._key} b={b} lang={lang} delay={j * 100} />
              ))}
            </div>
          )
        }
        const b = item
        switch (b._type) {
          case 'imageBlock':
            n++
            return (
              <figure key={b._key} className="block-image reveal reveal--media">
                <Img img={b.image} alt={`${title} — ${t.image} ${n}`} sizes="100vw" eager={eagerFirst && i === 0} />
                <Caption text={L(b.caption, lang)} />
              </figure>
            )
          case 'imagePairBlock': {
            const r = parseRatio(b.ratio, 4 / 5)
            n += 2
            return (
              <div key={b._key} className="block-pair reveal reveal--media">
                <Img img={b.left} alt={`${title} — ${t.image} ${n - 1}`} sizes="(max-width: 600px) 100vw, 50vw" ratio={r} />
                <Img img={b.right} alt={`${title} — ${t.image} ${n}`} sizes="(max-width: 600px) 100vw, 50vw" ratio={r} />
              </div>
            )
          }
          case 'imageGridBlock': {
            const imgs = (b.images || []).filter((x) => x?.url)
            if (!imgs.length) return null
            const r = parseRatio(b.ratio, 4 / 5)
            const cols = b.layout === 'grid2' ? 2 : Math.min(Math.max(imgs.length, 2), 4)
            return (
              <figure key={b._key} className={`block-grid block-grid--${cols}${b.layout === 'grid2' ? ' block-grid--wrap' : ''} reveal reveal--media`}>
                <div className="block-grid__row">
                  {imgs.map((img) => {
                    n++
                    return <Img key={`${b._key}-${n}`} img={img} alt={L(img?.alt, lang) || `${title} — ${t.image} ${n}`} sizes={`(max-width: 600px) 100vw, ${Math.round(100 / cols)}vw`} ratio={r} />
                  })}
                </div>
                <Caption text={L(b.caption, lang)} />
              </figure>
            )
          }
          case 'videoSetBlock': {
            const items = (b.videos || [])
              .map((v) => ({ key: v._key, src: v.url ? vimeoEmbedUrl(v.url, false, !!b.playOnView) : null, label: L(v.label, lang) }))
              .filter((v): v is { key: string; src: string; label: string } => !!v.src)
              .map((v) => ({ ...v, title: v.label ? `${title} — ${v.label}` : `${title} — ${t.video}` }))
            if (!items.length) return null
            const heading = L(b.heading, lang)
            const intro = L(b.intro, lang)
            return (
              <div key={b._key} className="block-videoset">
                {(heading || intro) && (
                  <div className="block-boxes">
                    <section className="box reveal">
                      {heading && <h2 className="box__label">{heading}</h2>}
                      {intro && (
                        <div className="box__body">
                          <p>{intro}</p>
                        </div>
                      )}
                    </section>
                  </div>
                )}
                <VideoSet items={items} ratio={parseRatio(b.ratio, 9 / 16)} playOnView={!!b.playOnView} />
              </div>
            )
          }
          case 'vimeoBlock':
            if (!b.url) return null
            return (
              <figure key={b._key} className="block-video reveal reveal--media">
                <div className="media media--video">
                  <Vimeo url={b.url} ratio={b.ratio} customWidth={b.customWidth} customHeight={b.customHeight} loop={b.loop} playOnView={b.playOnView} title={L(b.caption, lang) || `${title} — ${t.video}`} />
                </div>
                <Caption text={L(b.caption, lang)} />
              </figure>
            )
          default:
            return null
        }
      })}
    </div>
  )
}

type TextB = Extract<Block, { _type: 'textBlock' }>

// Junta blocos de texto seguidos num grupo, para mostrá-los como caixas lado a lado.
function groupTexts(blocks: Block[]): (Block | TextB[])[] {
  const out: (Block | TextB[])[] = []
  for (const b of blocks) {
    if (b._type === 'textBlock') {
      const last = out[out.length - 1]
      if (Array.isArray(last)) last.push(b)
      else out.push([b])
    } else out.push(b)
  }
  return out
}

// Caixa de texto: rótulo pequeno em cinza e o texto logo abaixo.
function TextBox({ b, lang, delay }: { b: TextB; lang: Lang; delay: number }) {
  const heading = L(b.heading, lang)
  const body = pickRich(b.body, lang)
  if (!heading && !body.length) return null
  return (
    <section className="box reveal" style={{ '--d': `${delay}ms` } as React.CSSProperties}>
      {heading && <h2 className="box__label">{heading}</h2>}
      {body.length > 0 && (
        <div className="box__body">
          <RichText blocks={body} />
        </div>
      )}
    </section>
  )
}
