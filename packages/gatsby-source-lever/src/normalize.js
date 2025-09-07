const deepMapKeys = require(`deep-map-keys`)

const conflictFieldPrefix = `lever_`

const restrictedNodeFields = [`id`, `children`, `parent`, `fields`, `internal`]


async function createGraphQLNode(
  ent,
  type,
  createNode,
  store,
  cache,
  createContentDigest
) {
  const id = !ent.id ? (!ent.ID ? 0 : ent.ID) : ent.id
  let node = {
    id: `${type}_${id.toString()}`,
    children: [],
    parent: null,
    internal: {
      type: type,
    },
  }
  node = recursiveAddFields(ent, node)
  node.internal.content = JSON.stringify(node)
  node.internal.contentDigest = createContentDigest(node)
  createNode(node)
}
exports.createGraphQLNode = createGraphQLNode


function recursiveAddFields(ent, newEnt) {
  for (const k of Object.keys(ent)) {
    if (!newEnt.hasOwnProperty(k)) {
      const key = getValidKey(k)
      newEnt[key] = ent[k]
      
      if (typeof ent[key] === `object`) {
        if (!Array.isArray(ent[key]) && ent[key] != null) {
          newEnt[key] = recursiveAddFields(ent[key], {})
        } else if (Array.isArray(ent[key])) {
          if (ent[key].length > 0 && typeof ent[key][0] === `object`) {
            ent[k].map((el, i) => {
              newEnt[key][i] = recursiveAddFields(el, {})
            })
          }
        }
      }
    }
  }
  return newEnt
}
exports.recursiveAddFields = recursiveAddFields


function getValidKey({ key, verbose = false }) {
  let nkey = String(key)
  const NAME_RX = /^[_a-zA-Z][_a-zA-Z0-9]*$/
  let changed = false
  
  if (!NAME_RX.test(nkey)) {
    changed = true
    nkey = nkey.replace(/-|__|:|\.|\s/g, `_`)
  }
  
  if (!NAME_RX.test(nkey.slice(0, 1))) {
    changed = true
    nkey = `${conflictFieldPrefix}${nkey}`
  }
  if (restrictedNodeFields.includes(nkey)) {
    changed = true
    nkey = `${conflictFieldPrefix}${nkey}`.replace(/-|__|:|\.|\s/g, `_`)
  }
  if (changed && verbose)
    console.log(
      `Object with key "${key}" breaks GraphQL naming convention. Renamed to "${nkey}"`
    )

  return nkey
}

exports.getValidKey = getValidKey



exports.normalizeEntities = entities =>
  entities.reduce((acc, e) => acc.concat(e), [])


exports.standardizeKeys = entities =>
  entities.map(e =>
    deepMapKeys(e, key =>
      key === `ID` ? getValidKey({ key: `id` }) : getValidKey({ key })
    )
  )


exports.standardizeDates = entities =>
  entities.map(e => {
    if (e.createdAt) {
      e.createdAt = new Date(e.createdAt).toJSON()
    }
    return e
  })

exports.createGatsbyIds = (createNodeId, entities) =>
  entities.map(e => {
    e.id = createNodeId(e.lever_id.toString())
    return e
  })

exports.createNodesFromEntities = ({
  entities,
  createNode,
  createContentDigest,
}) => {
  entities.forEach(e => {
    const { ...entity } = e
    const node = {
      ...entity,
      parent: null,
      children: [],
      internal: {
        type: `lever`,
        contentDigest: createContentDigest(entity),
      },
    }
    createNode(node)
  })
}
