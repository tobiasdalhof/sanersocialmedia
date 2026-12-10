import type { Site, SiteModification } from './site'
import facebook from './facebook'
import github from './github'
import hackerNews from './hacker-news'
import instagram from './instagram'
import linkedin from './linkedin'
import pinterest from './pinterest'
import reddit from './reddit'
import tiktok from './tiktok'
import twitch from './twitch'
import x from './x'
import youtube from './youtube'
import youtubeMobile from './youtube-mobile'

export const sites = [
  youtube,
  youtubeMobile,
  x,
  instagram,
  facebook,
  tiktok,
  pinterest,
  linkedin,
  twitch,
  reddit,
  github,
  hackerNews,
] as const satisfies readonly Site[]

export type RegisteredSite = (typeof sites)[number]
export type SiteId = RegisteredSite['id']

type ModificationKeyFor<T extends Site> = T extends Site
  ? `${T['id']}:${T['modifications'][number]['id']}`
  : never

export type ModificationKey = ModificationKeyFor<RegisteredSite>

export function getSiteModificationEntries(site: RegisteredSite) {
  return site.modifications.map((modification: SiteModification) => ({
    modification,
    // Iterating this site's modifications keeps the pair valid.
    key: `${site.id}:${modification.id}` as ModificationKey,
  }))
}
