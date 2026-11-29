<script setup lang="ts">
import { onMounted, ref, shallowRef, watch } from 'vue'
import logo from '~/assets/logo.svg'
import {
  checkSnoozed,
  getSnoozedUntilTimestamp,
  getSnoozeMinutes,
  openOptionsPage,
  setSnoozedUntilTimestamp,
  setSnoozeMinutes,
} from '~/chrome'
import EnterCode from './EnterCode.vue'

const screen = ref<'blocked' | 'unblocked' | 'enter_code'>()
const ready = ref(false)
const snoozed = ref(false)
chrome.storage.onChanged.addListener(async () => (snoozed.value = await checkSnoozed()))

const minutes = ref(0)
watch(minutes, async value => await setSnoozeMinutes(value))

async function init() {
  snoozed.value = await checkSnoozed()
  minutes.value = await getSnoozeMinutes()
  screen.value = snoozed.value ? 'unblocked' : 'blocked'
  ready.value = true
}

onMounted(init)

async function snooze() {
  screen.value = 'unblocked'
  const ms = minutes.value * 60 * 1000
  const now = new Date()
  const timestamp = now.getTime() + ms
  await setSnoozedUntilTimestamp(timestamp)
}

async function unsnooze() {
  screen.value = 'blocked'
  await setSnoozedUntilTimestamp(0)
}

const timer = shallowRef({ minutes: 0, seconds: 0 })
const timerInterval = shallowRef<NodeJS.Timeout>()

async function updateTimer() {
  const now = new Date()
  const until = await getSnoozedUntilTimestamp()
  const diff = until - now.getTime()

  timer.value = {
    minutes: Math.floor(diff / 1000 / 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

function setupTimer() {
  clearInterval(timerInterval.value)
  if (!snoozed.value) {
    return
  }

  updateTimer()
  timerInterval.value = setInterval(updateTimer, 1000)
}

watch(snoozed, setupTimer)

function withLeadingZero(value: number) {
  return value < 10 ? `0${value}` : value
}
</script>

<template>
  <div v-if="ready" class="w-64 p-3 select-none">
    <header class="mb-3 flex items-center justify-between">
      <img :src="logo" alt="Saner Social Media" class="h-28px mr-2 rounded-full" />
      <button
        class="bg-dark-800 hover:bg-dark-500 flex items-center rounded px-3 py-2 leading-none font-semibold ring-blue-500 active:ring-2"
        @click="openOptionsPage()"
      >
        <span class="i-mdi:cog mr-1.5" />
        <span>Settings</span>
      </button>
    </header>
    <section
      class="border-dark-300 bg-dark-500 flex min-h-42 flex-col justify-center rounded-lg border p-4 text-center"
    >
      <div v-if="screen === 'blocked'">
        <h2 class="mb-2 font-bold">Extension is active</h2>
        <div class="mb-2">
          <label for="minutes">Temporarly unblock all sites for</label>
          <input
            id="minutes"
            v-model="minutes"
            class="w-40px text-dark-500 mx-2 my-2 inline-block rounded p-0.5 text-center"
            type="number"
            min="1"
            step="1"
          />
          <label for="minutes">minutes.</label>
        </div>
        <button
          class="block w-full rounded bg-red-500 px-3 py-2 text-center leading-none font-semibold text-red-50 hover:bg-red-600 active:bg-red-700"
          @click="screen = 'enter_code'"
        >
          Unblock sites
        </button>
      </div>
      <div v-else-if="screen === 'unblocked'">
        <h2 class="mb-2 font-bold">Extension is temporarily deactivated</h2>
        <div class="mb-4 text-4xl font-light text-blue-500">
          {{ withLeadingZero(timer.minutes) }}:{{ withLeadingZero(timer.seconds) }}
        </div>
        <button
          class="block w-full rounded bg-blue-500 px-3 py-2 text-center leading-none font-semibold text-blue-50 hover:bg-blue-600 active:bg-blue-700"
          @click="unsnooze()"
        >
          Resume blocking
        </button>
      </div>
      <EnterCode
        v-else-if="screen === 'enter_code'"
        @confirmed="snooze()"
        @cancel="screen = 'blocked'"
      />
    </section>
  </div>
</template>

<style scoped>
input[type='number']::-webkit-inner-spin-button {
  opacity: 1;
}
</style>
