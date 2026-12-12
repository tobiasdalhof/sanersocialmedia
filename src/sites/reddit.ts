import type { RuleContext } from './site'
import logoSvg from '~/assets/reddit.svg'
import { defineSite } from './site'

const feedSelector = 'main:has(shreddit-feed)'

const feedCss = `
  ${feedSelector} > :not([data-sanersocialmedia-widget]) {
    display: none!important;
  }
`

function updateFeed({ insertQuoteWidget }: RuleContext) {
  return insertQuoteWidget(feedSelector, {
    placement: 'append',
    muteMedia: true,
    style: { paddingTop: '25px' },
  })
}

export default defineSite({
  id: 'reddit',
  logoSvg,
  name: 'Reddit',
  matches: url => ['reddit.com', 'www.reddit.com'].includes(url.hostname),
  rules: [
    {
      id: 'home-feed',
      name: 'Hide home feed',
      matches: url => url.pathname === '/',
      css: feedCss,
      updateDom: updateFeed,
    },
    {
      id: 'subreddit-feed',
      name: 'Hide /r/* feeds',
      matches: url => url.pathname.startsWith('/r/') && !url.pathname.includes('/comments/'),
      css: feedCss,
      updateDom: updateFeed,
    },
  ],
})
