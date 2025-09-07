exports.registerServiceWorker = () => process.env.GATSBY_IS_PREVIEW !== `true`


const whiteListLinkRels = /^(stylesheet|preload)$/
const prefetchedPathnames = []

exports.onServiceWorkerActive = ({
  getResourceURLsForPathname,
  serviceWorker,
}) => {
  if (process.env.GATSBY_IS_PREVIEW === `true`) {
    return
  }

  
  
  if (window.___swUpdated) {
    serviceWorker.active.postMessage({ gatsbyApi: `clearPathResources` })
    return
  }

  
  const nodes = document.querySelectorAll(`
    head > script[src],
    head > link[href],
    head > style[data-href]
  `)

  
  const headerResources = [].slice
    .call(nodes)
    
    .filter(
      node =>
        node.tagName !== `LINK` ||
        whiteListLinkRels.test(node.getAttribute(`rel`))
    )
    .map(node => node.src || node.href || node.getAttribute(`data-href`))

  
  
  const prefetchedResources = []
  prefetchedPathnames.forEach(path => {
    const resources = getResourceURLsForPathname(path)
    prefetchedResources.push(...resources)

    serviceWorker.active.postMessage({
      gatsbyApi: `setPathResources`,
      path,
      resources,
    })
  })

  
  
  const resources = [...headerResources, ...prefetchedResources]
  resources.forEach(resource => {
    
    const link = document.createElement(`link`)
    link.rel = `prefetch`
    link.href = resource

    link.onload = link.remove
    link.onerror = link.remove

    document.head.appendChild(link)
  })
}

function setPathResources(path, getResourceURLsForPathname) {
  
  
  if (window.___swUpdated) return

  if (`serviceWorker` in navigator) {
    const { serviceWorker } = navigator

    if (serviceWorker.controller === null) {
      
      
      prefetchedPathnames.push(path)
    } else {
      const resources = getResourceURLsForPathname(path)
      serviceWorker.controller.postMessage({
        gatsbyApi: `setPathResources`,
        path,
        resources,
      })
    }
  }
}

exports.onRouteUpdate = ({ location, getResourceURLsForPathname }) => {
  const pathname = location.pathname.replace(__BASE_PATH__, ``)
  setPathResources(pathname, getResourceURLsForPathname)

  if (
    `serviceWorker` in navigator &&
    navigator.serviceWorker.controller !== null
  ) {
    navigator.serviceWorker.controller.postMessage({
      gatsbyApi: `enableOfflineShell`,
    })
  }
}

exports.onPostPrefetchPathname = ({ pathname, getResourceURLsForPathname }) => {
  setPathResources(pathname, getResourceURLsForPathname)
}
