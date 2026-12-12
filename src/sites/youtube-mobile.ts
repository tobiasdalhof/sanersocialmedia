import logoSvg from '~/assets/youtube.svg'
import { defineSite } from './site'

const feedSelector = '.page-container'
const videoRecommendationsSelector =
  '.related-items-container, ytm-item-section-renderer[section-identifier="related-items"]'

function isVideoPage(url: URL) {
  return url.pathname === '/watch' && url.searchParams.has('v')
}

function hideNavLinkCss(tab: string) {
  return `
    ytm-pivot-bar-item-renderer:has(> [role="tab"]:is(.pivot-${tab}, .${tab})) {
      display: none!important;
    }
  `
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
      css: `
        ${feedSelector} {
          display: none!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) =>
        insertQuoteWidget(feedSelector, {
          placement: 'after',
          muteMedia: true,
          style: { padding: '20px' },
        }),
    },
    {
      id: 'video-recommendations',
      name: 'Hide video recommendations',
      matches: isVideoPage,
      css: `
        ${videoRecommendationsSelector} {
          display: none!important;
        }
      `,
    },
    {
      id: 'video-comments',
      name: 'Hide video comments',
      matches: isVideoPage,
      css: `
        yt-video-metadata-carousel-view-model:has(
          yt-comment-teaser-carousel-item-view-model,
          yt-comment-input-box-carousel-item-view-model,
          yt-comments-entry-point-message-view-model
        ),
        ytm-comments-entry-point-header-renderer {
          display: none!important;
        }
      `,
    },
    {
      id: 'shorts-feed',
      name: 'Hide Shorts link',
      matches: () => true,
      css: hideNavLinkCss('shorts'),
    },
    {
      id: 'subscriptions-feed',
      name: 'Hide Subscriptions link',
      matches: () => true,
      css: hideNavLinkCss('subs'),
    },
  ],
})
