import { getStore } from "~/store"
import {
  getTypeSettingsByType,
  findNamedTypeName,
  findTypeKind,
} from "~/steps/create-schema-customization/helpers"
import {
  fieldIsExcludedOnParentType,
  fieldIsExcludedOnAll,
} from "~/steps/ingest-remote-schema/is-excluded"
import { returnAliasedFieldName } from "~/steps/create-schema-customization/transform-fields"
import { typeIsExcluded } from "../is-excluded"

export const transformInlineFragments = ({
  possibleTypes,
  gatsbyNodesInfo,
  typeMap,
  maxDepth,
  parentType,
  mainType,
  parentField,
  fragments,
  circularQueryLimit,
  buildGatsbyNodeFields = false,
  depth = 0,
  buildingFragment = false,
  ancestorTypeNames: parentAncestorTypeNames = [],
}) => {
  const state = getStore().getState()

  if (!typeMap) {
    typeMap = state.remoteSchema.typeMap
  }

  const { pluginOptions } = state.gatsbyApi

  if (!maxDepth) {
    maxDepth = pluginOptions.schema.queryDepth
  }

  if (!circularQueryLimit) {
    circularQueryLimit = pluginOptions.circularQueryLimit
  }

  if (!gatsbyNodesInfo) {
    gatsbyNodesInfo = state.remoteSchema.gatsbyNodesInfo
  }

  const ancestorTypeNames = [...parentAncestorTypeNames]

  const transformedInlineFragments = possibleTypes
    .map(possibleType => {
      possibleType = { ...possibleType }

      const type = typeMap.get(possibleType.name)

      if (!type) {
        return false
      }

      const typeSettings = getTypeSettingsByType(type)

      if (typeSettings.exclude) {
        return false
      }

      if (
        typeIsExcluded({
          pluginOptions,
          typeName: findNamedTypeName(type),
        })
      ) {
        return false
      }

      possibleType.type = { ...type }

      
      getStore().dispatch.remoteSchema.addFetchedType(type)

      const isAGatsbyNode = gatsbyNodesInfo.typeNames.includes(
        possibleType.name
      )

      if (isAGatsbyNode && !buildGatsbyNodeFields) {
        
        possibleType.fields = [`id`]
        return possibleType
      }

      const typeInfo = typeMap.get(possibleType.name)

      let filteredFields = [...typeInfo.fields]

      if (parentType?.kind === `INTERFACE`) {
        
        filteredFields = filteredFields.filter(
          filteredField =>
            !parentType.fields.find(
              parentField => parentField.name === filteredField.name
            )
        )
      }

      if (typeInfo) {
        const fields = recursivelyTransformFields({
          fields: filteredFields,
          parentType: type,
          depth,
          ancestorTypeNames,
          fragments,
          buildingFragment,
          circularQueryLimit,
          mainType,
          parentField,
        })

        if (!fields || !fields.length) {
          return false
        }

        possibleType.fields = [...fields]
        return possibleType
      }

      return false
    })
    .filter(Boolean)

  return possibleTypes && depth <= maxDepth ? transformedInlineFragments : null
}


const countIncarnations = ({ typeName, ancestorTypeNames }) =>
  ancestorTypeNames.length
    ? ancestorTypeNames.filter(
        ancestorTypeName => ancestorTypeName === typeName
      )?.length
    : 0

