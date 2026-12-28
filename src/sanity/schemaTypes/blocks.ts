import { defineArrayMember, defineField, defineType } from 'sanity'

// Os blocos que você empilha dentro de um projeto.

export const imageBlock = defineType({
  name: 'imageBlock',
  title: 'Imagem',
  type: 'object',
  fields: [
    defineField({
      name: 'image',
      title: 'Imagem',
      type: 'image',
      options: { hotspot: true },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'caption',
      title: 'Legenda (opcional)',
      type: 'localeString',
    }),
  ],
  preview: {
    select: { media: 'image', caption: 'caption.pt' },
    prepare: ({ media, caption }) => ({ title: caption || 'Imagem', subtitle: 'Largura total', media }),
  },
})

export const imagePairBlock = defineType({
  name: 'imagePairBlock',
  title: 'Duas imagens lado a lado',
  type: 'object',
  fields: [
    defineField({ name: 'left', title: 'Imagem da esquerda', type: 'image', options: { hotspot: true }, validation: (r) => r.required() }),
    defineField({ name: 'right', title: 'Imagem da direita', type: 'image', options: { hotspot: true }, validation: (r) => r.required() }),
    defineField({
      name: 'ratio',
      title: 'Proporção',
      type: 'string',
      description: 'As duas imagens são recortadas na mesma proporção. Use o "hotspot" de cada imagem para escolher o centro do recorte.',
      options: {
        list: [
          { title: 'Vertical 4:5', value: '4:5' },
          { title: 'Quadrada 1:1', value: '1:1' },
          { title: 'Vertical 3:4', value: '3:4' },
          { title: 'Horizontal 16:9', value: '16:9' },
        ],
        layout: 'radio',
      },
      initialValue: '4:5',
    }),
  ],
  preview: {
    select: { media: 'left' },
    prepare: ({ media }) => ({ title: 'Duas imagens', subtitle: 'Lado a lado', media }),
  },
})

export const imageGridBlock = defineType({
  name: 'imageGridBlock',
  title: 'Grade de imagens (2 a 4)',
  type: 'object',
  fields: [
    defineField({
      name: 'images',
      title: 'Imagens',
      type: 'array',
      description: 'De 2 a 4 imagens, na ordem em que aparecem (da esquerda para a direita). Arraste para reordenar.',
      of: [
        defineArrayMember({
          type: 'image',
          options: { hotspot: true },
          fields: [defineField({ name: 'alt', title: 'Descrição da imagem (acessibilidade)', type: 'localeString' })],
        }),
      ],
      options: { layout: 'grid' },
      validation: (r) => r.required().min(2).max(4),
    }),
    defineField({
      name: 'ratio',
      title: 'Proporção',
      type: 'string',
      description: 'Todas as imagens são recortadas na mesma proporção. Use o "hotspot" de cada uma para escolher o centro do recorte.',
      options: {
        list: [
          { title: 'Vertical 4:5', value: '4:5' },
          { title: 'Vertical 9:16 (stories)', value: '9:16' },
          { title: 'Vertical 3:4', value: '3:4' },
          { title: 'Quadrada 1:1', value: '1:1' },
          { title: 'Horizontal 16:9', value: '16:9' },
        ],
        layout: 'radio',
      },
      initialValue: '4:5',
    }),
    defineField({
      name: 'layout',
      title: 'Arranjo',
      type: 'string',
      options: {
        list: [
          { title: 'Todas numa linha', value: 'row' },
          { title: 'Duas por linha (4 imagens = grade 2×2)', value: 'grid2' },
        ],
        layout: 'radio',
      },
      initialValue: 'row',
    }),
    defineField({ name: 'caption', title: 'Legenda (opcional)', type: 'localeString' }),
  ],
  preview: {
    select: { images: 'images', media: 'images.0' },
    prepare: ({ images, media }) => {
      const n = Array.isArray(images) ? images.length : 0
      return { title: `Grade de ${n || '—'} imagens`, subtitle: 'Lado a lado', media }
    },
  },
})

