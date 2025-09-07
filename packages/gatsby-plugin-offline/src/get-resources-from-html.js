const cheerio = require(`cheerio`)
const path = require(`path`)
const fs = require(`fs`)
const _ = require(`lodash`)

module.exports = (htmlPath, pathPrefix) => {
  
  let html
  try {
    
    html = fs.readFileSync(path.resolve(htmlPath))
  } catch (err) {
    
    
    
    if (err.code === `ENOENT`) {
      return []
    } else {
      throw err
    }
  }

  
  const $ = cheerio.load(html)

  
  const criticalFilePaths = []

  $(`
    script[src],
    link[as=script],
    link[as=font],
    link[as=fetch],
    link[rel=stylesheet],
    style[data-href]
  `).each((_, elem) => {
    const $elem = $(elem)
    const url =
      $elem.attr(`src`) || $elem.attr(`href`) || $elem.attr(`data-href`)

    
    const blackListRegex = /(\.xml$|^\/\/|^http)/

    
    
    if (url && !blackListRegex.test(url) && url.startsWith(`${pathPrefix}/`)) {
      criticalFilePaths.push(url.replace(/^\
    }
  })

  
  
  
  return _.uniq(criticalFilePaths).map(url => url.slice(pathPrefix.length))
}
