import type { ModificationContext } from './site'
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

function updateFeed({ insertQuoteWidget }: ModificationContext) {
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
  modifications: [
    {
      id: 'home-feed',
      name: 'Home feed',
      matches: url => ['/', '/news'].includes(url.pathname),
      css: hideHomeFeedCss,
      update: updateFeed,
    },
    {
      id: 'newest-feed',
      name: 'Newest feed',
      matches: url => url.pathname === '/newest',
      css: hideFeedChildrenCss,
      update: updateFeed,
    },
    {
      id: 'front-feed',
      name: 'Front feed',
      matches: url => url.pathname === '/front',
      css: hideFeedChildrenCss,
      update: updateFeed,
    },
  ],
})
