'use client'

import { useEffect, useRef } from 'react'
import { playWhenCentered } from '@/lib/playOnView'

/*
  Série de vídeos do Vimeo lado a lado (no celular, carrossel com rolagem lateral).
  Os vídeos têm som e só tocam quando a pessoa dá play. Ao dar play em um, os outros pausam
  (pela API de mensagens do player do Vimeo).
*/
const ORIGIN = 'https://player.vimeo.com'

export function VideoSet({ items, ratio, playOnView }: { items: { key: string; src: string; title: string; label: string }[]; ratio: number; playOnView?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = ref.current
    if (!root) return
    // Tocam juntos ao chegar no centro da tela (sem som, em loop).
    if (playOnView) return playWhenCentered(root)
    const frames = () => Array.from(root.querySelectorAll('iframe'))
    const post = (f: HTMLIFrameElement, method: string, value?: unknown) =>
      f.contentWindow?.postMessage(JSON.stringify(value === undefined ? { method } : { method, value }), ORIGIN)

    const onMessage = (e: MessageEvent) => {
      if (e.origin !== ORIGIN) return
      const from = frames().find((f) => f.contentWindow === e.source)
      if (!from) return
      let data: { event?: string } | null = null
      try {
        data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data
      } catch {
        return
      }
      if (data?.event === 'ready') post(from, 'addEventListener', 'play')
      if (data?.event === 'play') frames().forEach((f) => f !== from && post(f, 'pause'))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [playOnView])

  return (
    <div ref={ref} className="video-set reveal reveal--media" style={{ '--n': items.length } as React.CSSProperties}>
      {items.map((v) => (
        <figure key={v.key} className="video-set__item">
          <div className="media media--video">
            <div className="vimeo" style={{ aspectRatio: String(ratio) }}>
              <iframe src={v.src} title={v.title} loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
            </div>
          </div>
        </figure>
      ))}
    </div>
  )
}