export function transformField({
  field,
  gatsbyNodesInfo,
  typeMap,
  maxDepth,
  depth,
  fieldBlacklist,
  fieldAliases,
  ancestorTypeNames: parentAncestorTypeNames,
  circularQueryLimit,
  fragments,
  buildingFragment,
  mainType,
} = {}) {
  const ancestorTypeNames = [...parentAncestorTypeNames]

  
  
  if (depth > maxDepth) {
    return false
  }

  depth++

  
  if (!field || !field.type) {
    return false
  }

  const typeSettings = getTypeSettingsByType(field.type)

  if (typeSettings.exclude) {
    return false
  }

  
  
  const typeName = findNamedTypeName(field.type)
  const typeKind = findTypeKind(field.type)

  const typeIncarnationCount = countIncarnations({
    typeName,
    ancestorTypeNames,
  })

  if (typeIncarnationCount > 0) {
    
    
    createFragment({
      fields: typeMap.get(typeName).fields,
      type: field.type,
      fragments,
      field,
      ancestorTypeNames: parentAncestorTypeNames,
      depth,
      fieldBlacklist,
      fieldAliases,
      typeMap,
      gatsbyNodesInfo,
      circularQueryLimit,
      queryDepth: maxDepth,
      buildingFragment,
      mainType,
    })
  }

  if (typeIncarnationCount >= circularQueryLimit) {
    return false
  }

  
  
  const fieldName = returnAliasedFieldName({ fieldAliases, field })

  if (
    fieldBlacklist.includes(field.name) ||
    fieldBlacklist.includes(fieldName)
  ) {
    return false
  }

  
  
  if (
    field.args &&
    field.args.length &&
    field.args.find(arg => arg?.type?.kind === `NON_NULL`)
  ) {
    return false
  }

  const fieldType = typeMap.get(findNamedTypeName(field.type)) || {}
  const ofType = typeMap.get(findNamedTypeName(fieldType.ofType)) || {}

  if (
    fieldType.kind === `SCALAR` ||
    fieldType.kind === `ENUM` ||
    (fieldType.kind === `NON_NULL` && ofType.kind === `SCALAR`) ||
    (fieldType.kind === `LIST` && fieldType.ofType.kind === `SCALAR`) ||
    
    
    
    (field.type.kind === `LIST` && field.type?.ofType?.kind === `ENUM`)
  ) {
    return {
      fieldName,
      fieldType,
    }
  }

  const isListOfGatsbyNodes =
    ofType && gatsbyNodesInfo.typeNames.includes(typeName)

  const isListOfMediaItems = ofType && typeName === `MediaItem`

  const hasIdField = fieldType?.fields?.find(({ name }) => name === `id`)
  if (
    fieldType.kind === `LIST` &&
    isListOfGatsbyNodes &&
    !isListOfMediaItems &&
    hasIdField
  ) {
    return {
      fieldName: fieldName,
      fields: [`__typename`, `id`],
      fieldType,
    }
  } else if (fieldType.kind === `LIST` && isListOfMediaItems && hasIdField) {
    return {
      fieldName: fieldName,
      fields: [`__typename`, `id`],
      fieldType,
    }
  } else if (fieldType.kind === `LIST`) {
    const listOfType = typeMap.get(findNamedTypeName(fieldType))

    const transformedFields = recursivelyTransformFields({
      fields: listOfType.fields,
      parentType: listOfType || fieldType,
      depth,
      ancestorTypeNames,
      fragments,
      circularQueryLimit,
      buildingFragment,
      mainType,
    })

    const transformedInlineFragments = transformInlineFragments({
      possibleTypes: listOfType.possibleTypes,
      parentType: listOfType || fieldType,
      parentField: field,
      mainType,
      gatsbyNodesInfo,
      typeMap,
      depth,
      maxDepth,
      ancestorTypeNames,
      fragments,
      circularQueryLimit,
      buildingFragment,
    })

    if (!transformedFields?.length && !transformedInlineFragments?.length) {
      return false
    }

    
    return {
      fieldName: fieldName,
      fields: transformedFields,
      inlineFragments: transformedInlineFragments,
      fieldType,
    }
  }

  const isAGatsbyNode =
    
    gatsbyNodesInfo.typeNames.includes(typeName) ||
    
    typeMap
      .get(typeName)
      ?.possibleTypes?.every(possibleType =>
        gatsbyNodesInfo.typeNames.includes(possibleType.name)
      )

  if (isAGatsbyNode && hasIdField) {
    return {
      fieldName: fieldName,
      fields: [`__typename`, `id`],
      fieldType,
    }
  }

  const typeInfo = typeMap.get(findNamedTypeName(fieldType))

  const { fields } = typeInfo || {}

  let transformedInlineFragments

  if (typeInfo.possibleTypes) {
    transformedInlineFragments = transformInlineFragments({
      possibleTypes: typeInfo.possibleTypes,
      parentType: typeInfo,
      parentField: field,
      mainType,
      gatsbyNodesInfo,
      typeMap,
      depth,
      maxDepth,
      ancestorTypeNames,
      fragments,
      circularQueryLimit,
      buildingFragment,
    })
  }

  if (fields || transformedInlineFragments) {
    const transformedFields = recursivelyTransformFields({
      parentType: typeInfo,
      parentFieldName: field.name,
      mainType,
      fields,
      depth,
      ancestorTypeNames,
      parentField: field,
      fragments,
      circularQueryLimit,
      buildingFragment,
    })

    if (!transformedFields?.length && !transformedInlineFragments?.length) {
      return false
    }

    return {
      fieldName: fieldName,
      fields: transformedFields,
      inlineFragments: transformedInlineFragments,
      fieldType,
    }
  }

  if (fieldType.kind === `UNION`) {
    const typeInfo = typeMap.get(fieldType.name)

    const transformedFields = recursivelyTransformFields({
      fields: typeInfo.fields,
      parentType: fieldType,
      mainType,
      depth,
      ancestorTypeNames,
      fragments,
      circularQueryLimit,
      buildingFragment,
    })

    const inlineFragments = transformInlineFragments({
      possibleTypes: typeInfo.possibleTypes,
      gatsbyNodesInfo,
      typeMap,
      mainType,
      depth,
      maxDepth,
      ancestorTypeNames,
      parentField: field,
      fragments,
      circularQueryLimit,
      buildingFragment,
    })

    return {
      fieldName: fieldName,
      fields: transformedFields,
      inlineFragments,
      fieldType,
    }
  }

  return false
}

