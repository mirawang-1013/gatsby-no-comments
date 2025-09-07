
import path from "path"
import tmp from "tmp"
import fs from "fs-extra"
import xdgBasedir from "xdg-basedir"
import { createContentDigest } from "./create-content-digest"
import { isCI } from "./ci"

const globalConfigPath = xdgBasedir.config || tmp.fileSync().name

const getSiteDir = (programPath: string): string => {
  const hash = createContentDigest(programPath)

  return path.join(globalConfigPath, `gatsby`, `sites`, hash)
}

const DATA_FILE_EXTENSION = `.json`
const getDataFilePath = (siteDir: string, serviceName: string): string =>
  path.join(siteDir, `${serviceName}${DATA_FILE_EXTENSION}`)

const lockfileOptions = {
  
  stale: 5000,
}

export type UnlockFn = () => Promise<void>


function getLockFileInstance(): typeof import("proper-lockfile") {
  return import(`proper-lockfile`)
}

const memoryServices = {}
export const createServiceLock = async (
  programPath: string,
  serviceName: string,
  content: Record<string, any>
): Promise<UnlockFn | null> => {
  
  
  if (isCI()) {
    if (memoryServices[serviceName]) return null

    memoryServices[serviceName] = content
    return async (): Promise<void> => {
      delete memoryServices[serviceName]
    }
  }

  const siteDir = getSiteDir(programPath)

  await fs.ensureDir(siteDir)

  const serviceDataFile = getDataFilePath(siteDir, serviceName)

  try {
    await fs.writeFile(serviceDataFile, JSON.stringify(content))

    const lockfile = await getLockFileInstance()
    const unlock = await lockfile.lock(serviceDataFile, lockfileOptions)

    return unlock
  } catch (err) {
    return null
  }
}

export const getService = async <T = Record<string, unknown>>(
  programPath: string,
  serviceName: string,
  ignoreLockfile: boolean = false
): Promise<T | null> => {
  if (isCI()) return memoryServices[serviceName] || null

  const siteDir = getSiteDir(programPath)
  const serviceDataFile = getDataFilePath(siteDir, serviceName)

  try {
    const lockfile = await getLockFileInstance()
    if (
      ignoreLockfile ||
      (await lockfile.check(serviceDataFile, lockfileOptions))
    ) {
      return JSON.parse(
        await fs.readFile(serviceDataFile, `utf8`).catch(() => `null`)
      )
    }

    return null
  } catch (err) {
    return null
  }
}

export const getServices = async (programPath: string): Promise<any> => {
  if (isCI()) return memoryServices
  const siteDir = getSiteDir(programPath)

  const serviceNames = (await fs.readdir(siteDir))
    .filter(file => file.endsWith(DATA_FILE_EXTENSION))
    .map(file => file.replace(DATA_FILE_EXTENSION, ``))

  const services = {}
  await Promise.all(
    serviceNames.map(async service => {
      services[service] = await getService(programPath, service, true)
    })
  )

  return services
}
