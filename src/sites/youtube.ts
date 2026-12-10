import type { ModificationContext } from '~/site'
import logoSvg from 'super-tiny-icons/images/svg/youtube.svg'
import { defineSite } from '~/site'
import { waitForElement } from '~/utils'

const homeFeedSelector = 'ytd-browse[page-subtype="home"] #primary'
const subscriptionsFeedSelector = 'ytd-browse[page-subtype="subscriptions"] #primary'
const hideShortsShelfCss = `
  ytd-rich-shelf-renderer[is-shorts] {
    display: none!important;
  }
`

function hideFeedCss(selector: string) {
  return `
    ${selector} {
      display: none!important;
    }
  `
}

async function updateFeed(selector: string, { createWidget, muteMedia }: ModificationContext) {
  const container = await waitForElement(selector)
  if (!container) {
    return
  }

  muteMedia(container)

  const widget = createWidget(container)
  if (!widget) {
    return
  }

  widget.style.padding = '40px'
  container.after(widget)
}

export default defineSite({
  id: 'youtube',
  logoSvg,
  name: 'YouTube',
  matches: url => url.host.replace('www.', '') === 'youtube.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Home feed',
      group: 'Home',
      matches: url => url.pathname === '/',
      css: hideFeedCss(homeFeedSelector),
      update: context => updateFeed(homeFeedSelector, context),
    },
    {
      id: 'home-feed-shorts',
      name: 'Shorts on home',
      group: 'Home',
      matches: url => url.pathname === '/',
      css: hideShortsShelfCss,
    },
    {
      id: 'video-sidebar-suggestions',
      name: 'Sidebar recommendations',
      group: 'Video',
      matches: () => true,
      css: `
        #secondary #related {
          display: none!important;
        }
      `,
      async update({ createWidget }) {
        const container = await waitForElement('#secondary #related')
        if (!container) {
          return
        }
        const widget = createWidget(container)
        if (!widget) {
          return
        }

        widget.style.paddingBottom = '40px'
        container.after(widget)
      },
    },
    {
      id: 'video-comments',
      name: 'Comments',
      group: 'Video',
      matches: () => true,
      css: `
        #comments #contents {
          opacity: 0!important;
          height: 0px!important;
          overflow: hidden!important;
        }
      `,
      async update({ createWidget }) {
        const container = await waitForElement('#comments #contents')
        if (!container) {
          return
        }
        const widget = createWidget(container)
        if (!widget) {
          return
        }

        widget.style.paddingBottom = '40px'
        container.after(widget)
      },
    },
    {
      id: 'video-end-recommendations',
      name: 'End screen recommendations',
      group: 'Video',
      matches: url => url.href.includes('/watch?v='),
      css: `
        .ytp-fullscreen-grid-main-content {
          display: none!important;
        }
      `,
    },
    {
      id: 'shorts',
      name: 'Shorts feed',
      group: 'Shorts',
      matches: url => url.pathname.includes('/shorts/'),
      css: `
        ytd-shorts {
          opacity: 0!important;
          height: 0px!important;
          overflow: hidden!important;
        }
      `,
      async update({ createWidget, muteMedia }) {
        const container = await waitForElement('ytd-shorts')
        if (!container) {
          return
        }

        muteMedia(container)

        const widget = createWidget(container)
        if (!widget) {
          return
        }

        widget.style.padding = '40px'
        widget.style.width = '100%'
        container.after(widget)
      },
    },
    {
      id: 'subscriptions-feed',
      name: 'Subscriptions feed',
      group: 'Subscriptions',
      matches: url => url.pathname === '/feed/subscriptions',
      css: hideFeedCss(subscriptionsFeedSelector),
      update: context => updateFeed(subscriptionsFeedSelector, context),
    },
    {
      id: 'subscriptions-feed-shorts',
      name: 'Shorts in subscriptions',
      group: 'Subscriptions',
      matches: url => url.pathname === '/feed/subscriptions',
      css: hideShortsShelfCss,
    },
    {
      id: 'search-results-shorts',
      name: 'Shorts in search results',
      group: 'Shorts',
      matches: url => url.pathname === '/results',
      css: `
        grid-shelf-view-model {
          display: none!important;
        }
      `,
    },
  ],
})
