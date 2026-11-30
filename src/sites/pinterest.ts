import logoSvg from 'super-tiny-icons/images/svg/pinterest.svg'
import { defineSite } from '~/site'
import { mute, waitForElement } from '~/utils'

export default defineSite({
  id: 'pinterest',
  logoSvg,
  name: 'Pinterest',
  matches: url => url.host.replace('www.', '').includes('pinterest.'),
  modifications: [
    {
      id: 'home-feed',
      name: 'Block home feed',
      matches: () => true,
      css: `
        [data-test-id="homefeed-feed"] {
          display: none!important;
        }
      `,
      async update({ createWidget, signal }) {
        const container = await waitForElement('[data-test-id="homefeed-feed"]')
        if (!container || signal.aborted) {
          return
        }
        mute(container)

        const widget = createWidget(container)
        if (!widget) {
          return
        }

        widget.style.padding = '24px'
        container.after(widget)
      },
    },
    {
      id: 'related-pins',
      name: 'Block related pins',
      matches: url => url.pathname.includes('/pin/'),
      css: `
        [data-test-id="relatedPins"] {
          display: none!important;
        }
      `,
      async update({ createWidget, signal }) {
        const container = await waitForElement('[data-test-id="relatedPins"]')
        if (!container || signal.aborted) {
          return
        }
        mute(container)

        const widget = createWidget(container)
        if (!widget) {
          return
        }

        widget.style.padding = '24px'
        container.after(widget)
      },
    },
  ],
})
