const React = require(`react`)
const ThemeProvider = require(`react-jss`).ThemeProvider


exports.onInitialClientRender = () => {
  const ssStyles = window.document.getElementById(`server-side-jss`)
  if (ssStyles) {
    ssStyles.parentNode.removeChild(ssStyles)
  }
}

exports.wrapRootElement = ({ element }, options) => {
  const theme = options.theme || {}
  return <ThemeProvider theme={theme}>{element}</ThemeProvider>
}
