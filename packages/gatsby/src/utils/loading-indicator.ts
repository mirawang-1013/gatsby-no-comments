import { Express } from "express"
import { writeModule } from "./gatsby-webpack-virtual-modules"









let indicatorEnabled: "auto" | true | false | undefined = undefined

export function writeVirtualLoadingIndicatorModule(): void {
  if (indicatorEnabled === undefined) {
    indicatorEnabled =
      process.env.GATSBY_QUERY_ON_DEMAND &&
      process.env.GATSBY_QUERY_ON_DEMAND_LOADING_INDICATOR === `true`
        ? `auto`
        : false
  }

  writeModule(
    `$virtual/loading-indicator.js`,
    `
    export function isLoadingIndicatorEnabled() {
    return ${
      indicatorEnabled === `auto`
        ? `\`Cypress\` in window
          ? false
          : true`
        : JSON.stringify(indicatorEnabled)
    }
  }`
  )
}

export function routeLoadingIndicatorRequests(app: Express): void {
  app.get(`/___loading-indicator/:method?`, (req, res) => {
    if (req.params.method === `enable` && indicatorEnabled !== true) {
      indicatorEnabled = true
      writeVirtualLoadingIndicatorModule()
    } else if (req.params.method === `disable` && indicatorEnabled !== false) {
      indicatorEnabled = false
      writeVirtualLoadingIndicatorModule()
    } else if (req.params.method === `auto` && indicatorEnabled !== `auto`) {
      indicatorEnabled = `auto`
      writeVirtualLoadingIndicatorModule()
    }

    res.status(200).send({
      status:
        indicatorEnabled === `auto`
          ? `auto`
          : indicatorEnabled
          ? `enabled`
          : `disabled`,
    })
  })
}
