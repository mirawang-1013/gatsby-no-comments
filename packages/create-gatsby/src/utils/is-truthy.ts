



export function isTruthy(value: any): boolean {
  
  if (typeof value === `boolean`) return value

  
  if (value === undefined || value === null) return false

  
  if (value.toLowerCase() === `true`) return true
  if (value.toLowerCase() === `false`) return false

  
  const number = parseInt(value, 10)
  if (isNaN(number)) return false
  if (number > 0) return true

  
  return false
}
