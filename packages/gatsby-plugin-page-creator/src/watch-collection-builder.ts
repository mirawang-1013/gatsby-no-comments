import { Actions, Reporter } from "gatsby"
import chokidar from "chokidar"
import { collectionExtractQueryString } from "./collection-extract-query-string"


export function watchCollectionBuilder(
  absolutePath: string,
  previousQueryString: string,
  paths: Array<string>,
  actions: Actions,
  reporter: Reporter,
  rerunCollectionBuilder: () => void
): void {
  const watcher = chokidar.watch(absolutePath).on(`change`, () => {
    const queryString = collectionExtractQueryString(absolutePath, reporter)

    
    
    if (queryString !== previousQueryString) {
      
      
      watcher.close()

      
      paths.forEach(path =>
        actions.deletePage({ path, component: absolutePath })
      )

      
      rerunCollectionBuilder()
    }
  })
}
