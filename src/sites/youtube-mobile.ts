import type { ModificationContext } from '~/site'
import logoSvg from 'super-tiny-icons/images/svg/youtube.svg'
import { defineSite } from '~/site'
import { mute, waitForElement } from '~/utils'

const feedSelector = '.page-container'
const feedCss = `
  ${feedSelector} {
    display: none!important;
  }
`

async function updateFeed({ createWidget, signal }: ModificationContext) {
  const container = await waitForElement(feedSelector)
  if (!container || signal.aborted) {
    return
  }
  mute(container)

  const widget = createWidget(container)
  if (!widget) {
    return
  }

  widget.style.padding = '20px'
  container.after(widget)
}

export default defineSite({
  id: 'youtube-mobile',
  logoSvg,
  name: 'YouTube Mobile',
  matches: url => url.host === 'm.youtube.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Block home feed',
      matches: url => url.pathname === '/',
      css: feedCss,
      update: updateFeed,
    },
    {
      id: 'video-suggestions',
      name: 'Block /watch recommendations below video',
      matches: url => url.href.includes('/watch?v='),
      css: `
        .related-items-container {
          display: none!important;
        }
      `,
      async update({ createWidget }) {
        const container = await waitForElement('.related-items-container')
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
      id: 'shorts',
      name: 'Block /shorts feed',
      matches: url => url.pathname.includes('/shorts/'),
      css: `
        shorts-video {
          display: none!important;
        }
      `,
      async update({ createWidget, signal }) {
        const container = await waitForElement('shorts-video')
        if (!container || signal.aborted) {
          return
        }
        mute(container)

        const widget = createWidget(container)
        if (!widget) {
          return
        }

        widget.style.padding = '80px 20px'
        container.after(widget)
      },
    },
    {
      id: 'subscriptions-feed',
      name: 'Block /feed/subscriptions feed',
      matches: url => url.pathname === '/feed/subscriptions',
      css: feedCss,
      update: updateFeed,
    },
  ],
})
