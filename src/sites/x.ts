import logoSvg from 'super-tiny-icons/images/svg/x.svg'
import { defineSite } from '~/site'
import { mute, waitForElement } from '~/utils'

export default defineSite({
  id: 'x',
  logoSvg,
  name: 'X',
  matches: url => url.host.replace('www.', '') === 'x.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Block home feed',
      matches: () => true,
      css: `
        [data-testid="primaryColumn"] > div:last-child > div:nth-child(5) {
          width: 0px!important;
          height: 0px!important;
          overflow: hidden!important;
        }
      `,
      async update({ createWidget, signal }) {
        const container = await waitForElement(
          '[data-testid="primaryColumn"] > div:last-child > div:nth-child(5)',
        )
        if (!container || signal.aborted) {
          return
        }
        mute(container)

        const widget = createWidget(container)
        if (!widget) {
          return
        }

        widget.style.padding = '40px'
        container.after(widget)
      },
    },
    {
      id: 'sidebar-trends',
      name: 'Block sidebar trends',
      matches: () => true,
      css: `
        [data-testid="sidebarColumn"] section {
          display: none!important;
        }
      `,
      async update({ createWidget }) {
        const container = await waitForElement('[data-testid="sidebarColumn"] section')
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
    {
      id: 'sidebar-follow-suggestions',
      name: 'Block sidebar follow suggestions',
      matches: () => true,
      css: `
        [data-testid="sidebarColumn"] aside {
          display: none!important;
        }
      `,
      async update({ createWidget }) {
        const container = await waitForElement('[data-testid="sidebarColumn"] aside')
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
