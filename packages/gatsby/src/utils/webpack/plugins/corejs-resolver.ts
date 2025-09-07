import Resolver from "enhanced-resolve/lib/Resolver"
import path from "path"


const coreJs2FileRegex = /\/modules\/(es6|es7|web)\.|\/es6\/|\/es7\


const replaceMap = [
  [`/es6.`, `/es.`],
  [`/es7.`, `/es.`],
  [`/es6/`, `/es/`],
  [`/es7/`, `/es/`],
  [`/es7/`, `/es/`],
  [`web.dom.iterable`, `web.dom-collections.iterator.js`],
  [`typed.data-view`, `data-view`],
  [`regexp.match`, `string.match`],
  [`regexp.replace`, `string.replace`],
  [`regexp.search`, `string.search`],
  [`regexp.split`, `string.split`],
]

interface IRequest {
  request?: string
  path: string
}


export class CoreJSResolver {
  _coreJSNodeModulesPath: string

  constructor() {
    
    
    this._coreJSNodeModulesPath = path.dirname(
      path.dirname(require.resolve(`core-js`))
    )
  }

  apply(resolver: Resolver): void {
    const target = resolver.ensureHook(`resolve`)
    const coreJsModulePath = this._coreJSNodeModulesPath

    function resolve(
      request: IRequest,
      resolveContext: unknown,
      callback: (err?: Error | null, result?: unknown) => void
    ): void {
      const innerRequest = request.request || request.path

      
      if (!innerRequest || !innerRequest.startsWith(`core-js/`)) {
        return void callback()
      }

      let coreJsRequest = innerRequest
      let resolveMessage = `alias core-js@3 to gatsby's core-js package`

      
      if (coreJs2FileRegex.test(coreJsRequest)) {
        replaceMap.forEach(([search, replace]) => {
          coreJsRequest = coreJsRequest.replace(search, replace)
        })

        resolveMessage = `map core-js@2(${innerRequest}) to corejs@3(${coreJsRequest})`
      }

      return void resolver.doResolve(
        target,
        {
          ...request,
          request: path.resolve(coreJsModulePath, coreJsRequest),
        },
        resolveMessage,
        resolveContext,
        (err, result) => {
          if (err) {
            return callback(err)
          }

          
          
          
          if (result === undefined) {
            return callback()
          }

          return callback(null, result)
        }
      )
    }

    resolver.getHook(`described-resolve`).tapAsync(`CoreJSResolver`, resolve)
    resolver.getHook(`file`).tapAsync(`CoreJSResolver`, resolve)
  }
}
