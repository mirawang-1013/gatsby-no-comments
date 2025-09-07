const ESC = `\u001b`

export const clearLine = (count = 1): Promise<void> =>
  new Promise(resolve => {
    
    process.stderr.moveCursor(0, -count, () => {
      
      
      process.stderr.write(`${ESC}[2K`)
      resolve()
    })
  })
