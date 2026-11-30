import type { ModificationContext } from '~/site'
import logoSvg from 'super-tiny-icons/images/svg/hackernews.svg'
import { defineSite } from '~/site'
import { waitForElement } from '~/utils'

const feedContainerSelector = '#hnmain > tbody > tr:nth-child(3) > td'
const hideHomeFeedCss = `
  ${feedContainerSelector} > table {
    display: none!important;
  }
`
const hideFeedChildrenCss = `
  ${feedContainerSelector} > :not([data-sanersocialmedia-widget]) {
    display: none!important;
  }
`

async function updateFeed({ createWidget }: ModificationContext) {
  const container = await waitForElement(feedContainerSelector)
  if (!container) {
    return
  }

  const widget = createWidget(container)
  if (!widget) {
    return
  }

  widget.style.padding = '25px'
  container.appendChild(widget)
}

export default defineSite({
  id: 'hacker-news',
  logoSvg,
  name: 'Hacker News',
  matches: url => url.host === 'news.ycombinator.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Block home feed',
      matches: url => ['/', '/news'].includes(url.pathname),
      css: hideHomeFeedCss,
      update: updateFeed,
    },
    {
      id: 'newest-feed',
      name: 'Block /newest feed',
      matches: url => url.pathname === '/newest',
      css: hideFeedChildrenCss,
      update: updateFeed,
    },
    {
      id: 'front-feed',
      name: 'Block /front feed',
      matches: url => url.pathname === '/front',
      css: hideFeedChildrenCss,
      update: updateFeed,
    },
  ],
})
