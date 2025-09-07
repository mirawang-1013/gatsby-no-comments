import path from "path"
import { basename } from "path"
import { createHash } from "crypto"
import { execSync } from "child_process"
import { readdirSync, readFileSync } from "fs"

import gitUp from "git-up"
import { getCIName } from "gatsby-core-utils"


const typedGitUp = gitUp as (input: string) => {
  resource: string
  pathname: string
}

interface IRepositoryData {
  provider: string
  owner?: string
  name?: string
}

export interface IRepositoryId {
  repositoryId: string
  repositoryData?: IRepositoryData | null
}

const hash = (str: string): string =>
  createHash(`sha256`).update(str).digest(`hex`)

export const getRepoMetadata = (url: string): IRepositoryData | null => {
  try {
    
    const { resource: provider, pathname } = typedGitUp(url)

    const res: IRepositoryData = { provider: hash(provider) }

    const userAndRepo = pathname.split(`/`)

    if (userAndRepo.length >= 3) {
      res.owner = hash(userAndRepo[1])
      res.name = hash(userAndRepo[2].replace(`.git`, ``))
    }

    return res
  } catch (e) {
    
  }
  return null
}

const getRepositoryIdFromPath = (): string => basename(process.cwd())

const getGitRemoteWithGit = (): IRepositoryId | null => {
  try {
    
    const originBuffer = execSync(
      `git config --local --get remote.origin.url`,
      { timeout: 1000, stdio: `pipe`, windowsHide: true }
    )
    const repo = String(originBuffer).trim()
    if (repo) {
      return {
        repositoryId: `git:${hash(repo)}`,
        repositoryData: getRepoMetadata(repo),
      }
    }
  } catch (e) {
    
  }
  return null
}

const getRepositoryFromNetlifyEnv = (): IRepositoryId | null => {
  if (process.env.NETLIFY) {
    try {
      const url = process.env.REPOSITORY_URL!
      const repoPart = url.split(`@`)[1]
      if (repoPart) {
        return {
          repositoryId: `git:${hash(repoPart)}`,
          repositoryData: getRepoMetadata(url),
        }
      }
    } catch (e) {
      
    }
  }
  return null
}

function getRepositoryFromHerokuEnv(): IRepositoryId | null {
  if (getCIName() !== `Heroku`) {
    return null
  }

  
  
  const proc = readdirSync(`/proc`).filter(dir => Number.isFinite(Number(dir)))
  const len = proc.length
  for (let i = 0; i < len; i++) {
    const dir = proc[i]
    try {
      
      const environData = readFileSync(path.join(`/proc`, dir, `environ`))
        ?.toString(`utf8`)
        ?.split(/\0/)
        ?.find(e => e.indexOf(`RECEIVE_DATA`) >= 0)
        ?.replace(`RECEIVE_DATA=`, ``)

      if (!environData) {
        continue
      }
      const data = JSON.parse(environData)
      const url = data?.push_metadata?.source_url
      if (url) {
        return {
          repositoryId: `heroku:${hash(url)}`,
          repositoryData: getRepoMetadata(url),
        }
      }
    } catch (e) {
      
    }
  }
  return null
}

export const getRepositoryId = (): IRepositoryId => {
  const gitRepo =
    getGitRemoteWithGit() ||
    getRepositoryFromNetlifyEnv() ||
    getRepositoryFromHerokuEnv()
  if (gitRepo) {
    return gitRepo
  } else {
    const repo = getRepositoryIdFromPath()
    return { repositoryId: `pwd:${hash(repo)}` }
  }
}
