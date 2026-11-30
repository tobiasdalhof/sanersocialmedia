import logoSvg from 'super-tiny-icons/images/svg/linkedin.svg'
import { defineSite } from '~/site'
import { waitForElement } from '~/utils'

export default defineSite({
  id: 'linkedin',
  logoSvg,
  name: 'LinkedIn',
  matches: url => url.host.replace('www.', '') === 'linkedin.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Block home feed',
      matches: url => ['/', '/feed', '/feed/'].includes(url.pathname),
      css: `
        div[data-testid="mainFeed"] {
          display: none!important;
        }
      `,
      async update({ createWidget, muteMedia }) {
        const container = await waitForElement('div[data-testid="mainFeed"]')
        if (!container) {
          return
        }
        muteMedia(container)

        const widget = createWidget(container)
        if (!widget) {
          return
        }

        widget.style.paddingTop = '10px'
        container.before(widget)
      },
    },
    {
      id: 'sidebar-feed',
      name: 'Block sidebar feed',
      matches: () => true,
      css: `
        .scaffold-layout__aside .feed-follows-module {
          display: none!important;
        }
      `,
      async update({ createWidget }) {
        const container = await waitForElement('.scaffold-layout__aside .feed-follows-module')
        if (!container) {
          return
        }

        const widget = createWidget(container)
        if (!widget) {
          return
        }

        widget.style.padding = '20px'
        container.after(widget)
      },
    },
  ],
})
