import type { TargetedInputEvent } from 'preact'
import { useLayoutEffect, useRef, useState } from 'preact/hooks'

const codeLength = 5

interface EnterCodeProps {
  onConfirmed: () => void
  onCancel: () => void
}

function generateRandomCode(length: number): string {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  let result = ''

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length)
    result += characters[randomIndex]
  }

  return result
}

export default function EnterCode({ onConfirmed, onCancel }: EnterCodeProps) {
  const [code] = useState(() => generateRandomCode(codeLength))
  const [inputChar, setInputChar] = useState('')
  const [enteredCode, setEnteredCode] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  const nextChar = code[enteredCode.length]
  const hasError = Boolean(inputChar && nextChar && inputChar !== nextChar)
  const emptySlots = codeLength - enteredCode.length - 1

  useLayoutEffect(() => {
    inputRef.current?.focus()
  }, [enteredCode.length])

  function handleInput(event: TargetedInputEvent<HTMLInputElement>) {
    const input = event.currentTarget
    const char = input.value.toUpperCase().slice(0, 1)
    if (char && char === nextChar) {
      input.value = ''
      setInputChar('')
      if (enteredCode.length + 1 === codeLength) {
        onConfirmed()
      } else {
        setEnteredCode([...enteredCode, char])
      }
    } else {
      input.value = char
      setInputChar(char)
    }
  }

  return (
    <div class="flex flex-col items-center">
      <div class="mb-2 flex flex-col items-center">
        <div class="text-sm text-yellow-400">Enter code to confirm</div>
        <div class="font-mono text-2xl font-bold tracking-widest">{code}</div>
      </div>
      <div class="mb-4 flex gap-2">
        {enteredCode.map((char, index) => (
          <div
            key={`char-${index}`}
            class="flex h-7 w-7 items-center justify-center rounded-sm bg-dark-100 font-mono text-lg"
          >
            {char}
          </div>
        ))}
        <input
          ref={inputRef}
          value={inputChar}
          type="text"
          maxLength={1}
          class={`h-7 w-7 rounded-sm bg-white text-center font-mono text-lg leading-none outline-hidden ${hasError ? 'text-red-600' : 'text-gray-600'}`}
          onInput={handleInput}
        />
        {Array.from({ length: emptySlots }, (_, index) => (
          <div
            key={`placeholder-${index}`}
            class="flex h-7 w-7 items-center justify-center rounded-sm bg-dark-100/50"
          />
        ))}
      </div>
      <button
        class="block w-full cursor-pointer rounded-sm bg-blue-500 px-3 py-2 text-center leading-none font-semibold text-blue-50 hover:bg-blue-600 active:bg-blue-700"
        onClick={onCancel}
      >
        Cancel
      </button>
    </div>
  )
}
