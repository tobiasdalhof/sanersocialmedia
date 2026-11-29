// @ts-check
import { rmSync } from 'node:fs'

rmSync(new URL('../dist', import.meta.url), { recursive: true, force: true })
rmSync(new URL('../extension.zip', import.meta.url), { force: true })