const createFragment = ({
  fields,
  field,
  type,
  fragments,
  fieldBlacklist,
  fieldAliases,
  typeMap,
  gatsbyNodesInfo,
  queryDepth,
  ancestorTypeNames,
  mainType,
  buildingFragment = false,
}) => {
  const typeName = findNamedTypeName(type)

  if (buildingFragment) {
    
    return null
  }

  const previouslyCreatedFragment = fragments?.[typeName]

  if (previouslyCreatedFragment && buildingFragment === typeName) {
    return previouslyCreatedFragment
  }

  const fragmentFields = fields.reduce((fragmentFields, field) => {
    const fieldTypeName = findNamedTypeName(field.type)
    const fieldType = typeMap.get(fieldTypeName)

    if (
      
      
      fieldType.name !== typeName &&
      fieldType?.fields?.find(
        innerFieldField => findNamedTypeName(innerFieldField.type) === typeName
      )
    ) {
      return fragmentFields
    }

    const transformedField = transformField({
      field,
      gatsbyNodesInfo,
      typeMap,
      maxDepth: queryDepth,
      depth: 0,
      fieldBlacklist,
      fieldAliases,
      ancestorTypeNames,
      mainType,
      circularQueryLimit: 1,
      fragments,
      buildingFragment: typeName,
    })

    if (findNamedTypeName(field.type) !== typeName && !!transformedField) {
      fragmentFields.push(transformedField)
    }

    return fragmentFields
  }, [])

  const queryType = typeMap.get(typeName)

  const transformedInlineFragments = queryType?.possibleTypes?.length
    ? transformInlineFragments({
        possibleTypes: queryType.possibleTypes,
        parentType: queryType,
        parentField: field,
        mainType,
        gatsbyNodesInfo,
        typeMap,
        depth: 0,
        maxDepth: queryDepth,
        circularQueryLimit: 1,
        ancestorTypeNames,
        fragments,
        buildingFragment: typeName,
      })
    : null

  if (fragments) {
    fragments[typeName] = {
      name: `${typeName}Fragment`,
      type: typeName,
      fields: fragmentFields,
      inlineFragments: transformedInlineFragments,
    }
  }

  return fragmentFields
}

