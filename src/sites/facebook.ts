import logoSvg from '~/assets/facebook.svg'
import { defineSite } from './site'

const feedSelector = 'div[role="feed"], #ssrb_feed_start + div, .x1hc1fzr.x1unhpq9.x6o7n8i'

export default defineSite({
  id: 'facebook',
  logoSvg,
  name: 'Facebook',
  matches: url => url.host.replace('www.', '') === 'facebook.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Home feed',
      matches: url => url.pathname === '/',
      css: `
        ${feedSelector} {
          display: none!important;
        }
      `,
      update: ({ insertQuoteWidget }) =>
        insertQuoteWidget(feedSelector, {
          placement: 'after',
          muteMedia: true,
        }),
    },
  ],
})
