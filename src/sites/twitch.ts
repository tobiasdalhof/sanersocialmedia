import logoSvg from 'super-tiny-icons/images/svg/twitch.svg'
import { defineSite } from '~/site'
import { waitForElement } from '~/utils'

export default defineSite({
  id: 'twitch',
  logoSvg,
  name: 'Twitch',
  matches: url => url.host.replace('www.', '') === 'twitch.tv',
  modifications: [
    {
      id: 'home-feed',
      name: 'Block home feed',
      matches: url => url.pathname === '/',
      css: `
        .root-scrollable {
          display: none!important;
        }
      `,
      async update({ createWidget, muteMedia }) {
        const container = await waitForElement('.root-scrollable')
        if (!container) {
          return
        }
        muteMedia(container)

        const widget = createWidget(container)
        if (!widget) {
          return
        }

        widget.style.padding = '30px'
        container.before(widget)
      },
    },
  ],
})
