import flattenDeep from "lodash/flattenDeep"
import { dump } from "dumper.js"







const recursivelySearchForIds = ([key, value]) => {
  if (!key || !value) {
    return null
  }

  if (key === `id`) {
    return value
  } else if (typeof value === `string` || typeof value === `number`) {
    return null
  }

  if (Array.isArray(value)) {
    dump(key)
    
    
    value.map(innerValue => {
      if (innerValue === null) {
        return null
      }

      if (key === `id` && typeof innerValue === `string`) {
        return innerValue
      }

      if (typeof innerValue === `object`) {
        return Object.values(innerValue).map(recursivelySearchForIds)
      }

      return null
    })
  } else if (typeof value === `object`) {
    dump(key)
    return Object.entries(value).map(recursivelySearchForIds)
  }

  return null
}

export const findConnectedNodeIds = node => {
  const childNodeIds = [
    ...new Set(
      flattenDeep(Object.entries(node).map(recursivelySearchForIds)).filter(
        id => id !== node.id && !!id
      )
    ),
  ]

  if (!childNodeIds.length) {
    return null
  }

  return childNodeIds
}
