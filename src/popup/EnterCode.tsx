import type { TargetedInputEvent } from 'preact'
import { useLayoutEffect, useRef, useState } from 'preact/hooks'

const codeLength = 5
const slotClasses = 'size-7 rounded-md pt-1 text-center font-mono text-base leading-none font-bold'

interface EnterCodeProps {
  onConfirmed: () => void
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

export default function EnterCode({ onConfirmed }: EnterCodeProps) {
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
    const char = input.value.trim().toUpperCase().slice(0, 1)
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
    <div class="flex flex-col items-center justify-center gap-3">
      <div class="flex flex-col gap-2">
        <h2 id="popup-heading" class="font-medium text-warning">
          Enter code to confirm
        </h2>
        <div
          id="confirmation-code"
          class="font-mono text-2xl leading-7 font-bold tracking-[0.15em]"
        >
          <span class="sr-only">Confirmation code: {code}</span>
          {code.split('').map((char, index) => (
            <span
              key={index}
              aria-hidden="true"
              class={
                index === enteredCode.length ? 'text-foreground-strong' : 'text-foreground-subtle'
              }
            >
              {char}
            </span>
          ))}
        </div>
      </div>
      <div class="flex gap-2">
        {enteredCode.map((char, index) => (
          <div
            key={`char-${index}`}
            class={`${slotClasses} flex items-center justify-center bg-surface-emphasized`}
          >
            {char}
          </div>
        ))}
        <input
          ref={inputRef}
          value={inputChar}
          type="text"
          maxLength={1}
          aria-label={`Character ${enteredCode.length + 1} of ${codeLength}`}
          aria-describedby="confirmation-code"
          aria-invalid={hasError}
          class={`${slotClasses} outline-hidden transition-colors ${
            hasError ? 'bg-input-error text-critical-active' : 'bg-input text-input-foreground'
          }`}
          onInput={handleInput}
        />
        {Array.from({ length: emptySlots }, (_, index) => (
          <div key={`placeholder-${index}`} class={`${slotClasses} bg-surface-emphasized/60`} />
        ))}
      </div>
    </div>
  )
}
