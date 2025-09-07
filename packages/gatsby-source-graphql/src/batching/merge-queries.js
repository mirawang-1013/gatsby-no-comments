const { visit, visitInParallel, Kind } = require(`gatsby/graphql`)
const _ = require(`lodash`)

const Prefix = {
  create: index => `gatsby${index}_`,
  parseKey: prefixedKey => {
    const match = /^gatsby([\d]+)_(.*)$/.exec(prefixedKey)
    if (!match || match.length !== 3 || isNaN(Number(match[1])) || !match[2]) {
      throw new Error(`Unexpected data key: ${prefixedKey}`)
    }
    return { index: Number(match[1]), originalKey: match[2] }
  },
}


export function merge(queries) {
  const mergedVariables = {}
  const mergedVariableDefinitions = []
  const mergedSelections = []
  const mergedFragmentMap = new Map()

  queries.forEach((query, index) => {
    const prefixedQuery = prefixQueryParts(Prefix.create(index), query)

    prefixedQuery.query.definitions.forEach(def => {
      if (isQueryDefinition(def)) {
        mergedSelections.push(...def.selectionSet.selections)
        mergedVariableDefinitions.push(...(def.variableDefinitions ?? []))
      }
      if (isFragmentDefinition(def)) {
        
        
        
        
        mergedFragmentMap.set(def.name.value, def)
      }
    })
    Object.assign(mergedVariables, prefixedQuery.variables)
  })

  const mergedQueryDefinition = {
    kind: Kind.OPERATION_DEFINITION,
    operation: `query`,
    variableDefinitions: mergedVariableDefinitions,
    selectionSet: {
      kind: Kind.SELECTION_SET,
      selections: mergedSelections,
    },
  }

  return {
    query: {
      kind: Kind.DOCUMENT,
      definitions: [mergedQueryDefinition, ...mergedFragmentMap.values()],
    },
    variables: mergedVariables,
  }
}


export function resolveResult(mergedQueryResult) {
  const data = mergedQueryResult.data

  return Object.keys(data).reduce((acc, prefixedKey) => {
    const { index, originalKey } = Prefix.parseKey(prefixedKey)
    if (!acc[index]) acc[index] = { data: {} }
    acc[index].data[originalKey] = data[prefixedKey]
    return acc
  }, [])
}

const Visitors = {
  detectFragmentsWithVariables: fragmentsWithVariables => {
    let currentFragmentName
    return {
      [Kind.FRAGMENT_DEFINITION]: {
        enter: def => {
          currentFragmentName = def.name.value
        },
        leave: () => {
          currentFragmentName = null
        },
      },
      [Kind.VARIABLE]: () => {
        if (currentFragmentName) {
          fragmentsWithVariables.add(currentFragmentName)
        }
      },
    }
  },
  prefixVariables: prefix => {
    return {
      [Kind.VARIABLE]: variable => prefixNodeName(variable, prefix),
    }
  },
  prefixFragmentNames: (prefix, fragmentNames) => {
    return {
      [Kind.FRAGMENT_DEFINITION]: def =>
        fragmentNames.has(def.name.value) ? prefixNodeName(def, prefix) : def,
      [Kind.FRAGMENT_SPREAD]: def =>
        fragmentNames.has(def.name.value) ? prefixNodeName(def, prefix) : def,
    }
  },
}

function prefixQueryParts(prefix, query) {
  let document = aliasTopLevelFields(prefix, query.query)
  const variableNames = Object.keys(query.variables)

  if (variableNames.length === 0) {
    return { ...query, query: document }
  }

  const fragmentsWithVariables = new Set()

  document = visit(
    document,
    visitInParallel([
      
      Visitors.detectFragmentsWithVariables(fragmentsWithVariables),
      Visitors.prefixVariables(prefix),
    ])
  )

  if (fragmentsWithVariables.size > 0) {
    
    
    
    document = visit(
      document,
      Visitors.prefixFragmentNames(prefix, fragmentsWithVariables),
      {
        [Kind.DOCUMENT]: [`definitions`],
        [Kind.OPERATION_DEFINITION]: [`selectionSet`],
        [Kind.FRAGMENT_DEFINITION]: [`selectionSet`],
        [Kind.INLINE_FRAGMENT]: [`selectionSet`],
        [Kind.FIELD]: [`selectionSet`],
        [Kind.SELECTION_SET]: [`selections`],
      }
    )
  }

  const prefixedVariables = variableNames.reduce((acc, name) => {
    acc[prefix + name] = query.variables[name]
    return acc
  }, {})

  return {
    query: document,
    variables: prefixedVariables,
  }
}


function aliasTopLevelFields(prefix, doc) {
  const transformer = {
    [Kind.OPERATION_DEFINITION]: def => {
      const { selections } = def.selectionSet
      return {
        ...def,
        selectionSet: {
          ...def.selectionSet,
          selections: aliasFieldsInSelection(prefix, selections, doc),
        },
      }
    },
  }
  return visit(doc, transformer, { [Kind.DOCUMENT]: [`definitions`] })
}


function aliasFieldsInSelection(prefix, selections, document) {
  return _.flatMap(selections, selection => {
    switch (selection.kind) {
      case Kind.INLINE_FRAGMENT:
        return [aliasFieldsInInlineFragment(prefix, selection, document)]
      case Kind.FRAGMENT_SPREAD: {
        const inlineFragment = inlineFragmentSpread(selection, document)
        return [
          addSkipDirective(selection),
          aliasFieldsInInlineFragment(prefix, inlineFragment, document),
        ]
      }
      case Kind.FIELD:
      default:
        return [aliasField(selection, prefix)]
    }
  })
}

function addSkipDirective(node) {
  const skipDirective = {
    kind: Kind.DIRECTIVE,
    name: { kind: Kind.NAME, value: `skip` },
    arguments: [
      {
        kind: Kind.ARGUMENT,
        name: { kind: Kind.NAME, value: `if` },
        value: { kind: Kind.BOOLEAN, value: true },
      },
    ],
  }
  return {
    ...node,
    directives: [skipDirective],
  }
}


function aliasFieldsInInlineFragment(prefix, fragment, document) {
  const { selections } = fragment.selectionSet
  return {
    ...fragment,
    selectionSet: {
      ...fragment.selectionSet,
      selections: aliasFieldsInSelection(prefix, selections, document),
    },
  }
}


function inlineFragmentSpread(spread, document) {
  const fragment = document.definitions.find(
    def =>
      def.kind === Kind.FRAGMENT_DEFINITION &&
      def.name.value === spread.name.value
  )
  if (!fragment) {
    throw new Error(`Fragment ${spread.name.value} does not exist`)
  }
  const { typeCondition, selectionSet } = fragment
  return {
    kind: Kind.INLINE_FRAGMENT,
    typeCondition,
    selectionSet,
    directives: spread.directives,
  }
}

function prefixNodeName(namedNode, prefix) {
  return {
    ...namedNode,
    name: {
      ...namedNode.name,
      value: prefix + namedNode.name.value,
    },
  }
}


function aliasField(field, aliasPrefix) {
  const aliasNode = field.alias ? field.alias : field.name
  return {
    ...field,
    alias: {
      ...aliasNode,
      value: aliasPrefix + aliasNode.value,
    },
  }
}

function isQueryDefinition(def) {
  return def.kind === Kind.OPERATION_DEFINITION && def.operation === `query`
}

function isFragmentDefinition(def) {
  return def.kind === Kind.FRAGMENT_DEFINITION
}
