/*
  Vídeos do Vimeo que tocam quando chegam ao centro da tela e pausam ao sair.
  Começam sem som (regra dos navegadores para tocar sozinho) e em loop; os controles do player
  continuam, para a pessoa ligar o som. Se ela ligar o som de um, os outros do mesmo grupo ficam mudos.
  Conversa com o player pela API de mensagens do Vimeo.
*/
const ORIGIN = 'https://player.vimeo.com'

export function playWhenCentered(root: HTMLElement): () => void {
  if (typeof window === 'undefined') return () => undefined
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => undefined

  const frames = () => Array.from(root.querySelectorAll('iframe'))
  const post = (f: HTMLIFrameElement, method: string, value?: unknown) =>
    f.contentWindow?.postMessage(JSON.stringify(value === undefined ? { method } : { method, value }), ORIGIN)
  const ready = new Set<HTMLIFrameElement>()
  let inView = false

  const onMessage = (e: MessageEvent) => {
    if (e.origin !== ORIGIN) return
    const from = frames().find((f) => f.contentWindow === e.source)
    if (!from) return
    let data: { event?: string; data?: { volume?: number } } | null = null
    try {
      data = typeof e.data === 'string' ? JSON.parse(e.data) : e.data
    } catch {
      return
    }
    if (data?.event === 'ready') {
      ready.add(from)
      post(from, 'addEventListener', 'volumechange')
      post(from, inView ? 'play' : 'pause')
    }
    // Som ligado em um vídeo: os outros do grupo ficam mudos.
    if (data?.event === 'volumechange' && (data.data?.volume ?? 0) > 0) {
      frames().forEach((f) => f !== from && post(f, 'setVolume', 0))
    }
  }
  window.addEventListener('message', onMessage)

  const io = new IntersectionObserver(
    (entries) => {
      const hit = entries.some((en) => en.isIntersecting)
      if (hit === inView) return
      inView = hit
      ready.forEach((f) => post(f, hit ? 'play' : 'pause'))
    },
    { rootMargin: '-30% 0px -30% 0px', threshold: 0 }
  )
  io.observe(root)

  return () => {
    io.disconnect()
    window.removeEventListener('message', onMessage)
  }
}
