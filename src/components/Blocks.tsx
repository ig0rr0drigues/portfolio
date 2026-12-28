import { imageUrl, parseRatio, srcSet } from '@/lib/image'
import { L, ui, type Lang } from '@/lib/i18n'
import type { Block, SanityImg } from '@/lib/types'
import { Vimeo } from './Vimeo'
import { pickRich, RichText } from './RichText'
import { FluidText } from './FluidText'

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
      {blocks.map((b, i) => {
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
            const cols = Math.min(Math.max(imgs.length, 2), 4)
            return (
              <figure key={b._key} className={`block-grid block-grid--${cols} reveal reveal--media`}>
                <div className="block-grid__row">
                  {imgs.map((img) => {
                    n++
                    return <Img key={`${b._key}-${n}`} img={img} alt={`${title} — ${t.image} ${n}`} sizes={`(max-width: 600px) 100vw, ${Math.round(100 / cols)}vw`} ratio={r} />
                  })}
                </div>
                <Caption text={L(b.caption, lang)} />
              </figure>
            )
          }
          case 'textBlock': {
            const heading = L(b.heading, lang)
            const body = pickRich(b.body, lang)
            if (!heading && !body.length) return null
            return (
              <section key={b._key} className={`block-text wrap${heading ? '' : ' block-text--plain'}`}>
                {heading && (
                  <h2 className="block-text__heading reveal">
                    <FluidText text={heading} radius={3} />
                  </h2>
                )}
                <div className="block-text__body reveal" style={{ '--d': '120ms' } as React.CSSProperties}>
                  <RichText blocks={body} />
                </div>
              </section>
            )
          }
          case 'vimeoBlock':
            if (!b.url) return null
            return (
              <figure key={b._key} className="block-video reveal reveal--media">
                <div className="media media--video">
                  <Vimeo url={b.url} ratio={b.ratio} customWidth={b.customWidth} customHeight={b.customHeight} loop={b.loop} title={L(b.caption, lang) || `${title} — ${t.video}`} />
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
