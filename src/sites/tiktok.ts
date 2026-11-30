import logoSvg from 'super-tiny-icons/images/svg/tiktok.svg'
import { defineSite } from '~/site'
import { mute, waitForElement } from '~/utils'

export default defineSite({
  id: 'tiktok',
  logoSvg,
  name: 'TikTok',
  matches: url => url.host.replace('www.', '') === 'tiktok.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Block home feed',
      matches: url => url.pathname === '/',
      css: `
        [data-e2e="recommend-list-item-container"] {
          display: none!important;
        }
      `,
      async update({ createWidget, signal }) {
        const container = await waitForElement('[data-e2e="recommend-list-item-container"]')
        if (!container || signal.aborted) {
          return
        }
        mute(container)
        const widget = createWidget(container)
        if (widget) {
          widget.style.padding = '40px'
          container.before(widget)
        }
      },
    },
    {
      id: 'video-comments',
      name: 'Block video comments',
      matches: url => url.pathname.includes('/video/'),
      css: `
        .e1vrjtg50,
        .e1395o4f9 {
          opacity: 0!important;
          height: 0px!important;
          overflow: hidden!important;
        }
      `,
      update({ createWidget }) {
        waitForElement('.e178qcw44').then(container => {
          if (!container) {
            return
          }

          const widget = createWidget(container)
          if (!widget) {
            return
          }

          widget.style.paddingTop = '10px'
          container.after(widget)
        })
        waitForElement('.e1v8eaq60').then(container => {
          if (!container) {
            return
          }

          const widget = createWidget(container)
          if (!widget) {
            return
          }

          widget.style.paddingTop = '10px'
          container.before(widget)
        })
      },
    },
  ],
})
