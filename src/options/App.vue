<script setup lang="ts">
import type { SiteAction } from '~/site'
import type { UserConfig } from '~/types'
import { onMounted, onUnmounted, ref } from 'vue'
import logo from '~/assets/logo.svg'
import { getStore, setUserConfig, toggleUserConfigKey } from '~/chrome'
import {
  facebook,
  github,
  hackernews,
  instagram,
  linkedin,
  pinterest,
  reddit,
  tiktok,
  twitch,
  x,
  youtube,
  youtubeMobile,
} from '~/sites'

const chromeWebStoreLink =
  'https://chromewebstore.google.com/detail/saner-social-media-feed-b/opnoobcmpioggidgaejfkbopdphbfkkk'
const githubLink = 'https://github.com/tobiasdalhof/sanersocialmedia'

const sites = [
  youtube,
  youtubeMobile,
  x,
  instagram,
  facebook,
  tiktok,
  pinterest,
  linkedin,
  twitch,
  reddit,
  github,
  hackernews,
]

const userConfig = ref<UserConfig>()
async function getUserConfig() {
  const store = await getStore()
  userConfig.value = store.userConfig
}

const ready = ref(false)
onMounted(async () => {
  chrome.storage.onChanged.addListener(getUserConfig)
  await getUserConfig()
  ready.value = true
})

onUnmounted(() => {
  chrome.storage.onChanged.removeListener(getUserConfig)
})

function isSiteEnabled(siteAction: SiteAction): boolean {
  if (!userConfig.value) {
    return false
  }
  return userConfig.value[siteAction.params.requiredUserConfigKey] === true
}

async function toggleSiteAction(siteAction: SiteAction) {
  await toggleUserConfigKey(siteAction.params.requiredUserConfigKey)
}

async function enableAllSiteActions() {
  const config: UserConfig = {}

  sites.forEach(site => {
    site.params.siteActions.forEach(siteAction => {
      config[siteAction.params.requiredUserConfigKey] = true
    })
  })

  await setUserConfig({ ...userConfig.value, ...config })
}

async function disableAllSiteActions() {
  const config: UserConfig = {}

  for (const site of Object.values(sites)) {
    site.params.siteActions.forEach(siteAction => {
      config[siteAction.params.requiredUserConfigKey] = false
    })
  }

  await setUserConfig({ ...userConfig.value, ...config })
}

function i18n(key: string): string {
  return chrome.i18n.getMessage(key)
}
</script>

<template>
  <div v-if="ready" class="select-none">
    <div class="bg-opacity-50 mb-6 bg-black">
      <div
        class="container mx-auto flex max-w-4xl items-center justify-between px-4 py-3.5 leading-none"
      >
        <div class="flex items-center">
          <img :src="logo" alt="Saner Social Media" class="h-32px mr-4 rounded-full" />
          <div class="font-semibold">Saner Social Media</div>
        </div>
        <div class="space-x-6">
          <a :href="chromeWebStoreLink" class="inline-flex items-center" target="_blank">
            <span class="i-mdi:google-chrome text-24px inline-block" />
            <span class="ml-2">{{ i18n('rateUs') }}</span>
          </a>
          <a :href="githubLink" class="inline-flex items-center" target="_blank">
            <span class="i-mdi:github text-24px inline-block" />
            <span class="ml-2">{{ i18n('sourceCode') }}</span>
          </a>
        </div>
      </div>
    </div>

    <div class="container mx-auto max-w-4xl px-4">
      <div class="border-dark-200 mb-2 flex space-x-2">
        <button
          class="bg-dark-800 hover:bg-dark-500 w-full rounded px-4 py-2.5 text-sm leading-none ring-blue-500 transition-all active:ring-2"
          @click.prevent="enableAllSiteActions()"
        >
          <span>{{ i18n('enableAll') }}</span>
        </button>
        <button
          class="bg-dark-800 hover:bg-dark-500 w-full rounded px-4 py-2.5 text-sm leading-none ring-blue-500 transition-all active:ring-2"
          @click.prevent="disableAllSiteActions()"
        >
          <span>{{ i18n('disableAll') }}</span>
        </button>
      </div>

      <div class="mb-8">
        <div v-for="(site, siteIndex) in sites" :key="`site-${siteIndex}`">
          <div
            v-for="(siteAction, siteActionIndex) in site.params.siteActions"
            :key="`site-action-${siteActionIndex}`"
            class="bg-dark-800 bg-opacity-80 hover:bg-dark-500 mb-2 flex cursor-pointer items-center justify-between rounded px-3 py-2 leading-none ring-blue-500 transition-all active:ring-2"
            :class="{
              'opacity-40': !isSiteEnabled(siteAction),
            }"
            @click="toggleSiteAction(siteAction)"
          >
            <div class="flex items-center">
              <div
                class="mr-4 h-7 w-7 rounded-full bg-center"
                :style="{ backgroundImage: `url(${site.params.logoSvg})` }"
              />
              <div>{{ site.params.name }}</div>
              <div class="i-mdi:chevron-right text-24px mx-1" />
              <div>{{ siteAction.params.name }}</div>
            </div>
            <div class="ml-4">
              <div v-if="isSiteEnabled(siteAction)" class="i-mdi:check text-28px text-green-500" />
              <div v-else class="i-mdi:close text-28px text-red-500" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
