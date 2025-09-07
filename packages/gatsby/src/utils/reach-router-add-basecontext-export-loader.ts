export default function (source: string): string {
  
  return source.replace(/export\s+{([^}]+)}/m, (match, exportList) => {
    

    if (/[,\s]BaseContext[,\s]/.test(exportList)) {
      
      
      
      
      
      
      return match
    } else {
      return `export { ${exportList}, BaseContext }`
    }
  })
}
