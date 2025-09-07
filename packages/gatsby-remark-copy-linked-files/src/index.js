
const visit = require(`unist-util-visit`)
const isRelativeUrl = require(`is-relative-url`)
const fsExtra = require(`fs-extra`)
const path = require(`path`)
const _ = require(`lodash`)
const cheerio = require(`cheerio`)
const imageSize = require(`probe-image-size`)

const DEPLOY_DIR = `public`

const invalidDestinationDirMessage = dir =>
  `[gatsby-remark-copy-linked-files You have supplied an invalid destination directory. The destination directory must be a child but was: ${dir}`


const destinationIsValid = dest => !path.relative(`./`, dest).startsWith(`..`)

const validateDestinationDir = dir => {
  if (typeof dir === `undefined`) {
    return true
  } else if (typeof dir === `string`) {
    
    return destinationIsValid(`${dir}/n/h/a`)
  } else if (_.isFunction(dir)) {
    
    return destinationIsValid(
      `${dir({ name: `n`, hash: `h`, absolutePath: `a` })}`
    )
  } else {
    return false
  }
}

const defaultDestination = linkNode =>
  `${linkNode.internal.contentDigest}/${linkNode.name}.${linkNode.extension}`

const getDestination = (linkNode, dir) => {
  if (_.isFunction(dir)) {
    return `${dir({
      name: linkNode.name,
      hash: linkNode.internal.contentDigest,
      absolutePath: linkNode.absolutePath,
    })}.${linkNode.extension}`
  } else if (_.isString(dir)) {
    return `${dir}/${defaultDestination(linkNode)}`
  } else {
    return defaultDestination(linkNode)
  }
}

const newPath = (linkNode, options) => {
  const { destinationDir } = options
  const destination = getDestination(linkNode, destinationDir)
  const paths = [process.cwd(), DEPLOY_DIR, destination]
  return path.posix.join(...paths)
}

const newLinkURL = (linkNode, options, pathPrefix) => {
  const { destinationDir } = options
  const destination = getDestination(linkNode, destinationDir)
  const startsWithSlash = destination.startsWith(`/`)
  return `${pathPrefix ? pathPrefix : ``}${
    startsWithSlash ? `` : `/`
  }${destination}`
}

function toArray(buf) {
  const arr = new Array(buf.length)

  for (let i = 0; i < buf.length; i++) {
    arr[i] = buf[i]
  }

  return arr
}

