import type { LocalizedRich } from '@/components/RichText'

export type Localized = { pt?: string; en?: string }

export type SanityImg = {
  url?: string
  w?: number
  h?: number
  hotspot?: { x: number; y: number } | null
  alt?: Localized
} | null

export type ProjectCard = {
  title: string
  slug: string
  year?: number
  type?: Localized
  cover: SanityImg
  coverVideo?: string | null
  coverVimeo?: string | null
  section?: 'work' | 'archive'
}

export type Block =
  | { _type: 'imageBlock'; _key: string; image: SanityImg; caption?: Localized }
  | { _type: 'imagePairBlock'; _key: string; left: SanityImg; right: SanityImg; ratio?: string }
  | { _type: 'imageGridBlock'; _key: string; images?: SanityImg[]; ratio?: string; layout?: 'row' | 'grid2'; caption?: Localized }
  | { _type: 'videoSetBlock'; _key: string; heading?: Localized; intro?: Localized; ratio?: string; playOnView?: boolean; videos?: { _key: string; url?: string; label?: Localized }[] }
  | { _type: 'textBlock'; _key: string; heading?: Localized; body?: LocalizedRich }
  | { _type: 'vimeoBlock'; _key: string; url?: string; ratio?: string; customWidth?: number; customHeight?: number; loop?: boolean; playOnView?: boolean; caption?: Localized }

export type Project = ProjectCard & {
  client?: string
  agency?: string
  role?: Localized
  description?: Localized
  tagline?: Localized
  seoDescription?: Localized
  team?: { _key: string; role?: string; roleEn?: string; name?: string }[]
  recognition?: string[]
  content?: Block[]
}

export type Settings = {
  role?: Localized
  intro?: Localized
  aboutLead?: Localized
  aboutBody?: Localized
  aboutPhoto?: SanityImg
  aboutVideo?: string | null
  aboutVimeo?: string | null
  archiveIntro?: Localized
  experience?: { _key: string; start?: string; end?: string; company?: string; role?: Localized; city?: string }[]
  awards?: { _key: string; year?: string; festival?: string; level?: string; work?: string; category?: string }[]
  tools?: string[]
  education?: Localized[]
  offClock?: Localized
  email?: string
  linkedin?: string
  instagram?: string
} | null
