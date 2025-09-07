




function setupGetInstanceId() {
  let instanceId = 0
  return function getInstanceId() {
    return ++instanceId
  }
}

import * as React from "react"

const getId = setupGetInstanceId()
const useIsomorphicLayoutEffect = canUseDOM()
  ? React.useLayoutEffect
  : React.useEffect

function canUseDOM() {
  return !!(
    typeof window !== `undefined` &&
    window.document &&
    window.document.createElement
  )
}

let serverHandoffCompleted = false


export function useId(prefix = `id`) {
  const [id, setId] = React.useState(() => {
    if (serverHandoffCompleted) {
      return `${prefix}-${getId()}`
    }
    return null
  })

  useIsomorphicLayoutEffect(() => {
    if (id === null) {
      setId(`${prefix}-${getId()}`)
    }
  }, [getId])

  React.useEffect(() => {
    if (serverHandoffCompleted === false) {
      serverHandoffCompleted = true
    }
  }, [])

  return id
}
