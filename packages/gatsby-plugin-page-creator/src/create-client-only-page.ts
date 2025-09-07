import { Actions } from "gatsby"
import {
  createPath,
  applyTrailingSlashOption,
  TrailingSlash,
} from "gatsby-page-utils"
import { getMatchPath } from "gatsby-core-utils"





export function createClientOnlyPage(
  filePath: string,
  absolutePath: string,
  actions: Actions,
  trailingSlash: TrailingSlash
): void {
  const path = createPath(filePath)
  const modifiedPath = applyTrailingSlashOption(path, trailingSlash)

  actions.createPage({
    path: modifiedPath,
    matchPath: getMatchPath(path),
    component: absolutePath,
    context: {},
  })
}
