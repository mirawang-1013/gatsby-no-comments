
import semver from "semver"
import { isCI } from "gatsby-core-utils"

export const startLogger = (): void => {
  if (!process.env.GATSBY_LOGGER) {
    if (
      semver.satisfies(process.version, `>=8`) &&
      !isCI() &&
      typeof jest === `undefined`
    ) {
      process.env.GATSBY_LOGGER = `ink`
    } else {
      process.env.GATSBY_LOGGER = `yurnalist`
    }
  }
  
  if (process.send && !process.env.GATSBY_WORKER_POOL_WORKER) {
    
    
    

    
    require(`./loggers/ipc`).initializeIPCLogger()
  }

  if (process.env.GATSBY_LOGGER.includes(`json`)) {
    
    require(`./loggers/json`).initializeJSONLogger()
  } else if (process.env.GATSBY_LOGGER.includes(`yurnalist`)) {
    
    require(`./loggers/yurnalist`).initializeYurnalistLogger()
  } else {
    
    require(`./loggers/ink`).initializeINKLogger()
  }
}
