import logoSvg from '~/assets/youtube.svg'
import { defineSite } from './site'
import { isVideoPage } from './youtube'

const feedSelector = '.page-container'
const videoRecommendationsSelector =
  '.related-items-container, ytm-item-section-renderer[section-identifier="related-items"]'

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
      group: 'Feeds',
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
        }),
    },
    {
      id: 'video-recommendations',
      name: 'Hide recommendations below the video',
      group: 'Video pages',
      matches: isVideoPage,
      css: `
        ${videoRecommendationsSelector} {
          display: none!important;
        }
      `,
    },
    {
      id: 'video-comments',
      name: 'Hide comments',
      group: 'Video pages',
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
      id: 'shorts-link',
      name: 'Hide Shorts link',
      group: 'Navigation',
      matches: () => true,
      css: hideNavLinkCss('shorts'),
    },
    {
      id: 'subscriptions-link',
      name: 'Hide Subscriptions link',
      group: 'Navigation',
      matches: () => true,
      css: hideNavLinkCss('subs'),
    },
  ],
})
