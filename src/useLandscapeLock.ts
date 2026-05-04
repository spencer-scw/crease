import { useEffect, useState } from 'react'

export type LockState =
  | { kind: 'idle' }
  | { kind: 'locked' }
  | { kind: 'failed'; reason: string }

function getLockFn() {
  const fn = (
    screen.orientation as ScreenOrientation & {
      lock?: (type: 'landscape' | 'landscape-primary') => Promise<void>
    }
  ).lock
  return fn ? fn.bind(screen.orientation) : undefined
}

async function attemptLock(): Promise<LockState> {
  const lock = getLockFn()
  if (!lock) return { kind: 'failed', reason: 'lock API unavailable' }
  try {
    await lock('landscape')
    return { kind: 'locked' }
  } catch (e) {
    return { kind: 'failed', reason: e instanceof Error ? e.message : String(e) }
  }
}

export function useLandscapeLock() {
  const [state, setState] = useState<LockState>({ kind: 'idle' })
  const [orientationType, setOrientationType] = useState(
    screen.orientation?.type ?? 'unknown',
  )

  useEffect(() => {
    attemptLock().then(setState)
    const onChange = () => setOrientationType(screen.orientation.type)
    screen.orientation?.addEventListener('change', onChange)
    return () => screen.orientation?.removeEventListener('change', onChange)
  }, [])

  const forceLandscape = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      }
      setState(await attemptLock())
    } catch (e) {
      setState({
        kind: 'failed',
        reason: e instanceof Error ? e.message : String(e),
      })
    }
  }

  return { state, orientationType, forceLandscape }
}
