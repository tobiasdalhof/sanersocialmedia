import logoSvg from '~/assets/github.svg'
import { defineSite } from './site'

const feedSelector = 'main :is(#dashboard, #feed)'

export default defineSite({
  id: 'github',
  logoSvg,
  name: 'GitHub',
  matches: url => ['github.com', 'www.github.com'].includes(url.hostname),
  rules: [
    {
      id: 'home-feed',
      name: 'Hide home feed',
      matches: url => ['/', '/dashboard', '/feed'].includes(url.pathname),
      css: `
        ${feedSelector}, aside[aria-label="Explore"] {
          display: none!important;
        }
      `,
      updateDom: ({ insertQuoteWidget }) => insertQuoteWidget(feedSelector, { placement: 'after' }),
    },
  ],
})
