import React from "react"
import { StyleSheetManager } from "styled-components"


exports.wrapRootElement = ({ element }, pluginOptions) => (
  <StyleSheetManager
    disableVendorPrefixes={pluginOptions?.disableVendorPrefixes === true}
  >
    {element}
  </StyleSheetManager>
)
