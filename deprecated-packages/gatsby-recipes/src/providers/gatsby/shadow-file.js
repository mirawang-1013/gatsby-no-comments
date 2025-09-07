import path from "path"
import fs from "fs-extra"
import * as Joi from "@hapi/joi"

import { slash } from "gatsby-core-utils"

import resourceSchema from "../resource-schema"
import getDiff from "../utils/get-diff"
const fileExists = filePath => fs.existsSync(filePath)

export const relativePathForShadowedFile = ({ theme, filePath }) => {
  
  const [_src, ...filePathParts] = filePath.split(`/`)
  const relativePath = path.join(`src`, theme, path.join(...filePathParts))
  return slash(relativePath)
}

export const createPathToThemeFile = ({ root, theme, filePath }) => {
  
  const fullPath = path.join(root, `node_modules`, theme, filePath)
  return slash(fullPath)
}

export const splitId = id => {
  
  
  const [_src, ...filePathParts] = id.split(`/`)
  let theme
  let filePath
  
  if (filePathParts[0][0] === `@`) {
    theme = path.join(filePathParts[0], filePathParts[1])
    filePath = path.join(...filePathParts.slice(2))
  } else {
    theme = filePathParts[0]
    filePath = path.join(...filePathParts.slice(1))
  }
  return {
    theme: slash(theme),
    filePath: slash(filePath),
  }
}

const create = async ({ root }, { theme, path: filePath }) => {
  const id = relativePathForShadowedFile({ filePath, theme })

  const fullFilePathToShadow = createPathToThemeFile({ root, theme, filePath })

  const contents = await fs.readFile(fullFilePathToShadow, `utf8`)

  const shadowedFilePath = path.join(root, id)

  await fs.ensureFile(shadowedFilePath)
  await fs.writeFile(shadowedFilePath, contents)

  const result = await read({ root }, id)
  return result
}

const read = async ({ root }, id) => {
  
  const { theme, filePath } = splitId(id)

  const shadowedFilePath = path.join(root, id)

  if (!fileExists(shadowedFilePath)) {
    return undefined
  }

  const contents = await fs.readFile(shadowedFilePath, `utf8`)

  const resource = {
    id,
    theme,
    path: id,
    contents,
  }

  resource._message = message(resource)

  return resource
}

const destroy = async ({ root }, { id }) => {
  const resource = await read({ root }, id)
  await fs.unlink(path.join(root, id))
  return resource
}

const schema = {
  theme: Joi.string(),
  path: Joi.string(),
  contents: Joi.string(),
  ...resourceSchema,
}

export const validate = resource =>
  Joi.validate(resource, schema, { abortEarly: false })

export { schema, create, create as update, read, destroy }

const message = resource =>
  `Shadowed ${resource.id || resource.path} from ${resource.theme}`

export const plan = async ({ root }, { theme, path: filePath, id }) => {
  let currentResource = ``
  let newContents = ``
  if (!id) {
    
    id = relativePathForShadowedFile({ theme, filePath })
  }

  currentResource = (await read({ root }, id)) || {}

  
  const fullFilePathToShadow = path.join(root, `node_modules`, theme, filePath)

  try {
    newContents = await fs.readFile(fullFilePathToShadow, `utf8`)
  } catch (e) {
    
    
  }

  const newResource = {
    id,
    theme,
    path: filePath,
    contents: newContents,
  }

  const diff = await getDiff(currentResource?.contents || ``, newContents)

  return {
    id,
    theme,
    path: filePath,
    diff,
    currentState: currentResource,
    dependsOn: [{ resourceName: `NPMPackage`, name: theme }],
    newState: newResource,
    describe: `Shadow ${filePath} from the theme ${theme}`,
  }
}
