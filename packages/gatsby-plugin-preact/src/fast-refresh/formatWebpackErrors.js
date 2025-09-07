


const friendlySyntaxErrorLabel = `Syntax error:`


function isLikelyASyntaxError(message) {
  return message.indexOf(friendlySyntaxErrorLabel) !== -1
}


function formatMessage(message) {
  let lines = message.split(`\n`)

  
  
  lines = lines.filter(function (line) {
    return !/Module [A-z ]+\(from/.test(line)
  })

  
  if (lines.length > 2 && lines[1].trim() === ``) {
    lines.splice(1, 1)
  }

  
  lines = lines.filter(function (line, index, arr) {
    return (
      index === 0 || line.trim() !== `` || line.trim() !== arr[index - 1].trim()
    )
  })

  
  lines[0] = lines[0].replace(/^(.*) \d+:\d+-\d+$/, `$1`)

  
  if (lines[1] && lines[1].indexOf(`Module not found: `) === 0) {
    lines = [
      lines[0],
      lines[1]
        .replace(`Error: `, ``)
        .replace(`Module not found: Cannot find file:`, `Cannot find file:`),
    ]
  }

  message = lines.join(`\n`)

  
  message = message.replace(`SyntaxError:`, friendlySyntaxErrorLabel)

  
  
  
  message = message.replace(
    /^\s*at\s((?!webpack:).)*:\d+:\d+[\s)]*(\n|$)/gm,
    ``
  ) 
  message = message.replace(
    /^\s*at\s((?!webpack:).)*<anonymous>[\s)]*(\n|$)/gm,
    ``
  ) 
  message = message.replace(/^\s*at\s<anonymous>(\n|$)/gm, ``) 

  return message.trim()
}


function formatWebpackErrors(errors) {
  let formattedErrors = errors.map(function (errorObjOrMessage) {
    
    
    if (typeof errorObjOrMessage === `object`) {
      return formatMessage(
        [errorObjOrMessage.moduleName, errorObjOrMessage.message].join(`\n`)
      )
    }
    
    return formatMessage(errorObjOrMessage)
  })
  if (formattedErrors.some(isLikelyASyntaxError)) {
    
    formattedErrors = formattedErrors.filter(isLikelyASyntaxError)
  }
  return formattedErrors
}

module.exports = formatWebpackErrors
