const path = require(`path`)
const debug = require(`debug`)(`gatsby:component-shadowing`)
const fs = require(`fs`)
const _ = require(`lodash`)
const { splitComponentPath } = require(`gatsby-core-utils`)











const DEFAULT_FILE_EXTENSIONS_CATEGORIES = {
  
  js: `code`,
  jsx: `code`,
  ts: `code`,
  tsx: `code`,
  cjs: `code`,
  mjs: `code`,
  mts: `code`,
  coffee: `code`,

  
  json: `json`,
  yaml: `json`,
  yml: `json`,

  
  css: `stylesheet`,
  sass: `stylesheet`,
  scss: `stylesheet`,
  less: `stylesheet`,
  "css.js": `stylesheet`,

  
  jpeg: `image`,
  jpg: `image`,
  jfif: `image`,
  png: `image`,
  tiff: `image`,
  webp: `image`,
  avif: `image`,
  gif: `image`,

  
  woff: `font`,
  woff2: `font`,
}







module.exports = class GatsbyThemeComponentShadowingResolverPlugin {
  constructor({ projectRoot, themes, extensions, extensionsCategory }) {
    debug(
      `themes list`,
      themes.map(({ themeName }) => themeName)
    )
    this.themes = themes
    this.projectRoot = projectRoot

    this.extensions = extensions ?? []
    this.extensionsCategory = {
      ...DEFAULT_FILE_EXTENSIONS_CATEGORIES,
      ...extensionsCategory,
    }
    this.additionalShadowExtensions = this.buildAdditionalShadowExtensions()
  }

  buildAdditionalShadowExtensions() {
    const extensionsByCategory = _.groupBy(
      this.extensions,
      ext => this.extensionsCategory[ext.substring(1)] || `undefined`
    )

    const additionalExtensions = []
    for (const [category, exts] of Object.entries(extensionsByCategory)) {
      if (category === `undefined`) continue
      for (const ext of exts) {
        additionalExtensions.push({ key: ext, value: exts })
      }
    }

    
    
    return additionalExtensions.sort(
      ({ key: a }, { key: b }) => a.length <= b.length
    )
  }

  apply(resolver) {
    
    resolver
      .getHook(`resolve`)
      .tapAsync(
        `GatsbyThemeComponentShadowingResolverPlugin`,
        (request, stack, callback) => {
          if (!request._gatsbyThemeShadowingOriginalRequestPath) {
            request._gatsbyThemeShadowingOriginalRequestPath = request.request
          }
          return callback()
        }
      )

    
    resolver
      .getHook(`before-resolved`)
      .tapAsync(
        `GatsbyThemeComponentShadowingResolverPlugin`,
        (request, stack, callback) => {
          const [theme, component] = this.getThemeAndComponent(request.path)
          if (!theme) {
            return callback()
          }

          if (
            
            request.context.issuer &&
            
            this.requestPathIsIssuerShadowPath({
              component,
              theme,
              issuerPath: request.context.issuer,
              userSiteDir: this.projectRoot,
            })
          ) {
            return callback()
          }

          const originalRequestPath =
            request._gatsbyThemeShadowingOriginalRequestPath
          const originalRequestComponent = path.basename(originalRequestPath)

          
          const builtComponentPath = this.resolveComponentPath({
            theme,
            component,
            originalRequestComponent,
          })

          if (builtComponentPath) {
            return resolver.doResolve(
              resolver.hooks.describedRelative,
              { ...request, path: builtComponentPath },
              null,
              {},
              callback
            )
          } else {
            return callback()
          }
        }
      )
  }

  
  resolveComponentPath({
    theme,
    component: originalComponent,
    originalRequestComponent,
  }) {
    const [component, content] = splitComponentPath(originalComponent)

    
    const themes = this.themes.filter(
      ({ themeName }) => themeName !== theme.themeName
    )

    const themesArray = [
      path.join(this.projectRoot, `src`, theme.themeName),
    ].concat(
      themes
        .reverse()
        .map(({ themeDir }) => path.join(themeDir, `src`, theme.themeName))
    )

    const acceptableShadowFileNames = this.getAcceptableShadowFileNames(
      path.basename(component),
      originalRequestComponent
    )

    for (const theme of themesArray) {
      const possibleComponentPath = path.join(theme, component)
      debug(`possibleComponentPath`, possibleComponentPath)

      let dir
      try {
        
        
        dir = fs.readdirSync(path.dirname(possibleComponentPath))
      } catch (e) {
        continue
      }
      const existsDir = dir.map(filepath => path.basename(filepath))

      
      const matchingShadowFile = acceptableShadowFileNames.find(shadowFile =>
        existsDir.includes(shadowFile)
      )
      if (matchingShadowFile) {
        const shadowPath = path.join(
          path.dirname(possibleComponentPath),
          matchingShadowFile
        )

        if (content) {
          return `${shadowPath}?__contentFilePath=${content}`
        }

        return shadowPath
      }
    }
    return null
  }

  getThemeAndComponent(filepath) {
    
    const allMatchingThemes = this.themes.filter(({ themeDir }) =>
      filepath.startsWith(path.join(themeDir, `src`))
    )

    
    
    const matchingThemes = _.uniqBy(allMatchingThemes, `themeName`)

    
    
    
    if (matchingThemes.length > 1) {
      throw new Error(
        `Gatsby can't differentiate between themes ${matchingThemes
          .map(theme => theme.themeName)
          .join(` and `)} for path ${filepath}`
      )
    }

    if (matchingThemes.length === 0) {
      return [null, null]
    }

    const theme = matchingThemes[0]

    
    const [, component] = filepath.split(path.join(theme.themeDir, `src`))

    return [theme, component]
  }

  
  getBaseShadowDirsForThemes(theme) {
    return Array.from(this.themes)
      .reverse()
      .map(({ themeName, themeDir }) => {
        if (themeName === theme) {
          return path.join(themeDir, `src`)
        } else {
          return path.join(themeDir, `src`, theme)
        }
      })
  }

  requestPathIsIssuerShadowPath({ theme, component, issuerPath, userSiteDir }) {
    if (!theme || !component) {
      return false
    }

    
    const shadowFiles = this.getBaseShadowDirsForThemes(theme.themeName)
      .concat(path.join(userSiteDir, `src`, theme.themeName))
      .map(dir => path.join(dir, component))
      .flatMap(comp => this.getAcceptableShadowFileNames(comp))

    
    return shadowFiles.includes(issuerPath)
  }

  getAcceptableShadowFileNames(componentName, originalRequestComponent) {
    const matchingEntry = this.additionalShadowExtensions.find(entry =>
      componentName.endsWith(entry.key)
    )

    let additionalNames = []
    if (matchingEntry) {
      const baseName = componentName.slice(0, -matchingEntry.key.length)
      additionalNames = matchingEntry.value.map(ext => `${baseName}${ext}`)
    }

    let legacyAdditionalNames = []
    if (originalRequestComponent) {
      legacyAdditionalNames = this.extensions.map(
        ext => `${originalRequestComponent}${ext}`
      )
    }

    return _.uniq([componentName, ...additionalNames, ...legacyAdditionalNames])
  }
}
