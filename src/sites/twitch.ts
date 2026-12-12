import logoSvg from '~/assets/twitch.svg'
import { defineSite } from './site'

const feedSelector = '[data-a-target="root-scroller"]'

export default defineSite({
  id: 'twitch',
  logoSvg,
  name: 'Twitch',
  matches: url => ['twitch.tv', 'www.twitch.tv'].includes(url.hostname),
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
          placement: 'before',
          muteMedia: true,
          style: { padding: '30px' },
        }),
    },
  ],
})
