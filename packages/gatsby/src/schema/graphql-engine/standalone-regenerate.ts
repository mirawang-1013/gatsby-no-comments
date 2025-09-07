#!/usr/bin/env node



import { createGraphqlEngineBundle } from "./bundle-webpack"
import { createPageSSRBundle } from "./../../utils/page-ssr-module/bundle-webpack"
import reporter from "gatsby-cli/lib/reporter"
import { loadConfigAndPlugins } from "../../utils/worker/child/load-config-and-plugins"
import * as fs from "fs-extra"
import { store } from "../../redux"
import { validateEnginesWithActivity } from "../../utils/validate-engines"

async function run(): Promise<void> {
  process.env.GATSBY_SLICES = `1`
  
  reporter.verbose(`loading config and plugins`)
  await loadConfigAndPlugins({
    siteDirectory: process.cwd(),
  })

  try {
    reporter.verbose(`clearing webpack cache`)
    
    await fs.remove(process.cwd() + `/.cache/webpack/query-engine`)
    await fs.remove(process.cwd() + `/.cache/webpack/page-ssr`)
  } catch (e) {
    
  }

  const state = store.getState()

  
  const buildActivityTimer = reporter.activityTimer(
    `(Re)Building Rendering Engines`
  )
  try {
    buildActivityTimer.start()
    await Promise.all([
      createGraphqlEngineBundle(process.cwd(), reporter, true),
      createPageSSRBundle({
        rootDir: process.cwd(),
        components: store.getState().components,
        staticQueriesByTemplate: state.staticQueriesByTemplate,
        webpackCompilationHash: state.webpackCompilationHash, 
        reporter,
        isVerbose: state.program.verbose,
      }),
    ])
  } catch (err) {
    buildActivityTimer.panic(err)
  } finally {
    buildActivityTimer.end()
  }

  await validateEnginesWithActivity(process.cwd())

  reporter.info(`Rebuilding Rendering Engines finished`)
}

run()
