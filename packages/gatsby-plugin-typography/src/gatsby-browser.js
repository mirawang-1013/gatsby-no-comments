

let ReactDOMServer = null
let React = null
let GoogleFont = null
let typography = null

if (process.env.BUILD_STAGE === `develop`) {
  ReactDOMServer = require(`react-dom/server`)
  React = require(`react`)
  GoogleFont = require(`react-typography`).GoogleFont
  
  const typographyConfig = require(`typography-plugin-cache-endpoint`)
  typography = typographyConfig.default || typographyConfig

  exports.onClientEntry = (a, pluginOptions) => {
    
    typography.injectStyles()

    
    const omit =
      typeof pluginOptions.omitGoogleFont !== `undefined`
        ? pluginOptions.omitGoogleFont
        : false

    
    if (typography.options.googleFonts.length > 0 && !omit) {
      if (typeof document !== `undefined`) {
        
        const googleFonts = ReactDOMServer.renderToStaticMarkup(
          <GoogleFont key={`GoogleFont`} typography={typography} />
        )
        
        const doc = new DOMParser().parseFromString(googleFonts, `text/html`)
        const linkElement = doc.head.firstChild
        
        linkElement.setAttribute(`data-gatsby-typography`, `true`)
        const head = document.getElementsByTagName(`head`)[0]
        const elem = document.querySelector(`[data-gatsby-typography]`)
        
        if (elem) {
          elem.remove()
        }
        head.appendChild(linkElement)
      }
    }
  }
}
