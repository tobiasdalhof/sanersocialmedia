export function onRouteChange(handler: () => void): void {
  function getCurrentPath() {
    return window.location.pathname
  }

  let previousPath = getCurrentPath()

  // Handle popstate events (browser back/forward)
  function handlePopState() {
    const currentPath = getCurrentPath()
    if (currentPath !== previousPath) {
      handler()
      previousPath = currentPath
    }
  }

  // Polling function to detect changes not caught by popstate
  function pollForChanges() {
    const currentPath = getCurrentPath()
    if (currentPath !== previousPath) {
      handler()
      previousPath = currentPath
    }
  }

  // Start listeners
  window.addEventListener('popstate', handlePopState)
  window.setInterval(pollForChanges, 100)
}

export function waitForElement(
  selector: string,
  options: {
    timeoutMs?: number
  } = {},
): Promise<HTMLElement | null> {
  const { timeoutMs = 1000 } = options

  return new Promise(resolve => {
    let timeoutId: number

    // Check if the element already exists
    const element = document.querySelector(selector)
    if (element) {
      return resolve(element as HTMLElement)
    }

    const observer = new MutationObserver((mutations, obs) => {
      const element = document.querySelector(selector)
      if (element) {
        clearTimeout(timeoutId)
        obs.disconnect()
        resolve(element as HTMLElement)
      }
    })

    // Start observing the DOM
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
    })

    // Add timeout to resolve with null if the element isn't found
    timeoutId = window.setTimeout(() => {
      observer.disconnect()
      resolve(null)
    }, timeoutMs)
  })
}

export function hasDarkBg(element: HTMLElement): boolean {
  try {
    const channels = getRgbChannels(findBgColor(element))
    if (!channels) {
      return false
    }

    const [r, g, b] = channels
    const brightness = (r * 2126 + g * 7152 + b * 722) / 10000
    return brightness < 128
  } catch {
    return false
  }
}

function findBgColor(element: HTMLElement): string {
  const transparent = 'rgba(0, 0, 0, 0)'
  let current: HTMLElement | null = element
  while (current) {
    const bgColor = window.getComputedStyle(current).backgroundColor
    if (bgColor !== transparent) {
      return bgColor
    }
    current = current.parentElement
  }

  const bodyBgColor = window.getComputedStyle(document.body).backgroundColor
  return bodyBgColor === transparent ? 'rgba(255, 255, 255, 1)' : bodyBgColor
}

function getRgbChannels(color: string): number[] | null {
  if (color.startsWith('rgb(') || color.startsWith('rgba(')) {
    // Computed RGB colors already use channels from 0 to 255.
    const values = color.slice(color.indexOf('(') + 1, -1).split(',')
    return parseChannels(values.slice(0, 3))
  }

  const normalized = normalizeToSrgb(color)
  const prefix = 'color(srgb '
  if (!normalized.startsWith(prefix) || !normalized.endsWith(')')) {
    return null
  }

  const [rgb] = normalized.slice(prefix.length, -1).split(' / ')
  const channels = parseChannels(rgb.split(' '))

  // Normalized sRGB channels use values from 0 to 1 and can be out of gamut.
  return channels?.map(value => Math.max(0, Math.min(1, value)) * 255) ?? null
}

function parseChannels(values: string[]): number[] | null {
  const channels = values.map(value => (value === 'none' ? 0 : Number(value)))
  return channels.length === 3 && channels.every(Number.isFinite) ? channels : null
}

function normalizeToSrgb(color: string): string {
  const probe = document.createElement('div')
  probe.style.setProperty('display', 'none', 'important')
  probe.style.setProperty(
    'background-color',
    `color(from ${color} srgb r g b / alpha)`,
    'important',
  )
  document.body.appendChild(probe)

  try {
    return window.getComputedStyle(probe).backgroundColor
  } finally {
    probe.remove()
  }
}

export function mute(parent: HTMLElement) {
  parent.querySelectorAll<HTMLVideoElement | HTMLAudioElement>('video, audio').forEach(element => {
    element.muted = true
    element.pause()
  })
}

export function generateRandomCode(length: number): string {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  let result = ''

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length)
    result += characters[randomIndex]
  }

  return result
}
