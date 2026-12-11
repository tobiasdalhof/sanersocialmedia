import type { RuleContext } from './site'
import logoSvg from '~/assets/hackernews.svg'
import { defineSite } from './site'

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

function updateFeed({ insertQuoteWidget }: RuleContext) {
  return insertQuoteWidget(feedContainerSelector, {
    placement: 'append',
    style: { padding: '25px' },
  })
}

export default defineSite({
  id: 'hacker-news',
  logoSvg,
  name: 'Hacker News',
  matches: url => url.host === 'news.ycombinator.com',
  rules: [
    {
      id: 'home-feed',
      name: 'Hide home feed',
      matches: url => ['/', '/news'].includes(url.pathname),
      css: hideHomeFeedCss,
      updateDom: updateFeed,
    },
    {
      id: 'newest-feed',
      name: 'Hide /newest feed',
      matches: url => url.pathname === '/newest',
      css: hideFeedChildrenCss,
      updateDom: updateFeed,
    },
    {
      id: 'front-feed',
      name: 'Hide /front feed',
      matches: url => url.pathname === '/front',
      css: hideFeedChildrenCss,
      updateDom: updateFeed,
    },
  ],
})
