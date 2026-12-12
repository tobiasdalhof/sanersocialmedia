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
          style: { padding: '40px' },
        }),
    },
    {
      id: 'explore-feed',
      name: 'Hide /explore feed',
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
          style: { padding: '40px' },
        }),
    },
    {
      id: 'sidebar-explore',
      name: 'Hide Explore link',
      group: 'Sidebar',
      matches: () => true,
      css: hideSidebarLink('explore'),
    },
    {
      id: 'sidebar-live',
      name: 'Hide LIVE link',
      group: 'Sidebar',
      matches: () => true,
      css: hideSidebarLink('live'),
    },
    {
      id: 'sidebar-short-dramas',
      name: 'Hide Short Dramas link',
      group: 'Sidebar',
      matches: () => true,
      css: hideSidebarLink('short-drama'),
    },
  ],
})
