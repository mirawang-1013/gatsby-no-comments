import address from "address"
import chalk from "chalk"
import url from "url"

export interface IPreparedUrls {
  lanUrlForConfig: string
  lanUrlForTerminal: string
  localUrlForTerminal: string
  localUrlForBrowser: string
}

export function prepareUrls(
  protocol: `http` | `https`,
  host: string,
  port: number
): IPreparedUrls {
  const formatUrl = (hostname: string): string =>
    url.format({
      protocol,
      hostname,
      port,
      pathname: `/`,
    })
  const prettyPrintUrl = (hostname: string): string =>
    url.format({
      protocol,
      hostname,
      port: chalk.bold(String(port)),
      pathname: `/`,
    })

  const isUnspecifiedHost = host === `0.0.0.0` || host === `::`
  let prettyHost = host
  let lanUrlForConfig
  let lanUrlForTerminal
  if (isUnspecifiedHost) {
    prettyHost = `localhost`

    try {
      
      lanUrlForConfig = address.ip()
      if (lanUrlForConfig) {
        
        
        if (
          /^10[.]|^172[.](1[6-9]|2[0-9]|3[0-1])[.]|^192[.]168[.]/.test(
            lanUrlForConfig
          )
        ) {
          
          lanUrlForTerminal = prettyPrintUrl(lanUrlForConfig)
        } else {
          
          lanUrlForConfig = undefined
        }
      }
    } catch (_e) {
      
    }
  }
  
  
  
  const localUrlForTerminal = prettyPrintUrl(prettyHost)
  const localUrlForBrowser = formatUrl(prettyHost)
  return {
    lanUrlForConfig,
    lanUrlForTerminal,
    localUrlForTerminal,
    localUrlForBrowser,
  }
}
