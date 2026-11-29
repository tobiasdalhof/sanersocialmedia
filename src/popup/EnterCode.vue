<script setup lang="ts">
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue'
import { generateRandomCode } from '~/utils'

const emit = defineEmits<{
  (event: 'confirmed'): void
  (event: 'cancel'): void
}>()

const codeLength = 5
const code = ref(generateRandomCode(codeLength))
const inputChar = ref('')
const enteredCode = ref<string[]>([])
const inputRef = useTemplateRef('inputRef')

const nextChar = computed(() => {
  if (enteredCode.value.length >= codeLength) {
    return undefined
  }
  return code.value[enteredCode.value.length].toUpperCase()
})

const hasError = computed(() => {
  if (!inputChar.value || !nextChar.value) {
    return false
  }
  return inputChar.value !== nextChar.value
})

const emptySlots = computed(() => Math.max(0, codeLength - enteredCode.value.length - 1))

onMounted(() => inputRef.value?.focus())
watch(enteredCode, () => inputRef.value?.focus())

function handleInput(event: Event) {
  const input = event.target as HTMLInputElement
  const value = input.value.toUpperCase().slice(0, 1)
  inputChar.value = value
}

watch(inputChar, char => {
  if (!char || !nextChar.value) {
    return
  }
  if (char === nextChar.value) {
    enteredCode.value.push(char)
    inputChar.value = ''
  }
})

watch(
  () => enteredCode.value.length,
  enteredCodeLength => {
    if (enteredCodeLength === codeLength) {
      emit('confirmed')
    }
  },
)
</script>

<template>
  <div class="flex flex-col items-center">
    <div class="mb-2 flex flex-col items-center">
      <div class="text-sm text-yellow-400">Enter code to confirm</div>
      <div class="font-mono text-2xl font-bold tracking-widest">
        {{ code }}
      </div>
    </div>
    <div class="mb-4 flex gap-2">
      <div
        v-for="(char, index) in enteredCode"
        :key="`char-${index}`"
        class="flex h-7 w-7 items-center justify-center rounded-sm bg-dark-100 font-mono text-lg"
      >
        {{ char }}
      </div>
      <input
        v-if="enteredCode.length < codeLength"
        ref="inputRef"
        v-model="inputChar"
        type="text"
        maxlength="1"
        class="h-7 w-7 rounded-sm bg-white text-center font-mono text-lg leading-none outline-hidden"
        :class="hasError ? 'text-red-600' : 'text-gray-600'"
        @input="handleInput"
      />
      <div
        v-for="index in emptySlots"
        :key="`placeholder-${index}`"
        class="flex h-7 w-7 items-center justify-center rounded-sm bg-dark-100/50"
      />
    </div>
    <button
      class="block w-full cursor-pointer rounded-sm bg-blue-500 px-3 py-2 text-center leading-none font-semibold text-blue-50 hover:bg-blue-600 active:bg-blue-700"
      @click="emit('cancel')"
    >
      Cancel
    </button>
  </div>
</template>
