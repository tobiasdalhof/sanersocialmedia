import logoSvg from '~/assets/facebook.svg'
import { defineSite } from './site'

// Some layouts expose neither a feed role nor the server-rendered feed marker.
const feedSelector =
  '[role="feed"], #ssrb_feed_start + div, [role="main"] .x1hc1fzr.x1unhpq9.x6o7n8i'

export default defineSite({
  id: 'facebook',
  logoSvg,
  name: 'Facebook',
  matches: url => ['facebook.com', 'www.facebook.com'].includes(url.hostname),
  rules: [
    {
      id: 'home-feed',
      name: 'Hide home feed',
      matches: url => url.pathname === '/',
      css: `
        ${feedSelector} {
          display: none!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(feedSelector, {
          placement: 'after',
          muteMedia: true,
        }),
    },
  ],
})
