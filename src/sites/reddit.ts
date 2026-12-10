import type { ModificationContext } from './site'
import logoSvg from '~/assets/reddit.svg'
import { defineSite } from './site'

const feedSelector = 'main'

const feedCss = `
  ${feedSelector} > :not([data-sanersocialmedia-widget]) {
    display: none!important;
  }
`

function updateFeed({ insertQuoteWidget }: ModificationContext) {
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
  modifications: [
    {
      id: 'home-feed',
      name: 'Home feed',
      matches: url => url.pathname === '/',
      css: feedCss,
      update: updateFeed,
    },
    {
      id: 'subreddit-feed',
      name: 'Subreddit feeds',
      matches: url => url.pathname.includes('/r/') && !url.pathname.includes('/comments/'),
      css: feedCss,
      update: updateFeed,
    },
  ],
})
