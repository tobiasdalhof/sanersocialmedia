import logoSvg from '~/assets/x.svg'
import { defineSite } from './site'

const feedSelector = '[data-testid="primaryColumn"] > div:last-child > div:nth-child(5)'
const trendsSelector = '[data-testid="sidebarColumn"] section'
const followSuggestionsSelector = '[data-testid="sidebarColumn"] aside'

export default defineSite({
  id: 'x',
  logoSvg,
  name: 'X',
  matches: url => url.host.replace('www.', '') === 'x.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Home feed',
      matches: () => true,
      css: `
        ${feedSelector} {
          width: 0px!important;
          height: 0px!important;
          overflow: hidden!important;
        }
      `,
      update: ({ insertQuoteWidget }) =>
        insertQuoteWidget(feedSelector, {
          placement: 'after',
          muteMedia: true,
          style: { padding: '40px' },
        }),
    },
    {
      id: 'sidebar-trends',
      name: 'Sidebar trends',
      matches: () => true,
      css: `
        ${trendsSelector} {
          display: none!important;
        }
      `,
      update: ({ insertQuoteWidget }) =>
        insertQuoteWidget(trendsSelector, {
          placement: 'after',
          style: { padding: '20px' },
        }),
    },
    {
      id: 'sidebar-follow-suggestions',
      name: 'Sidebar follow suggestions',
      matches: () => true,
      css: `
        ${followSuggestionsSelector} {
          display: none!important;
        }
      `,
      update: ({ insertQuoteWidget }) =>
        insertQuoteWidget(followSuggestionsSelector, {
          placement: 'after',
          style: { padding: '20px' },
        }),
    },
  ],
})
