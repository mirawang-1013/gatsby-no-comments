import { useEffect } from "react"


export function useOccupyMainThread(timeout = 3000) {
  useEffect(() => {
    const interval = setInterval(() => {
      console.log(`Occupying main thread`)
    }, 0)

    setTimeout(() => {
      clearInterval(interval)
    }, timeout)
  }, [])
}
