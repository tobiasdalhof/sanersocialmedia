import logoSvg from 'super-tiny-icons/images/svg/github.svg'
import { defineSite } from '~/site'
import { waitForElement } from '~/utils'

export default defineSite({
  id: 'github',
  logoSvg,
  name: 'GitHub',
  matches: url => url.host.replace('www.', '') === 'github.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Block home feed',
      matches: url => url.pathname === '/',
      css: `
        #dashboard, [aria-label="Explore"] {
          display: none!important;
        }
      `,
      async update({ createWidget }) {
        const container = await waitForElement('#dashboard')
        if (!container) {
          return
        }

        const widget = createWidget(container)
        if (!widget) {
          return
        }

        container.after(widget)
      },
    },
  ],
})
