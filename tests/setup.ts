import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

HTMLMediaElement.prototype.play = vi.fn(async () => {})
HTMLMediaElement.prototype.pause = vi.fn()
afterEach(cleanup)
