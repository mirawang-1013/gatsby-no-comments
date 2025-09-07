import React from "react"
import type { GatsbySSR } from "gatsby"

export { wrapPageElement, wrapRootElement } from "./gatsby-shared"

export const onRenderBody: GatsbySSR[`onRenderBody`] = ({
  setHeadComponents,
}): void => {
  
  setHeadComponents([
    <script
      key="debug"
      dangerouslySetInnerHTML={{
        __html: `partytown = {
          debug: false
        }`,
      }}
    />,
  ])
}
