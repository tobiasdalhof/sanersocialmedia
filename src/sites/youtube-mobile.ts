import logoSvg from 'super-tiny-icons/images/svg/youtube.svg'
import { Site, SiteAction } from '~/site'
import { UserConfigKey } from '~/types'
import { mute, waitForElement } from '~/utils'

const youtubeMobile = new Site({
  logoSvg,
  name: 'YouTube Mobile',
  validateUrl: url => url.host === 'm.youtube.com',
  siteActions: [
    new SiteAction({
      name: 'Block home feed',
      validateUrl: url => url.pathname === '/',
      requiredUserConfigKey: UserConfigKey.YouTubeMobileHomeFeed,
      injectCss: `
        .page-container {
          display: none!important;
        }
      `,
      manipulateDom: ({ siteAction }) =>
        waitForElement('.page-container').then(container => {
          if (!container) {
            return
          }
          mute(container)

          const widget = siteAction.createWidget(container)
          if (!widget) {
            return
          }

          widget.style.padding = '20px'
          container.after(widget)
        }),
    }),
    new SiteAction({
      name: 'Block /watch recommendations below video',
      validateUrl: url => url.href.includes('/watch?v='),
      requiredUserConfigKey: UserConfigKey.YouTubeMobileVideoSuggestions,
      injectCss: `
        .related-items-container {
          display: none!important;
        }
      `,
      manipulateDom: ({ siteAction }) =>
        waitForElement('.related-items-container').then(container => {
          if (!container) {
            return
          }

          const widget = siteAction.createWidget(container)
          if (!widget) {
            return
          }

          widget.style.padding = '20px'
          container.after(widget)
        }),
    }),
    new SiteAction({
      name: 'Block /shorts feed',
      validateUrl: url => url.pathname.includes('/shorts/'),
      requiredUserConfigKey: UserConfigKey.YouTubeMobileShorts,
      injectCss: `
        shorts-video {
          display: none!important;
        }
      `,
      manipulateDom: ({ siteAction }) =>
        waitForElement('shorts-video').then(container => {
          if (!container) {
            return
          }
          mute(container)

          const widget = siteAction.createWidget(container)
          if (!widget) {
            return
          }

          widget.style.padding = '80px 20px'
          container.after(widget)
        }),
    }),
    new SiteAction({
      name: 'Block /feed/subscriptions feed',
      validateUrl: url => url.pathname === '/feed/subscriptions',
      requiredUserConfigKey: UserConfigKey.YouTubeMobileSubscriptionsFeed,
      injectCss: `
        .page-container {
          display: none!important;
        }
      `,
      manipulateDom: ({ siteAction }) =>
        waitForElement('.page-container').then(container => {
          if (!container) {
            return
          }
          mute(container)

          const widget = siteAction.createWidget(container)
          if (!widget) {
            return
          }

          widget.style.padding = '20px'
          container.after(widget)
        }),
    }),
  ],
})

export default youtubeMobile
