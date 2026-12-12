import logoSvg from '~/assets/linkedin.svg'
import { defineSite } from './site'

const feedSelector = '[data-testid="mainFeed"]'
const sidebarPeopleSelector = 'aside [componentkey]:has(> * > a[href$="/mynetwork/discover-hub/"])'
const sidebarGamesSelector = 'aside #feedRightNavGamesComponentRef'
// Ad dialogs have their own footers. Keep the one with LinkedIn's links and copyright.
const aboutLink = 'a[href^="https://about.linkedin.com/"]'
const feedSidebarSelector = `main:has(${feedSelector}) aside:has(footer ${aboutLink})`
const feedSidebarCardsSelector = `${feedSidebarSelector} :not(:has(${aboutLink}), footer:has(${aboutLink}) *)`

export default defineSite({
  id: 'linkedin',
  logoSvg,
  name: 'LinkedIn',
  matches: url => ['linkedin.com', 'www.linkedin.com'].includes(url.hostname),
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
          placement: 'after',
          muteMedia: true,
          style: { paddingTop: '10px' },
        }),
    },
    {
      id: 'sidebar-recommendations',
      name: 'Hide sidebar recommendations',
      matches: () => true,
      css: `
        .scaffold-layout__aside .feed-follows-module,
        ${sidebarPeopleSelector},
        ${sidebarGamesSelector},
        ${feedSidebarCardsSelector} {
          display: none!important;
        }
      `,
    },
  ],
})
