import type { ModificationContext } from './site'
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

function updateFeed({ insertQuoteWidget }: ModificationContext) {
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
  modifications: [
    {
      id: 'home-feed',
      name: 'Home feed',
      matches: url => url.pathname === '/',
      css: feedCss,
      update: updateFeed,
    },
    {
      id: 'video-suggestions',
      name: 'Recommendations below video',
      matches: url => url.href.includes('/watch?v='),
      css: `
        ${videoSuggestionsSelector} {
          display: none!important;
        }
      `,
      update: ({ insertQuoteWidget }) =>
        insertQuoteWidget(videoSuggestionsSelector, {
          placement: 'after',
          style: { padding: '20px' },
        }),
    },
    {
      id: 'shorts',
      name: 'Shorts feed',
      matches: url => url.pathname.includes('/shorts/'),
      css: `
        ${shortsSelector} {
          display: none!important;
        }
      `,
      update: ({ insertQuoteWidget }) =>
        insertQuoteWidget(shortsSelector, {
          placement: 'after',
          muteMedia: true,
          style: { padding: '80px 20px' },
        }),
    },
    {
      id: 'subscriptions-feed',
      name: 'Subscriptions feed',
      matches: url => url.pathname === '/feed/subscriptions',
      css: feedCss,
      update: updateFeed,
    },
  ],
})
