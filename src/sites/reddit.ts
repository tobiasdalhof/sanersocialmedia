import type { ModificationContext } from '~/site'
import logoSvg from 'super-tiny-icons/images/svg/reddit.svg'
import { defineSite } from '~/site'
import { mute, waitForElement } from '~/utils'

const feedCss = `
  main > :not([data-sanersocialmedia-widget]) {
    display: none!important;
  }
`

async function updateFeed({ createWidget, signal }: ModificationContext) {
  const container = await waitForElement('main')
  if (!container || signal.aborted) {
    return
  }
  mute(container)

  const widget = createWidget(container)
  if (!widget) {
    return
  }

  widget.style.paddingTop = '25px'
  container.appendChild(widget)
}

export default defineSite({
  id: 'reddit',
  logoSvg,
  name: 'Reddit',
  matches: url => url.host.replace('www.', '') === 'reddit.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Block home feed',
      matches: url => url.pathname === '/',
      css: feedCss,
      update: updateFeed,
    },
    {
      id: 'subreddit-feed',
      name: 'Block subreddit feeds',
      matches: url => url.pathname.includes('/r/') && !url.pathname.includes('/comments/'),
      css: feedCss,
      update: updateFeed,
    },
  ],
})
