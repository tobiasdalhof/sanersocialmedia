import type { RuleContext } from './site'
import logoSvg from '~/assets/instagram.svg'
import { defineSite } from './site'

const feedSelector = 'main[role=main]'
const feedCss = `
  ${feedSelector} > :not([data-sanersocialmedia-widget]) {
    display: none!important;
  }
`

function updateFeed({ insertQuoteWidget }: RuleContext) {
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
  rules: [
    {
      id: 'home-feed',
      name: 'Hide home feed',
      matches: url => ['/'].includes(url.pathname),
      css: feedCss,
      updateDom: updateFeed,
    },
    {
      id: 'explore-feed',
      name: 'Hide /explore feed',
      matches: url => ['/explore', '/explore/'].includes(url.pathname),
      css: feedCss,
      updateDom: updateFeed,
    },
    {
      id: 'reels-feed',
      name: 'Hide /reels feed',
      matches: url => url.pathname.includes('/reels'),
      css: feedCss,
      updateDom: updateFeed,
    },
  ],
})
