import type { RuleContext } from './site'
import logoSvg from '~/assets/instagram.svg'
import { defineSite } from './site'

const homeFeed = 'main > div:has([role="tablist"], [data-pagelet="story_tray"], article)'
const searchRow = ':has(input:is([type="text"], [type="search"]))'
const exploreFeed = `main > div${searchRow}`
const reelsFeed = 'main'

function feedCss(container: string, keep?: string) {
  const visible = keep
    ? `[data-sanersocialmedia-widget], ${keep}`
    : '[data-sanersocialmedia-widget]'
  return `
    ${container} > :not(${visible}) {
      display: none!important;
    }
  `
}

function updateFeed(container: string) {
  return ({ insertQuoteWidget }: RuleContext) =>
    insertQuoteWidget(container, {
      placement: 'append',
      muteMedia: true,
      style: {
        width: '100%',
        maxWidth: '630px',
        boxSizing: 'border-box',
        marginInline: 'auto',
        padding: '25px',
      },
    })
}

export default defineSite({
  id: 'instagram',
  logoSvg,
  name: 'Instagram',
  matches: url => url.host.replace('www.', '') === 'instagram.com',
  rules: [
    {
      id: 'home-feed',
      name: 'Hide home feed',
      matches: url => url.pathname === '/',
      css: feedCss(homeFeed),
      updateDom: updateFeed(homeFeed),
    },
    {
      id: 'explore-feed',
      name: 'Hide /explore feed',
      matches: url => ['/explore', '/explore/'].includes(url.pathname),
      css: feedCss(exploreFeed, searchRow),
      updateDom: updateFeed(exploreFeed),
    },
    {
      id: 'reels-feed',
      name: 'Hide /reels feed',
      matches: url => url.pathname === '/reels' || url.pathname.startsWith('/reels/'),
      // Keep the viewer's scroll geometry so Instagram doesn't advance through hidden reels.
      css: `
        ${reelsFeed} {
          position: relative;
        }
        ${reelsFeed} > :not([data-sanersocialmedia-widget]) {
          visibility: hidden!important;
        }
        ${reelsFeed} > [data-sanersocialmedia-widget] {
          position: absolute;
          inset: 0;
          height: fit-content;
          margin-block: auto;
        }
      `,
      updateDom: updateFeed(reelsFeed),
    },
    {
      id: 'sidebar-reels',
      name: 'Hide Reels link',
      group: 'Sidebar',
      matches: () => true,
      css: `
        [data-visualcompletion="ignore-dynamic"]:has(a[href="/direct/inbox/"]) a[href="/reels/"]:not(main *) {
          display: none!important;
        }
      `,
    },
  ],
})
