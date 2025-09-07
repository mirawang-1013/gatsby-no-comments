
let resolve = null
let awaitingAPI = null

export function waitForAPI(api) {
  const promise = new Promise(r => {
    resolve = r
  })
  awaitingAPI = api

  if (this.___resolvedAPIs && this.___resolvedAPIs.includes(api)) {
    
    
    awaitingAPI = null
    this.___resolvedAPIs = []
    resolve()
  }
  return promise
}

export default function apiHandler(api) {
  if (!awaitingAPI) {
    
    
    this.___resolvedAPIs.push(api)
  } else if (api === awaitingAPI) {
    
    awaitingAPI = null
    this.___resolvedAPIs = []
    resolve()
  }
}
