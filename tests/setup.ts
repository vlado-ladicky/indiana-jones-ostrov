import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'
afterEach(() => cleanup())
import { vi } from 'vitest'
HTMLMediaElement.prototype.play = vi.fn(async () => {})
HTMLMediaElement.prototype.pause = vi.fn()