module.exports = (
  { files, markdownNode, markdownAST, pathPrefix, getNode },
  pluginOptions = {}
) => {
  const defaults = {
    ignoreFileExtensions: [`png`, `jpg`, `jpeg`, `bmp`, `tiff`],
  }
  const { destinationDir } = pluginOptions
  if (!validateDestinationDir(destinationDir))
    return Promise.reject(invalidDestinationDirMessage(destinationDir))

  const options = _.defaults({}, pluginOptions, defaults)

  const filesToCopy = new Map()
  
  
  const visitor = link => {
    if (isRelativeUrl(link.url) && getNode(markdownNode.parent).dir) {
      const linkPath = path.posix.join(
        getNode(markdownNode.parent).dir,
        link.url
      )
      const linkNode = _.find(files, file => {
        if (file && file.absolutePath) {
          return file.absolutePath === linkPath
        }
        return null
      })
      if (linkNode && linkNode.absolutePath) {
        const newFilePath = newPath(linkNode, options)

        
        if (linkPath === newFilePath) return

        const linkURL = newLinkURL(linkNode, options, pathPrefix)
        link.url = linkURL
        filesToCopy.set(linkPath, newFilePath)
      }
    }
  }

  
  
  const generateImagesAndUpdateNode = function (image, node) {
    const imagePath = path.posix.join(
      getNode(markdownNode.parent).dir,
      image.attr(`src`)
    )
    const imageNode = _.find(files, file => {
      if (file && file.absolutePath) {
        return file.absolutePath === imagePath
      }
      return null
    })
    if (!imageNode || !imageNode.absolutePath) {
      return
    }

    const initialImageSrc = image.attr(`src`)
    
    
    const link = { url: image.attr(`src`) }
    visitor(link)
    node.value = node.value.replace(
      new RegExp(image.attr(`src`), `g`),
      link.url
    )

    let dimensions

    if (!image.attr(`width`) || !image.attr(`height`)) {
      dimensions = imageSize.sync(
        toArray(fsExtra.readFileSync(imageNode.absolutePath))
      )
    }

    
    const srcSplit = initialImageSrc.split(`/`)
    const fileName = srcSplit[srcSplit.length - 1]
    const fileNameNoExt = fileName.replace(/\.[^/.]+$/, ``)
    const defaultAlt = fileNameNoExt.replace(/[^A-Z0-9]/gi, ` `)

    image.attr(`alt`, image.attr(`alt`) ? image.attr(`alt`) : defaultAlt)
    image.attr(
      `width`,
      image.attr(`width`) ? image.attr(`width`) : dimensions.width
    )
    image.attr(
      `height`,
      image.attr(`height`) ? image.attr(`height`) : dimensions.height
    )
  }

  visit(markdownAST, `link`, link => {
    const ext = link.url.split(`.`).pop()
    if (options.ignoreFileExtensions.includes(ext)) {
      return
    }

    visitor(link)
  })

  visit(markdownAST, `definition`, definition => {
    const ext = definition.url.split(`.`).pop()
    if (options.ignoreFileExtensions.includes(ext)) {
      return
    }

    visitor(definition)
  })

  
  visit(markdownAST, `image`, image => {
    const ext = image.url.split(`.`).pop()
    if (options.ignoreFileExtensions.includes(ext)) {
      return
    }

    
    if (markdownNode.parent && !getNode(markdownNode.parent).dir) {
      return
    }

    const imagePath = path.posix.join(
      getNode(markdownNode.parent).dir,
      image.url
    )
    const imageNode = _.find(files, file => {
      if (file && file.absolutePath) {
        return file.absolutePath === imagePath
      }
      return false
    })

    if (imageNode) {
      visitor(image)
    }
  })

  
  visit(markdownAST, [`html`, `jsx`], node => {
    const $ = cheerio.load(node.value)

    function processUrl({ url, isRequired }) {
      try {
        const ext = url.split(`.`).pop()
        if (!options.ignoreFileExtensions.includes(ext) || isRequired) {
          
          
          const link = { url }
          visitor(link)
          node.value = node.value.replace(new RegExp(url, `g`), link.url)
        }
      } catch (err) {
        
      }
    }

    
    function extractUrlAttributeAndElement(selection, attribute) {
      return (
        selection
          
          .map(function () {
            const element = $(this)
            const url = $(this).attr(attribute)
            if (url && isRelativeUrl(url)) {
              return { url, element }
            }
            return undefined
          })
          
          .toArray()
          
          .filter(Boolean)
      )
    }

    
    extractUrlAttributeAndElement($(`img[src]`), `src`).forEach(
      ({ url, element }) => {
        try {
          const ext = url.split(`.`).pop()
          if (!options.ignoreFileExtensions.includes(ext)) {
            generateImagesAndUpdateNode(element, node)
          }
        } catch (err) {
          
        }
      }
    )

    
    extractUrlAttributeAndElement(
      $(`video source[src], video[src]`),
      `src`
    ).forEach(processUrl)

    
    extractUrlAttributeAndElement($(`video[poster]`), `poster`).forEach(
      extractedUrlAttributeAndElement =>
        processUrl({ ...extractedUrlAttributeAndElement, isRequired: true })
    )

    
    extractUrlAttributeAndElement(
      $(`audio source[src], audio[src]`),
      `src`
    ).forEach(processUrl)

    
    extractUrlAttributeAndElement($(`object param[value]`), `value`).forEach(
      processUrl
    )

    
    extractUrlAttributeAndElement($(`a[href]`), `href`).forEach(processUrl)

    return
  })

  return Promise.all(
    Array.from(filesToCopy, async ([linkPath, newFilePath]) => {
      
      if (!fsExtra.existsSync(newFilePath)) {
        try {
          await fsExtra.ensureDir(path.dirname(newFilePath))
          await fsExtra.copy(linkPath, newFilePath)
        } catch (err) {
          console.error(`error copying file`, err)
        }
      }
    })
  )
}
