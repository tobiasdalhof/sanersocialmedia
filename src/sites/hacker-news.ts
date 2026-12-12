import logoSvg from '~/assets/hackernews.svg'
import { defineSite } from './site'

const feedSelector = 'table:has(> tbody > tr.athing)'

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
      css: `
        ${feedSelector} {
          display: none!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(feedSelector, {
          placement: 'after',
          style: { padding: '25px' },
        }),
    },
  ],
})
