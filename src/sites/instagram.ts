import type { ModificationContext } from './site'
import logoSvg from '~/assets/instagram.svg'
import { defineSite } from './site'

const feedSelector = 'main[role=main]'
const feedCss = `
  ${feedSelector} > :not([data-sanersocialmedia-widget]) {
    display: none!important;
  }
`

function updateFeed({ insertQuoteWidget }: ModificationContext) {
  return insertQuoteWidget(feedSelector, {
    placement: 'append',
    muteMedia: true,
    style: { padding: '25px 50px' },
  })
}

export default defineSite({
  id: 'instagram',
  logoSvg,
  name: 'Instagram',
  matches: url => url.host.replace('www.', '') === 'instagram.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Home feed',
      matches: url => ['/'].includes(url.pathname),
      css: feedCss,
      update: updateFeed,
    },
    {
      id: 'explore',
      name: 'Explore feed',
      matches: url => ['/explore', '/explore/'].includes(url.pathname),
      css: feedCss,
      update: updateFeed,
    },
    {
      id: 'reels',
      name: 'Reels feed',
      matches: url => url.pathname.includes('/reels'),
      css: feedCss,
      update: updateFeed,
    },
  ],
})
