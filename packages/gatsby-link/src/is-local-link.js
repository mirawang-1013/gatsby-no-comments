
const ABSOLUTE_URL_REGEX = /^[a-zA-Z][a-zA-Z\d+\-.]*?:/
const isAbsolute = path => ABSOLUTE_URL_REGEX.test(path)

export const isLocalLink = path => {
  if (typeof path !== `string`) {
    return undefined
    
    
  }

  return !isAbsolute(path)
}
