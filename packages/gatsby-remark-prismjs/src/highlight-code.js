const Prism = require(`prismjs`)
const loadPrismLanguage = require(`./load-prism-language`)
const handleDirectives = require(`./directives`)
const escapeHTML = require(`./escape-html`)
const unsupportedLanguages = new Set()

require(`prismjs/components/prism-diff`)
require(`prismjs/plugins/diff-highlight/prism-diff-highlight`)

module.exports = (
  language,
  code,
  additionalEscapeCharacters = {},
  lineNumbersHighlight = [],
  noInlineHighlight = false,
  diffLanguage = null
) => {
  
  if (!Prism.languages[language]) {
    try {
      loadPrismLanguage(language)
    } catch (e) {
      
      let message = null
      switch (language) {
        case `none`:
          return code 
        case `text`:
          message = noInlineHighlight
            ? `code block language not specified in markdown.`
            : `code block or inline code language not specified in markdown.`
          break
        default:
          message = `unable to find prism language '${language}' for highlighting.`
      }

      const lang = language.toLowerCase()
      if (!unsupportedLanguages.has(lang)) {
        console.warn(message, `applying generic code block`)
        unsupportedLanguages.add(lang)
      }
      return escapeHTML(code, additionalEscapeCharacters)
    }
  }

  
  if (diffLanguage && !Prism.languages[diffLanguage]) {
    try {
      loadPrismLanguage(diffLanguage)
    } catch (e) {
      const message = `unable to find prism language '${diffLanguage}' for highlighting.`

      const lang = diffLanguage.toLowerCase()
      if (!unsupportedLanguages.has(lang)) {
        console.warn(message, `applying generic code block`)
        unsupportedLanguages.add(lang)
      }
      
      diffLanguage = null
    }
  }

  const grammar = Prism.languages[language]
  const highlighted = Prism.highlight(
    code,
    grammar,
    diffLanguage ? `${language}-${diffLanguage}` : language
  )
  const codeSplits = handleDirectives(highlighted, lineNumbersHighlight)

  let finalCode = ``
  const lastIdx = codeSplits.length - 1 
  

  codeSplits.forEach((split, idx) => {
    finalCode += split.highlight
      ? split.code
      : `${split.code}${idx == lastIdx ? `` : `\n`}`
  })
  return finalCode
}
