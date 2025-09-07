export const createLogsMatcher = output => {
  return {
    
    logOutput() {
      console.log(output)
    },

    should: {
      contain: match => {
        
        

        expect(output).toMatch(
          new RegExp(
            match
              .replace(/\s+/g, `\\s+`)
              .replace(/\(/g, `\\(`)
              .replace(/\)/g, `\\)`)
          )
        )
      },
    },
  }
}
