import { useEffect } from "react"


export function FireCallbackInEffect({ children, callback }) {
  useEffect(() => {
    callback()
  })

  return children
}
