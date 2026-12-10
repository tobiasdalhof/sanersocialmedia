import type { TargetedInputEvent } from 'preact'
import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import Button from '~/components/Button'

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
        <div class="text-sm text-warning">Enter code to confirm</div>
        <div class="font-mono text-2xl font-bold tracking-widest">{code}</div>
      </div>
      <div class="mb-4 flex gap-2">
        {enteredCode.map((char, index) => (
          <div
            key={`char-${index}`}
            class="flex h-7 w-7 items-center justify-center rounded-sm bg-surface-emphasized font-mono text-lg"
          >
            {char}
          </div>
        ))}
        <input
          ref={inputRef}
          value={inputChar}
          type="text"
          maxLength={1}
          class={`h-7 w-7 rounded-sm bg-input text-center font-mono text-lg leading-none outline-hidden ${hasError ? 'text-critical-text' : 'text-input-foreground-muted'}`}
          onInput={handleInput}
        />
        {Array.from({ length: emptySlots }, (_, index) => (
          <div
            key={`placeholder-${index}`}
            class="flex h-7 w-7 items-center justify-center rounded-sm bg-surface-emphasized/50"
          />
        ))}
      </div>
      <Button variant="primary" class="w-full" onClick={onCancel}>
        Cancel
      </Button>
    </div>
  )
}
