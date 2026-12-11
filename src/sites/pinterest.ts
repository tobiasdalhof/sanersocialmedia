import logoSvg from '~/assets/pinterest.svg'
import { defineSite } from './site'

const feedSelector = '[data-test-id="homefeed-feed"]'
const relatedPinsSelector = '[data-test-id="relatedPins"]'

export default defineSite({
  id: 'pinterest',
  logoSvg,
  name: 'Pinterest',
  matches: url => url.host.replace('www.', '').includes('pinterest.'),
  rules: [
    {
      id: 'home-feed',
      name: 'Hide home feed',
      matches: () => true,
      css: `
        ${feedSelector} {
          display: none!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(feedSelector, {
          placement: 'after',
          muteMedia: true,
          style: { padding: '24px' },
        }),
    },
    {
      id: 'related-pins',
      name: 'Hide related pins',
      matches: url => url.pathname.includes('/pin/'),
      css: `
        ${relatedPinsSelector} {
          display: none!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(relatedPinsSelector, {
          placement: 'after',
          muteMedia: true,
          style: { padding: '24px' },
        }),
    },
  ],
})
