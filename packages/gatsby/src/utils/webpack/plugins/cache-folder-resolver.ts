import Resolver from "enhanced-resolve/lib/Resolver"
import mod from "module"

interface IRequest {
  request?: string
  path: string
}

type ProcessWithPNP = NodeJS.ProcessVersions & { pnp?: string }


export class CacheFolderResolver {
  private requestsFolder: string
  private isEnabled = false

  constructor(requestsFolder: string) {
    this.requestsFolder = requestsFolder

    if ((process.versions as ProcessWithPNP).pnp) {
      
      this.isEnabled = true
    } else if (/node_modules[/\\]\.pnpm/.test(process.env.NODE_PATH ?? ``)) {
      
      this.isEnabled = true
    } else {
      
      
      
      
      

      
      
      
      
      
      
      const modulesToCheck = [
        `prop-types`,
        `lodash/isEqual`,
        `mitt`,
        `shallow-compare`,
        `@gatsbyjs/reach-router`,
        `gatsby-react-router-scroll`,
        `react-server-dom-webpack`,
        `gatsby-link`,
      ]

      
      let isEverythingResolvableFromCacheDir = true
      const cacheDirReq = mod.createRequire(requestsFolder)
      for (const cacheDirDep of modulesToCheck) {
        try {
          cacheDirReq.resolve(cacheDirDep)
        } catch {
          
          isEverythingResolvableFromCacheDir = false
          break
        }
      }

      
      let isEverythingResolvableFromGatsbyPackage = true
      for (const cacheDirDep of modulesToCheck) {
        try {
          require.resolve(cacheDirDep)
        } catch {
          
          isEverythingResolvableFromGatsbyPackage = false
          break
        }
      }

      
      
      if (
        !isEverythingResolvableFromCacheDir &&
        isEverythingResolvableFromGatsbyPackage
      ) {
        this.isEnabled = true
      }
    }
  }

  apply(resolver: Resolver): void {
    if (!this.isEnabled) {
      return
    }

    const target = resolver.ensureHook(`raw-module`)
    resolver
      .getHook(`raw-module`)
      .tapAsync(
        `CacheFolderResolver`,
        (
          request: IRequest,
          resolveContext: unknown,
          callback: (err?: Error | null, result?: unknown) => void
        ) => {
          const req = request.request
          if (!req) {
            return callback()
          }

          if (!request.path.startsWith(this.requestsFolder)) {
            return callback()
          }

          const packageMatch = /^(@[^/]+\/)?[^/]+/.exec(req)
          if (!packageMatch) {
            return callback()
          }

          
          const obj = {
            ...request,
            path: __dirname,
          }

          return resolver.doResolve(
            target,
            obj,
            `change issuer to gatsby package by cache-folder-resolver to fix pnp`,
            resolveContext,
            callback
          )
        }
      )
  }
}
