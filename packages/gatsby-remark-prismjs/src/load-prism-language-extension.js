const Prism = require(`prismjs`)
const loadPrismLanguage = require(`./load-prism-language`)
const replaceStringWithRegex = require(`./replace-string-with-regexp`)

module.exports = languageExtensions => {
  
  languageExtensions = [].concat(languageExtensions)

  languageExtensions.forEach(l => {
    loadLanguageExtension(l)
  })
}

const loadLanguageExtension = languageExtension => {
  if (!isObjectAndNotArray(languageExtension)) {
    throw new Error(
      `A languageExtension needs to be defined as an object. Given config is not valid: ${JSON.stringify(
        languageExtension
      )}`
    )
  }

  if (!containsMandatoryProperties(languageExtension)) {
    throw new Error(
      `A languageExtension needs to contain 'language' and 'extend' or both and a 'definition'. Given config is not valid: ${JSON.stringify(
        languageExtension
      )}`
    )
  }

  
  if (!languageExtension.language) {
    languageExtension.language = languageExtension.extend
  }

  
  if (languageExtension.definition) {
    languageExtension.definition = replaceStringWithRegex(
      languageExtension.definition
    )
  }

  
  if (!languageExtension.extend) {
    Prism.languages[languageExtension.language] = languageExtension.definition
  } else {
    
    loadPrismLanguage(languageExtension.extend)

    Prism.languages[languageExtension.language] = Prism.languages.extend(
      languageExtension.extend,
      languageExtension.definition
    )
  }

  if (languageExtension.hasOwnProperty(`insertBefore`)) {
    
    languageExtension.insertBefore = replaceStringWithRegex(
      languageExtension.insertBefore
    )

    Object.entries(languageExtension.insertBefore).forEach(([key, value]) => {
      Prism.languages.insertBefore(languageExtension.language, key, value)
    })
  }
}

const isObjectAndNotArray = extension =>
  
  !Array.isArray(extension) && typeof extension === `object`

const containsMandatoryProperties = languageExtension => {
  
  if (!(languageExtension.language || languageExtension.extend)) {
    return false
  }

  
  if (!(languageExtension.definition || languageExtension.insertBefore)) {
    return false
  }

  
  if (
    languageExtension.insertBefore &&
    !(languageExtension.definition || languageExtension.extend)
  ) {
    return false
  }

  return true
}
