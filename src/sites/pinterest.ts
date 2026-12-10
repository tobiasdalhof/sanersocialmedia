import logoSvg from '~/assets/pinterest.svg'
import { defineSite } from './site'

const feedSelector = '[data-test-id="homefeed-feed"]'
const relatedPinsSelector = '[data-test-id="relatedPins"]'

export default defineSite({
  id: 'pinterest',
  logoSvg,
  name: 'Pinterest',
  matches: url => url.host.replace('www.', '').includes('pinterest.'),
  modifications: [
    {
      id: 'home-feed',
      name: 'Home feed',
      matches: () => true,
      css: `
        ${feedSelector} {
          display: none!important;
        }
      `,
      update: ({ insertQuoteWidget }) =>
        insertQuoteWidget(feedSelector, {
          placement: 'after',
          muteMedia: true,
          style: { padding: '24px' },
        }),
    },
    {
      id: 'related-pins',
      name: 'Related pins',
      matches: url => url.pathname.includes('/pin/'),
      css: `
        ${relatedPinsSelector} {
          display: none!important;
        }
      `,
      update: ({ insertQuoteWidget }) =>
        insertQuoteWidget(relatedPinsSelector, {
          placement: 'after',
          muteMedia: true,
          style: { padding: '24px' },
        }),
    },
  ],
})
