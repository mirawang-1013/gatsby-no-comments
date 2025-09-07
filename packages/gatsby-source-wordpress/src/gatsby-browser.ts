import type { GatsbyImageProps } from "gatsby-plugin-image"
import React from "react"
import ReactDOM from "react-dom/client"

let hydrateRef

export function onRouteUpdate(): void {
  if (`requestIdleCallback` in window) {
    if (hydrateRef) {
      
      cancelIdleCallback(hydrateRef)
    }

    
    hydrateRef = requestIdleCallback(hydrateImages)
  } else {
    if (hydrateRef) {
      clearTimeout(hydrateRef)
    }
    hydrateRef = setTimeout(hydrateImages)
  }
}

function hydrateImages(): void {
  const doc = document
  const inlineWPimages: Array<HTMLElement> = Array.from(
    doc.querySelectorAll(`[data-wp-inline-image]`)
  )

  if (!inlineWPimages.length) {
    return
  }

  import(
     `gatsby-plugin-image`
  ).then(mod => {
    inlineWPimages.forEach(image => {
      
      const grandParentIsGatsbyImage =
        
        image?.parentNode?.parentNode?.classList?.contains(
          `gatsby-image-wrapper`
        )

      
      const parentIsGatsbyImage =
        
        image?.parentNode?.classList?.contains(`gatsby-image-wrapper`)

      if (!grandParentIsGatsbyImage && !parentIsGatsbyImage) {
        return
      }

      const gatsbyImageHydrationElement = grandParentIsGatsbyImage
        ? image.parentNode.parentNode
        : image.parentNode

      if (
        image.dataset &&
        image.dataset.wpInlineImage &&
        gatsbyImageHydrationElement
      ) {
        const hydrationData = doc.querySelector(
          `script[data-wp-inline-image-hydration="${image.dataset.wpInlineImage}"]`
        )

        if (hydrationData) {
          const imageProps: GatsbyImageProps = JSON.parse(
            hydrationData.innerHTML
          )

          
          const root = ReactDOM.createRoot(gatsbyImageHydrationElement)
          root.render(React.createElement(mod.GatsbyImage, imageProps))
        }
      }
    })
  })
}
