


exports.complex = {
  

  
  object: {
    ready: new Promise(),
    nested: {
      foo: `bar`,
      callback: message => {
        return message.split(`,`)
      }
    }
  }
}
