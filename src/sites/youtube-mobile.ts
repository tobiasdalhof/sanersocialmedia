import type { RuleContext } from './site'
import logoSvg from '~/assets/youtube.svg'
import { defineSite } from './site'

const feedSelector = '.page-container'
const videoSuggestionsSelector = '.related-items-container'
const shortsSelector = 'shorts-video'
const feedCss = `
  ${feedSelector} {
    display: none!important;
  }
`

function updateFeed({ insertQuoteWidget }: RuleContext) {
  return insertQuoteWidget(feedSelector, {
    placement: 'after',
    muteMedia: true,
    style: { padding: '20px' },
  })
}

export default defineSite({
  id: 'youtube-mobile',
  logoSvg,
  name: 'YouTube Mobile',
  matches: url => url.host === 'm.youtube.com',
  rules: [
    {
      id: 'home-feed',
      name: 'Hide home feed',
      matches: url => url.pathname === '/',
      css: feedCss,
      updateDom: updateFeed,
    },
    {
      id: 'subscriptions-feed',
      name: 'Hide /feed/subscriptions feed',
      matches: url => url.pathname === '/feed/subscriptions',
      css: feedCss,
      updateDom: updateFeed,
    },
    {
      id: 'video-below-player-recommendations',
      name: 'Hide recommendations below video',
      matches: url => url.href.includes('/watch?v='),
      css: `
        ${videoSuggestionsSelector} {
          display: none!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(videoSuggestionsSelector, {
          placement: 'after',
          style: { padding: '20px' },
        }),
    },
    {
      id: 'shorts-feed',
      name: 'Hide /shorts feed',
      matches: url => url.pathname.includes('/shorts/'),
      css: `
        ${shortsSelector} {
          display: none!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(shortsSelector, {
          placement: 'after',
          muteMedia: true,
          style: { padding: '80px 20px' },
        }),
    },
  ],
})