export const videoSetBlock = defineType({
  name: 'videoSetBlock',
  title: 'Série de vídeos (Vimeo, lado a lado)',
  type: 'object',
  description: 'Vídeos lado a lado; no celular viram um carrossel. Sem tocar sozinho: ao dar play em um, os outros pausam.',
  fields: [
    defineField({ name: 'heading', title: 'Título (opcional)', type: 'localeString' }),
    defineField({ name: 'intro', title: 'Texto de apoio (opcional)', type: 'localeText' }),
    defineField({
      name: 'videos',
      title: 'Vídeos',
      type: 'array',
      validation: (r) => r.required().min(2).max(4),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'videoItem',
          fields: [
            defineField({ name: 'url', title: 'Link do Vimeo', type: 'url', validation: (r) => r.required() }),
            defineField({ name: 'label', title: 'Nome (aparece embaixo e no título acessível)', type: 'localeString' }),
          ],
          preview: { select: { title: 'label.pt', subtitle: 'url' } },
        }),
      ],
    }),
    defineField({
      name: 'ratio',
      title: 'Proporção',
      type: 'string',
      options: { list: [{ title: 'Vertical 9:16', value: '9:16' }, { title: 'Vertical 4:5', value: '4:5' }, { title: 'Quadrada 1:1', value: '1:1' }, { title: 'Horizontal 16:9', value: '16:9' }], layout: 'radio' },
      initialValue: '9:16',
    }),
    defineField({
      name: 'playOnView',
      title: 'Tocar quando chegar no centro da tela',
      type: 'boolean',
      description: 'Todos começam sem som e em loop quando a série chega ao meio da tela. Ao ligar o som de um, os outros ficam mudos.',
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: 'heading.pt', videos: 'videos' },
    prepare: ({ title, videos }) => ({ title: title || 'Série de vídeos', subtitle: `${Array.isArray(videos) ? videos.length : 0} vídeos` }),
  },
})

export const textBlock = defineType({
  name: 'textBlock',
  title: 'Texto',
  type: 'object',
  fields: [
    defineField({ name: 'heading', title: 'Título (opcional)', type: 'localeString' }),
    defineField({ name: 'body', title: 'Texto', type: 'localeRich', validation: (r) => r.required() }),
  ],
  preview: {
    select: { heading: 'heading.pt', body: 'body.pt' },
    prepare: ({ heading, body }) => {
      const first = Array.isArray(body)
        ? (body[0]?.children || []).map((c: { text?: string }) => c.text || '').join('')
        : String(body || '')
      return { title: heading || first.slice(0, 60) || 'Texto', subtitle: 'Texto' }
    },
  },
})

export const vimeoBlock = defineType({
  name: 'vimeoBlock',
  title: 'Vídeo do Vimeo',
  type: 'object',
  fields: [
    defineField({
      name: 'url',
      title: 'Link do vídeo no Vimeo',
      type: 'url',
      description: 'Cole o link do vídeo, por exemplo https://vimeo.com/123456789. Vídeos não listados também funcionam.',
      validation: (r) =>
        r.required().custom((value) =>
          !value || /vimeo\.com\/(?:.*\/)?\d+/.test(String(value)) ? true : 'Esse link não parece ser do Vimeo.'
        ),
    }),
    defineField({
      name: 'ratio',
      title: 'Formato do vídeo',
      type: 'string',
      description: 'Automático usa a proporção original do vídeo no Vimeo. Use Personalizado se o vídeo for privado e o formato sair errado.',
      options: {
        list: [
          { title: 'Automático (proporção original do vídeo)', value: 'auto' },
          { title: 'Horizontal 16:9', value: '16:9' },
          { title: 'Vertical 9:16', value: '9:16' },
          { title: 'Quadrado 1:1', value: '1:1' },
          { title: 'Vertical 4:5', value: '4:5' },
          { title: 'Cinema 21:9', value: '21:9' },
          { title: 'Personalizado (digitar largura e altura)', value: 'custom' },
        ],
        layout: 'radio',
      },
      initialValue: 'auto',
    }),
    defineField({
      name: 'customWidth',
      title: 'Largura do vídeo (px)',
      type: 'number',
      description: 'Ex.: 1920',
      hidden: ({ parent }) => parent?.ratio !== 'custom',
    }),
    defineField({
      name: 'customHeight',
      title: 'Altura do vídeo (px)',
      type: 'number',
      description: 'Ex.: 736',
      hidden: ({ parent }) => parent?.ratio !== 'custom',
    }),
    defineField({
      name: 'loop',
      title: 'Tocar sozinho, sem som, em loop',
      type: 'boolean',
      description: 'Bom para vídeos curtos que funcionam como imagem animada. Desligado: o visitante aperta o play.',
      initialValue: false,
    }),
    defineField({
      name: 'playOnView',
      title: 'Tocar quando chegar no centro da tela',
      type: 'boolean',
      description: 'Começa sem som e em loop quando o vídeo chega ao meio da tela, e pausa ao sair. Os controles continuam, para ligar o som.',
      initialValue: false,
      hidden: ({ parent }) => !!parent?.loop,
    }),
    defineField({ name: 'caption', title: 'Legenda (opcional)', type: 'localeString' }),
  ],
  preview: {
    select: { url: 'url', caption: 'caption.pt' },
    prepare: ({ url, caption }) => ({ title: caption || 'Vídeo do Vimeo', subtitle: url }),
  },
})
