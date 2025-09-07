import path from "path"
import { copyLibFiles } from "@builder.io/partytown/utils"
import { CreateDevServerArgs } from "gatsby"
import { thirdPartyProxyPath, partytownProxy } from "./proxy"


exports.onPreBootstrap = async ({ store }): Promise<void> => {
  const { program } = store.getState()
  await copyLibFiles(path.join(program.directory, `public`, `~partytown`))
}


exports.createPages = ({ actions, store }): void => {
  const { createRedirect } = actions

  const { config = {} } = store.getState()
  const { partytownProxiedURLs = [] } = config

  for (const host of partytownProxiedURLs) {
    const encodedURL: string = encodeURIComponent(host)

    createRedirect({
      fromPath: `${thirdPartyProxyPath}?url=${encodedURL}`,
      toPath: host,
      statusCode: 200,
    })
  }
}

export async function onCreateDevServer({
  app,
  store,
}: CreateDevServerArgs): Promise<void> {
  const { config } = store.getState()
  const { partytownProxiedURLs = [] } = config || {}

  app.use(thirdPartyProxyPath, partytownProxy(partytownProxiedURLs))
}
