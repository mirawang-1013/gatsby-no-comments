import { collectedScriptsByPage } from "gatsby-script"
import { injectPartytownSnippet } from "./utils/inject-partytown-snippet"
import type { GatsbyBrowser } from "gatsby"


export const onInitialClientRender: GatsbyBrowser[`onInitialClientRender`] =
  (): void => {
    if (process.env.NODE_ENV !== `development`) {
      return
    }

    injectPartytownSnippet(collectedScriptsByPage.get(window.location.pathname))

    
    collectedScriptsByPage.delete(window.location.pathname)
  }





