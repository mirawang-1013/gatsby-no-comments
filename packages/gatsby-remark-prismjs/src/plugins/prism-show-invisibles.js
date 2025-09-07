const Prism = require(`prismjs`)

const env = {
  grammar: undefined,
}

function loadEnv(language) {
  env.grammar = Prism.languages[language]
  if (!env.grammar) return
}

module.exports = (language = `javascript`) => {
  loadEnv(language)

  
  
  
  
  
  
  
  
  
  
  if (
    (typeof self !== `undefined` && !self.Prism) ||
    (typeof global !== `undefined` && !global.Prism)
  ) {
    return
  }

  const invisibles = {
    tab: /\t/,
    crlf: /\r\n/,
    lf: /\n/,
    cr: /\r/,
    space: / /,
  }

  
  function handleToken(tokens, name) {
    const value = tokens[name]

    const type = Prism.util.type(value)
    switch (type) {
      case `RegExp`: {
        const inside = {}
        tokens[name] = {
          pattern: value,
          inside: inside,
        }
        addInvisibles(inside)
        break
      }
      case `Array`: {
        for (let i = 0, l = value.length; i < l; i++) {
          handleToken(value, i)
        }
        break
      }

      default: {
        
        const inside = value.inside || (value.inside = {}) 
        addInvisibles(inside)
        break
      }
    }
  }

  
  function addInvisibles(grammar) {
    if (!grammar || grammar[`tab`]) {
      return
    }

    
    for (const name in invisibles) {
      if (invisibles.hasOwnProperty(name)) {
        grammar[name] = invisibles[name]
      }
    }

    
    for (const name in grammar) {
      
      if (grammar.hasOwnProperty(name) && !invisibles[name]) {
        if (name === `rest`) {
          addInvisibles(grammar[`rest`])
        } else {
          handleToken(grammar, name)
        }
      }
    }
  }

  Prism.hooks.add(`before-highlight`, function (env) {
    addInvisibles(env.grammar)
  })
  

  addInvisibles(env.grammar)
}
