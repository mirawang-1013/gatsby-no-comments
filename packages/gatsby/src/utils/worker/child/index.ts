import { isWorker } from "gatsby-worker"
import { initJobsMessagingInWorker } from "../../jobs/worker-messaging"
import { initReporterMessagingInWorker } from "../reporter"

initJobsMessagingInWorker()
initReporterMessagingInWorker()


if (isWorker) {
  global.__GATSBY = process.env.GATSBY_NODE_GLOBALS
    ? JSON.parse(process.env.GATSBY_NODE_GLOBALS)
    : {}
}

export {
  renderHTMLProd,
  renderHTMLDev,
  renderPartialHydrationProd,
  renderSlices,
} from "./render-html"
export { setInferenceMetadata, buildSchema } from "./schema"
export { setComponents, runQueries, saveQueriesDependencies } from "./queries"
export { loadConfigAndPlugins } from "./load-config-and-plugins"


export function deleteModuleCache(htmlComponentRendererPath: string): void {
  delete require.cache[require.resolve(htmlComponentRendererPath)]
}
