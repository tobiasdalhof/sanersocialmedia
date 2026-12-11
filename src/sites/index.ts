import type { Site, SiteRule } from './site'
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
  x,
  instagram,
  tiktok,
  facebook,
  linkedin,
  reddit,
  pinterest,
  github,
  hackerNews,
  twitch,
  youtubeMobile,
] as const satisfies readonly Site[]

export type RegisteredSite = (typeof sites)[number]
export type SiteId = RegisteredSite['id']

type RuleKeyFor<T extends Site> = T extends Site ? `${T['id']}:${T['rules'][number]['id']}` : never

export type RuleKey = RuleKeyFor<RegisteredSite>

export function getSiteRuleEntries(site: RegisteredSite) {
  return site.rules.map((rule: SiteRule) => ({
    rule,
    // Iterating this site's rules keeps the pair valid.
    key: `${site.id}:${rule.id}` as RuleKey,
  }))
}
