import type { ModificationContext } from '~/site'
import logoSvg from 'super-tiny-icons/images/svg/instagram.svg'
import { defineSite } from '~/site'
import { mute, waitForElement } from '~/utils'

const feedSelector = 'main[role=main]'
const feedCss = `
  ${feedSelector} > :not([data-sanersocialmedia-widget]) {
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

  widget.style.padding = '25px 50px'
  container.appendChild(widget)
}

export default defineSite({
  id: 'instagram',
  logoSvg,
  name: 'Instagram',
  matches: url => url.host.replace('www.', '') === 'instagram.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Block home feed',
      matches: url => ['/'].includes(url.pathname),
      css: feedCss,
      update: updateFeed,
    },
    {
      id: 'explore',
      name: 'Block /explore feed',
      matches: url => ['/explore', '/explore/'].includes(url.pathname),
      css: feedCss,
      update: updateFeed,
    },
    {
      id: 'reels',
      name: 'Block /reels feed',
      matches: url => url.pathname.includes('/reels'),
      css: feedCss,
      update: updateFeed,
    },
  ],
})
