import logoSvg from '~/assets/github.svg'
import { defineSite } from './site'

const feedSelector = '#dashboard'

export default defineSite({
  id: 'github',
  logoSvg,
  name: 'GitHub',
  matches: url => url.host.replace('www.', '') === 'github.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Home feed',
      matches: url => url.pathname === '/',
      css: `
        ${feedSelector}, [aria-label="Explore"] {
          display: none!important;
        }
      `,
      update: ({ insertQuoteWidget }) => insertQuoteWidget(feedSelector, { placement: 'after' }),
    },
  ],
})
