import logoSvg from 'super-tiny-icons/images/svg/facebook.svg'
import { defineSite } from '~/site'
import { waitForElement } from '~/utils'

const selectors = 'div[role="feed"], #ssrb_feed_start + div, .x1hc1fzr.x1unhpq9.x6o7n8i'

export default defineSite({
  id: 'facebook',
  logoSvg,
  name: 'Facebook',
  matches: url => url.host.replace('www.', '') === 'facebook.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Block home feed',
      matches: url => url.pathname === '/',
      css: `
        ${selectors} {
          display: none!important;
        }
      `,
      async update({ createWidget, muteMedia }) {
        const container = await waitForElement(selectors)
        if (!container) {
          return
        }
        muteMedia(container)

        const widget = createWidget(container)
        if (!widget) {
          return
        }

        container.after(widget)
      },
    },
  ],
})
