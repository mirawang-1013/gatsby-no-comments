const path = require(`path`)
const Url = require(`url`)
const { createFilePath } = require(`gatsby-core-utils`)


function getParsedPath(url) {
  return path.parse(Url.parse(url).pathname)
}


export function getRemoteFileExtension(url) {
  return getParsedPath(url).ext
}


export function getRemoteFileName(url) {
  return decodeURIComponent(getParsedPath(url).name)
}




export { createFilePath }
