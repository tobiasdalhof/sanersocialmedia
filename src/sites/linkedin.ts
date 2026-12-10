import logoSvg from '~/assets/linkedin.svg'
import { defineSite } from './site'

const feedSelector = 'div[data-testid="mainFeed"]'
const sidebarFeedSelector = '.scaffold-layout__aside .feed-follows-module'

export default defineSite({
  id: 'linkedin',
  logoSvg,
  name: 'LinkedIn',
  matches: url => url.host.replace('www.', '') === 'linkedin.com',
  rules: [
    {
      id: 'home-feed',
      name: 'Hide home feed',
      matches: url => ['/', '/feed', '/feed/'].includes(url.pathname),
      css: `
        ${feedSelector} {
          display: none!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(feedSelector, {
          placement: 'before',
          muteMedia: true,
          style: { paddingTop: '10px' },
        }),
    },
    {
      id: 'sidebar-follow-suggestions',
      name: 'Hide sidebar follow suggestions',
      matches: () => true,
      css: `
        ${sidebarFeedSelector} {
          display: none!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(sidebarFeedSelector, {
          placement: 'after',
          style: { padding: '20px' },
        }),
    },
  ],
})
