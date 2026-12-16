export const chromeWebStoreReviewsLink =
  'https://chromewebstore.google.com/detail/saner-social-media/opnoobcmpioggidgaejfkbopdphbfkkk/reviews'

export const firefoxAddonsReviewsLink =
  'https://addons.mozilla.org/en-US/firefox/addon/saner-social-media/reviews/'

export function getReviewsLink() {
  const isFirefox = chrome.runtime.getURL('').startsWith('moz-extension://')
  return isFirefox ? firefoxAddonsReviewsLink : chromeWebStoreReviewsLink
}
