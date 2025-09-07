import { parse, posix } from "path"
import { slash } from "gatsby-core-utils/path"

export function createPath(
  filePath: string,
  withTrailingSlash: boolean = false,
  usePathBase: boolean = false
): string {
  const { dir, name, base } = parse(filePath)
  
  
  
  const parsedBase = base === `index` ? `` : base
  const parsedName = name === `index` ? `` : name
  const postfix = withTrailingSlash ? `/` : ``

  
  return slash(
    posix.join(`/`, dir, usePathBase ? parsedBase : parsedName, postfix)
  )
}
