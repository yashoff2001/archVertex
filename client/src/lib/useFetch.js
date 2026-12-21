import { useCallback, useEffect, useState } from 'react'

/**
 * Small data-fetching hook: runs `fn` on mount and whenever `deps` change.
 * Returns { data, error, loading, reload }.
 */
export function useFetch(fn, deps = []) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const [nonce, setNonce] = useState(0)

  const reload = useCallback(() => setNonce((n) => n + 1), [])

  useEffect(() => {
    let active = true
    setState((s) => ({ ...s, loading: true, error: null }))

    fn()
      .then((data) => active && setState({ data, error: null, loading: false }))
      .catch((error) => {
        if (!active || error.name === 'AbortError') return
        setState({ data: null, error, loading: false })
      })

    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce])

  return { ...state, reload }
}
