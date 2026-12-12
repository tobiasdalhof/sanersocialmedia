import logoSvg from '~/assets/tiktok.svg'
import { defineSite } from './site'

const homePageSelector = '#main-content-homepage_hot'
const homeFeedSelector = `${homePageSelector} #column-list-container`
const exploreFeedSelector = '#main-content-explore_page'

function hideSidebarLink(navItem: string) {
  const linkSelector = `[data-e2e="nav-${navItem}"]`
  return `
    h2:has(${linkSelector}),
    ${linkSelector} {
      display: none!important;
    }
  `
}

export default defineSite({
  id: 'tiktok',
  logoSvg,
  name: 'TikTok',
  matches: url => ['tiktok.com', 'www.tiktok.com'].includes(url.hostname),
  rules: [
    {
      id: 'home-feed',
      name: 'Hide home feed',
      group: 'Feeds',
      matches: url => url.pathname === '/',
      css: `
        ${homeFeedSelector} > :not([data-sanersocialmedia-widget]),
        ${homePageSelector} [data-e2e^="feed-navigation-"] {
          display: none!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(homeFeedSelector, {
          placement: 'append',
          muteMedia: true,
        }),
    },
    {
      id: 'explore-feed',
      name: 'Hide Explore feed',
      group: 'Feeds',
      matches: url => url.pathname === '/explore' || url.pathname === '/explore/',
      css: `
        ${exploreFeedSelector} > :not([data-sanersocialmedia-widget]) {
          display: none!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(exploreFeedSelector, {
          placement: 'append',
          muteMedia: true,
        }),
    },
    {
      id: 'explore-link',
      name: 'Hide Explore link',
      group: 'Navigation',
      matches: () => true,
      css: hideSidebarLink('explore'),
    },
    {
      id: 'live-link',
      name: 'Hide LIVE link',
      group: 'Navigation',
      matches: () => true,
      css: hideSidebarLink('live'),
    },
    {
      id: 'short-dramas-link',
      name: 'Hide Short Dramas link',
      group: 'Navigation',
      matches: () => true,
      css: hideSidebarLink('short-drama'),
    },
  ],
})
