
export const makeNpmSafe = (str: string): string =>
  str
    
    .replace(/([a-z])([A-Z])/g, `$1-$2`)
    .toLowerCase()
    
    .replace(/[^a-z0-9_.]+/g, `-`)
    
    .replace(/^[_\-.]+|[_\-.]+$/g, ``)
