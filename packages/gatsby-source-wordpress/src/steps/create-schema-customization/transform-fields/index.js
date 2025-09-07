import { getFieldTransformers } from "./field-transformers"
import { getGatsbyNodeTypeNames } from "../../source-nodes/fetch-nodes/fetch-nodes"
import { getStore } from "~/store"
import { getPluginOptions } from "~/utils/get-gatsby-api"

import {
  fieldOfTypeWasFetched,
  typeIsASupportedScalar,
  getTypeSettingsByType,
  findNamedTypeName,
} from "../helpers"

import { buildDefaultResolver } from "./default-resolver"



const handleCustomScalars = field => {
  const fieldTypeIsACustomScalar =
    field.type.kind === `SCALAR` && !typeIsASupportedScalar(field.type)

  if (fieldTypeIsACustomScalar) {
    
    
    return {
      ...field,
      type: {
        ...field.type,
        name: `JSON`,
      },
    }
  }

  const fieldTypeOfTypeIsACustomScalar =
    field.type.ofType?.kind === `SCALAR` && !typeIsASupportedScalar(field.type)

  if (fieldTypeOfTypeIsACustomScalar) {
    
    
    return {
      ...field,
      type: {
        ...field.type,
        ofType: {
          ...field.type.ofType,
          name: `JSON`,
        },
      },
    }
  }

  return field
}



export const getAliasedFieldName = ({ fieldAliases, field }) =>
  fieldAliases && fieldAliases[field.name]
    ? fieldAliases[field.name]
    : field.name

export const returnAliasedFieldName = ({ fieldAliases, field }) =>
  fieldAliases && fieldAliases[field.name]
    ? `${fieldAliases[field.name]}: ${field.name}`
    : field.name

const fieldIsExcluded = ({
  field,
  fieldName,
  thisTypeSettings,
  fieldBlacklist,
  parentTypeSettings,
  parentInterfacesImplementingTypeSettings,
}) =>
  
  
  (!fieldOfTypeWasFetched(field.type) && fieldName !== `id`) ||
  
  (parentTypeSettings.excludeFieldNames &&
    parentTypeSettings.excludeFieldNames.includes(fieldName)) ||
  
  (parentInterfacesImplementingTypeSettings &&
    parentInterfacesImplementingTypeSettings.find(
      typeSetting =>
        typeSetting.excludeFieldNames &&
        typeSetting.excludeFieldNames.find(
          excludedFieldName => fieldName === excludedFieldName
        )
    )) ||
  
  thisTypeSettings.exclude ||
  
  fieldBlacklist.includes(fieldName) ||
  
  (field.args && field.args.find(arg => arg.type.kind === `NON_NULL`)) ||
  
  !findNamedTypeName(field.type)


export const transformFields = ({
  fields,
  parentType,
  parentInterfacesImplementingTypes,
  peek = false,
}) => {
  if (!fields || !fields.length) {
    return null
  }

  const gatsbyNodeTypes = getGatsbyNodeTypeNames()

  const { fieldAliases, fieldBlacklist } = getStore().getState().remoteSchema

  const parentTypeSettings = getTypeSettingsByType(parentType)

  const parentInterfacesImplementingTypeSettings =
    parentInterfacesImplementingTypes
      ? parentInterfacesImplementingTypes.map(type =>
          getTypeSettingsByType(type)
        )
      : null

  const transformedFields = fields.reduce((fieldsObject, field) => {
    
    if (field.name === ``) {
      return fieldsObject
    }

    const thisTypeSettings = getTypeSettingsByType(field.type)

    const fieldName = getAliasedFieldName({ fieldAliases, field })

    if (
      fieldIsExcluded({
        field,
        fieldName,
        thisTypeSettings,
        fieldBlacklist,
        parentTypeSettings,
        parentInterfacesImplementingTypeSettings,
      })
    ) {
      return fieldsObject
    }

    const { typeMap } = getStore().getState().remoteSchema

    const type = typeMap.get(findNamedTypeName(field.type))

    const includedChildFields = type?.fields?.filter(field => {
      const childFieldTypeSettings = getTypeSettingsByType(field.type)
      const fieldName = getAliasedFieldName({ fieldAliases, field })
      return !fieldIsExcluded({
        field,
        fieldName,
        thisTypeSettings: childFieldTypeSettings,
        fieldBlacklist,
        parentTypeSettings: thisTypeSettings,
        parentInterfacesImplementingTypeSettings,
      })
    })

    
    
    
    
    
    if (Array.isArray(includedChildFields) && !includedChildFields.length) {
      return fieldsObject
    }

    field = handleCustomScalars(field)

    const { transform, description } =
      peek === false
        ? getFieldTransformers().find(({ test }) => test(field)) || {}
        : {}

    if (transform && typeof transform === `function` && peek === false) {
      const transformerApi = {
        field,
        fieldsObject,
        fieldName,
        gatsbyNodeTypes,
        description,
        pluginOptions: getPluginOptions(),
      }

      let transformedField = transform(transformerApi)

      
      if (typeof transformedField === `string`) {
        
        
        
        
        
        transformedField = {
          type: transformedField,
          resolve: buildDefaultResolver(transformerApi),
          description: field.description,
        }
      } else {
        transformedField.description = field.description
      }

      fieldsObject[fieldName] = transformedField
    } else if (peek) {
      fieldsObject[fieldName] = true
    }

    return fieldsObject
  }, {})

  if (!Object.keys(transformedFields).length) {
    return null
  }

  return transformedFields
}
