import logoSvg from '~/assets/twitch.svg'
import { defineSite } from './site'

const feedSelector = '.root-scrollable'

export default defineSite({
  id: 'twitch',
  logoSvg,
  name: 'Twitch',
  matches: url => url.host.replace('www.', '') === 'twitch.tv',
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
