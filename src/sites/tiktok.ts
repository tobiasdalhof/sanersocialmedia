import logoSvg from '~/assets/tiktok.svg'
import { defineSite } from './site'

const feedSelector = '[data-e2e="recommend-list-item-container"]'

export default defineSite({
  id: 'tiktok',
  logoSvg,
  name: 'TikTok',
  matches: url => url.host.replace('www.', '') === 'tiktok.com',
  modifications: [
    {
      id: 'home-feed',
      name: 'Home feed',
      matches: url => url.pathname === '/',
      css: `
        ${feedSelector} {
          display: none!important;
        }
      `,
      update: ({ insertQuoteWidget }) =>
        insertQuoteWidget(feedSelector, {
          placement: 'before',
          muteMedia: true,
          style: { padding: '40px' },
        }),
    },
    {
      id: 'video-comments',
      name: 'Video comments',
      matches: url => url.pathname.includes('/video/'),
      css: `
        .e1vrjtg50,
        .e1395o4f9 {
          opacity: 0!important;
          height: 0px!important;
          overflow: hidden!important;
        }
      `,
      update({ insertQuoteWidget }) {
        void insertQuoteWidget('.e178qcw44', {
          placement: 'after',
          style: { paddingTop: '10px' },
        })
        void insertQuoteWidget('.e1v8eaq60', {
          placement: 'before',
          style: { paddingTop: '10px' },
        })
      },
    },
  ],
})
