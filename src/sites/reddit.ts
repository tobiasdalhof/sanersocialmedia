import type { RuleContext } from './site'
import logoSvg from '~/assets/reddit.svg'
import { defineSite } from './site'

const feedSelector = 'main'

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
  matches: url => url.host.replace('www.', '') === 'reddit.com',
  rules: [
    {
      id: 'home-feed',
      name: 'Home feed',
      matches: url => url.pathname === '/',
      css: feedCss,
      updateDom: updateFeed,
    },
    {
      id: 'subreddit-feed',
      name: 'Subreddit feeds',
      matches: url => url.pathname.includes('/r/') && !url.pathname.includes('/comments/'),
      css: feedCss,
      updateDom: updateFeed,
    },
  ],
})
