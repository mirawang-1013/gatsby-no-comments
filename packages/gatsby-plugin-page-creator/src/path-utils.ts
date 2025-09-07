import glob from "globby"



const extractModelRegex = /\{([a-zA-Z_][\w]*)\./



export function extractModel(absolutePath: string): string {
  const model = extractModelRegex.exec(absolutePath)

  
  
  if (!model) {
    return ``
  }

  return model[1]
}


export function removeFileExtension(absolutePath: string): string {
  return absolutePath.replace(/\.[a-z]+$/, ``)
}


export function stripTrailingSlash(str: string): string {
  return str.endsWith(`/`) ? str.slice(0, -1) : str
}

const curlyBracesContentsRegex = /\{.*?\}/g



export function extractAllCollectionSegments(
  absolutePath: string
): Array<string> {
  const slugParts = absolutePath.match(curlyBracesContentsRegex)

  
  if (!slugParts) {
    throw new Error(
      `An error occurred building the slug parts. This is likely a bug within Gatsby and not your code. Please report it to us if you run into this.`
    )
  }

  return slugParts
}

const extractFieldWithoutUnionRegex = /\(.*\)__/g


export function extractFieldWithoutUnion(filePart: string): Array<string> {
  const extracts = extractField(filePart)

  return extracts.map(e => e.replace(extractFieldWithoutUnionRegex, ``))
}

const extractFieldRegexCurlyBraces = /[{}]/g


const extractFieldGraphQLModel = /[a-zA-Z_][\w]*\./


export function extractField(filePart: string): Array<string> {
  const content = filePart.match(curlyBracesContentsRegex)

  if (!content) {
    return [``]
  }

  return content.map(c =>
    c
      .replace(extractFieldRegexCurlyBraces, ``)
      .replace(extractFieldGraphQLModel, ``)
  )
}

const switchToPeriodDelimitersRegex = /__/g





export function switchToPeriodDelimiters(filePart: string): string {
  
  return filePart.replace(switchToPeriodDelimitersRegex, `.`)
}

const convertUnionSyntaxToGraphqlRegex = /\(/g


export function convertUnionSyntaxToGraphql(filePart: string): string {
  return filePart
    .replace(convertUnionSyntaxToGraphqlRegex, `... on `)
    .replace(/\)/g, ``)
}




export function compose(
  ...functions: Array<(filePart: string) => string>
): (filePart: string) => string {
  return (filePart: string): string =>
    functions.reduce((value, fn) => fn(value), filePart)
}




export const pagesGlob = `**/**\\{*\\}**(/**)`
export const findCollectionPageFiles = (
  pagesPath: string
): Promise<Array<string>> => glob(pagesGlob, { cwd: pagesPath })
