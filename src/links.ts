export const chromeWebStoreLink =
  'https://chromewebstore.google.com/detail/saner-social-media/opnoobcmpioggidgaejfkbopdphbfkkk'

export const firefoxAddonsLink =
  'https://addons.mozilla.org/en-US/firefox/addon/saner-social-media/'

export function getStoreLink() {
  const isFirefox = chrome.runtime.getURL('').startsWith('moz-extension://')
  return isFirefox ? firefoxAddonsLink : chromeWebStoreLink
}
