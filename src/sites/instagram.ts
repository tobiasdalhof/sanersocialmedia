import logoSvg from '~/assets/instagram.svg'
import { defineSite } from './site'

const homeFeed = 'main > div:has([role="tablist"], [data-pagelet="story_tray"], article)'

export default defineSite({
  id: 'instagram',
  logoSvg,
  name: 'Instagram',
  matches: url => ['instagram.com', 'www.instagram.com'].includes(url.hostname),
  rules: [
    {
      id: 'home-feed',
      name: 'Hide home feed',
      matches: url => url.pathname === '/',
      css: `
        ${homeFeed} > :not([data-sanersocialmedia-widget]) {
          display: none!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(homeFeed, {
          placement: 'append',
          muteMedia: true,
        }),
    },
    {
      id: 'sidebar-reels',
      name: 'Hide Reels link',
      group: 'Sidebar',
      matches: () => true,
      css: `
        a[href="/reels/"]:not(main *) {
          display: none!important;
        }
      `,
    },
  ],
})