const transformFields = ({
  fields,
  parentType,
  mainType,
  fragments,
  parentField,
  ancestorTypeNames,
  depth,
  fieldBlacklist,
  fieldAliases,
  typeMap,
  gatsbyNodesInfo,
  queryDepth,
  circularQueryLimit,
  pluginOptions,
  buildingFragment,
}) =>
  fields
    ?.filter(
      field =>
        !fieldIsExcludedOnParentType({
          field,
          parentType,
        }) &&
        !fieldIsExcludedOnAll({
          pluginOptions,
          field,
        }) &&
        !typeIsExcluded({
          pluginOptions,
          typeName: findNamedTypeName(field.type),
        })
    )
    .map(field => {
      const transformedField = transformField({
        maxDepth: queryDepth,
        gatsbyNodesInfo,
        fieldBlacklist,
        fieldAliases,
        typeMap,
        field,
        depth,
        ancestorTypeNames,
        circularQueryLimit,
        fragments,
        buildingFragment,
        mainType,
        parentField,
      })

      if (transformedField) {
        
        getStore().dispatch.remoteSchema.addFetchedType(field.type)
      }

      const typeName = findNamedTypeName(field.type)
      const fragment = fragments?.[typeName]

      
      
      
      if (fragment && transformedField && buildingFragment !== typeName) {
        
        
        if (transformedField?.fields?.length) {
          transformedField.fields = transformedField.fields.filter(
            field =>
              !fragment.fields.find(
                fragmentField => fragmentField.fieldName === field.fieldName
              )
          )
        }

        
        
        
        if (!transformedField.fields) {
          transformedField.fields = []
        }

        transformedField.fields.push({
          internalType: `Fragment`,
          fragment,
        })

        if (transformedField?.inlineFragments?.length) {
          transformedField.inlineFragments =
            transformedField.inlineFragments.filter(
              fieldInlineFragment =>
                
                !fragment.inlineFragments.find(
                  fragmentInlineFragment =>
                    fragmentInlineFragment.name === fieldInlineFragment.name
                )
            )
        }
      }

      if (field.fields && !transformedField) {
        return null
      }

      const fieldTypeKind = findTypeKind(field.type)
      const fieldOfTypeKind = findTypeKind(field.type.ofType)
      const typeKindsRequiringSelectionSets = [`OBJECT`, `UNION`, `INTERFACE`]
      const fieldNeedsSelectionSet =
        typeKindsRequiringSelectionSets.includes(fieldTypeKind) ||
        typeKindsRequiringSelectionSets.includes(fieldOfTypeKind)

      if (
        
        fieldNeedsSelectionSet &&
        
        !transformedField.fields &&
        
        !transformedField.inlineFragments
      ) {
        
        
        
        return null
      }

      return transformedField
    })
    .filter(Boolean)

const recursivelyTransformFields = ({
  fields,
  parentType,
  mainType,
  fragments,
  parentField,
  ancestorTypeNames: parentAncestorTypeNames,
  depth = 0,
  buildingFragment = false,
}) => {
  if (!fields || !fields.length) {
    return null
  }

  if (!parentAncestorTypeNames) {
    parentAncestorTypeNames = []
  }

  const ancestorTypeNames = [...parentAncestorTypeNames]

  const {
    gatsbyApi: { pluginOptions },
    remoteSchema: { fieldBlacklist, fieldAliases, typeMap, gatsbyNodesInfo },
  } = getStore().getState()

  const {
    schema: { queryDepth, circularQueryLimit },
  } = pluginOptions

  if (depth > queryDepth && ancestorTypeNames.length) {
    return null
  }

  const typeName = findNamedTypeName(parentType)

  const grandParentTypeName = ancestorTypeNames.length
    ? ancestorTypeNames[ancestorTypeNames.length - 1]
    : null

  if (grandParentTypeName && typeName !== grandParentTypeName) {
    
    
    
    
    
    
    fields = fields.filter(field => {
      const fieldTypeName = findNamedTypeName(field.type)
      return fieldTypeName !== grandParentTypeName
    })
  }

  const typeIncarnationCount = countIncarnations({
    typeName,
    ancestorTypeNames,
  })

  if (typeIncarnationCount >= circularQueryLimit) {
    return null
  }

  parentAncestorTypeNames.push(typeName)

  const recursivelyTransformedFields = transformFields({
    fields,
    parentType,
    mainType,
    fragments,
    parentField,
    ancestorTypeNames: parentAncestorTypeNames,
    depth,
    fieldBlacklist,
    fieldAliases,
    typeMap,
    gatsbyNodesInfo,
    queryDepth,
    circularQueryLimit,
    pluginOptions,
    buildingFragment,
  })

  if (!recursivelyTransformedFields.length) {
    return null
  }

  return recursivelyTransformedFields
}

export default recursivelyTransformFields
