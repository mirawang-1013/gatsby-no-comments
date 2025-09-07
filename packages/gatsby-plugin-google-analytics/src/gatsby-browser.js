const listOfMetricsSend = new Set()

function debounce(fn, timeout) {
  let timer = null

  return function (...args) {
    if (timer) {
      clearTimeout(timer)
    }

    timer = setTimeout(fn, timeout, ...args)
  }
}

function sendWebVitals() {
  function sendData(data) {
    if (listOfMetricsSend.has(data.name)) {
      return
    }
    listOfMetricsSend.add(data.name)

    sendToGoogleAnalytics(data)
  }

  return import(`web-vitals/base`).then(({ getLCP, getFID, getCLS }) => {
    const debouncedCLS = debounce(sendData, 3000)
    
    const debouncedFID = sendData
    
    const debouncedLCP = debounce(sendData, 3000)

    
    getCLS(debouncedCLS, true)
    getFID(debouncedFID, true)
    getLCP(debouncedLCP, true)
  })
}

function sendToGoogleAnalytics({ name, value, id }) {
  window.ga(`send`, `event`, {
    eventCategory: `Web Vitals`,
    eventAction: name,
    
    
    
    
    eventLabel: id,
    
    
    
    eventValue: Math.round(name === `CLS` ? value * 1000 : value),
    
    nonInteraction: true,
    
    transport: `beacon`,
  })
}

export const onRouteUpdate = ({ location }, pluginOptions = {}) => {
  const ga = window.ga
  if (process.env.NODE_ENV !== `production` || typeof ga !== `function`) {
    return null
  }

  const pathIsExcluded =
    location &&
    typeof window.excludeGAPaths !== `undefined` &&
    window.excludeGAPaths.some(rx => rx.test(location.pathname))

  if (pathIsExcluded) return null

  
  
  const sendPageView = () => {
    const pagePath = location
      ? location.pathname + location.search + location.hash
      : undefined
    ga(`set`, `page`, pagePath)
    ga(`send`, `pageview`)
  }

  
  const delay = Math.max(32, pluginOptions.pageTransitionDelay || 0)
  setTimeout(sendPageView, delay)

  return null
}

export function onInitialClientRender(_, pluginOptions) {
  if (
    process.env.NODE_ENV === `production` &&
    typeof ga === `function` &&
    pluginOptions.enableWebVitalsTracking
  ) {
    sendWebVitals()
  }
}
