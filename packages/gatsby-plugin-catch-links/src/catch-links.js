import escapeStringRegexp from "escape-string-regexp"
import { withPrefix } from "gatsby"

export const userIsForcingNavigation = event =>
  event.button !== 0 ||
  event.altKey ||
  event.ctrlKey ||
  event.metaKey ||
  event.shiftKey


export const slashedPathname = pathname =>
  pathname[0] === `/` ? pathname : `/${pathname}`

export const navigationWasHandledElsewhere = event => event.defaultPrevented

export const findClosestAnchor = node => {
  for (; node.parentNode; node = node.parentNode) {
    if (node.nodeName.toLowerCase() === `a`) {
      return node
    }
  }

  return null
}

export const anchorsTargetIsEquivalentToSelf = anchor =>
  
  anchor.hasAttribute(`target`) === false ||
  

  
  anchor.target == null ||
  
  [`_self`, ``].includes(anchor.target) ||
  
  (anchor.target === `_parent` &&
    (!anchor.ownerDocument.defaultView.parent || 
      anchor.ownerDocument.defaultView.parent ===
        anchor.ownerDocument.defaultView)) ||
  (anchor.target === `_top` &&
    (!anchor.ownerDocument.defaultView.top || 
      anchor.ownerDocument.defaultView.top ===
        anchor.ownerDocument.defaultView))

export const authorIsForcingNavigation = anchor =>
  
  anchor.hasAttribute(`download`) === true ||
  
  anchorsTargetIsEquivalentToSelf(anchor) === false


export const urlsAreOnSameOrigin = (origin, destination) =>
  origin.protocol === destination.protocol &&
  
  origin.host === destination.host

export const pathIsNotHandledByApp = (destination, pathStartRegEx) => {
  const pathFileExtensionRegEx = /^.*\.((?!htm)[a-z0-9]{1,5})$/i

  return (
    
    pathStartRegEx.test(slashedPathname(destination.pathname)) === false ||
    
    destination.pathname.search(pathFileExtensionRegEx) !== -1
  )
}

export const hashShouldBeFollowed = (origin, destination) =>
  destination.hash !== `` &&
  
  (destination.pathname === `` ||
    
    destination.pathname === origin.pathname)

export const routeThroughBrowserOrApp =
  (hrefHandler, pluginOptions) => event => {
    if (window.___failedResources) return true

    if (userIsForcingNavigation(event)) return true

    if (navigationWasHandledElsewhere(event)) return true

    const clickedAnchor = findClosestAnchor(event.target)
    if (clickedAnchor == null) return true

    if (authorIsForcingNavigation(clickedAnchor)) return true

    
    
    const destination = document.createElement(`a`)

    
    
    if (clickedAnchor.href !== ``) {
      destination.href = clickedAnchor.href
    }

    if (
      `SVGAnimatedString` in window &&
      clickedAnchor.href instanceof SVGAnimatedString
    ) {
      destination.href = clickedAnchor.href.animVal
    }

    
    
    
    
    
    
    const origin = document.createElement(`a`)
    origin.href = window.location.href

    if (urlsAreOnSameOrigin(origin, destination) === false) return true

    
    const pathStartRegEx = new RegExp(`^${escapeStringRegexp(withPrefix(`/`))}`)

    if (pathIsNotHandledByApp(destination, pathStartRegEx)) return true

    if (hashShouldBeFollowed(origin, destination)) return true

    if (pluginOptions.excludePattern) {
      const excludeRegex = new RegExp(pluginOptions.excludePattern)
      if (excludeRegex.test(destination.pathname)) {
        return true
      }
    }

    event.preventDefault()

    
    
    const destinationPathname = slashedPathname(destination.pathname).replace(
      pathStartRegEx,
      `/`
    )

    hrefHandler(
      `${destinationPathname}${destination.search}${destination.hash}`
    )

    return false
  }

export default function (root, pluginOptions, cb) {
  const clickHandler = routeThroughBrowserOrApp(cb, pluginOptions)

  root.addEventListener(`click`, clickHandler)

  return () => root.removeEventListener(`click`, clickHandler)
}
