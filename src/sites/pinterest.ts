import logoSvg from '~/assets/pinterest.svg'
import { defineSite } from './site'

const feedSelector = '[data-test-id="homefeed-feed"]'

export default defineSite({
  id: 'pinterest',
  logoSvg,
  name: 'Pinterest',
  matches: url => url.host.replace('www.', '').includes('pinterest.'),
  rules: [
    {
      id: 'home-feed',
      name: 'Hide home feed',
      matches: url => url.pathname === '/',
      css: `
        /* Preserve the grid dimensions used by Pinterest's infinite scroll. */
        ${feedSelector},
        ${feedSelector} * {
          visibility: hidden!important;
        }

        html:has(${feedSelector}) {
          overflow-y: hidden!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(feedSelector, {
          placement: 'before',
          muteMedia: true,
          style: { padding: '24px' },
        }),
    },
  ],
})
