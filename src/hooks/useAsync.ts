import { useCallback, useEffect, useState } from 'react'
import { pesanGalat } from '@/lib/galat'

export type AsyncState<T> = { status: 'loading' } | { status: 'error'; pesan: string } | { status: 'success'; data: T }

// Status loading/sukses/gagal yang seragam untuk semua halaman (WBS 3.1.2).
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' })
  const [percobaan, setPercobaan] = useState(0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const jalankan = useCallback(fn, deps)

  useEffect(() => {
    let batal = false
    setState({ status: 'loading' })
    jalankan().then(
      (data) => {
        if (!batal) setState({ status: 'success', data })
      },
      (e) => {
        if (!batal) setState({ status: 'error', pesan: pesanGalat(e) })
      },
    )
    return () => {
      batal = true
    }
  }, [jalankan, percobaan])

  return { state, ulangi: () => setPercobaan((n) => n + 1) }
}
