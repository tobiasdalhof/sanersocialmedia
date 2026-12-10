import logoSvg from '~/assets/twitch.svg'
import { defineSite } from './site'

const feedSelector = '.root-scrollable'

export default defineSite({
  id: 'twitch',
  logoSvg,
  name: 'Twitch',
  matches: url => url.host.replace('www.', '') === 'twitch.tv',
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
          placement: 'before',
          muteMedia: true,
          style: { padding: '30px' },
        }),
    },
  ],
})
