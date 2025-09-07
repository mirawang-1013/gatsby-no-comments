import { findNamedTypeName } from "~/steps/create-schema-customization/helpers"

import { buildGatsbyNodeObjectResolver } from "~/steps/create-schema-customization/transform-fields/transform-object"
import { buildTypeName } from "../helpers"

export const buildDefaultResolver = transformerApi => (source, _, context) => {
  const { fieldName, field, gatsbyNodeTypes, pluginOptions } = transformerApi
  const prefix = pluginOptions.schema.typePrefix

  let finalFieldValue

  const resolvedField = source[fieldName]

  if (typeof resolvedField !== `undefined`) {
    finalFieldValue = resolvedField
  }

  const autoAliasedFieldPropertyName = `${fieldName}__typename_${field?.type?.name}`

  const aliasedField = source[autoAliasedFieldPropertyName]

  if (
    typeof resolvedField === `undefined` &&
    typeof aliasedField !== `undefined`
  ) {
    finalFieldValue = aliasedField
  }

  
  
  
  
  
  
  
  
  
  const typeName = findNamedTypeName(field.type)
  const autoAliasedFieldName = `${fieldName}__typename_${typeName}`

  const aliasedField2 = source[autoAliasedFieldName]

  if (
    typeof resolvedField === `undefined` &&
    typeof aliasedField2 !== `undefined`
  ) {
    finalFieldValue = aliasedField2
  }

  if (finalFieldValue?.__typename) {
    
    
    finalFieldValue.__typename = buildTypeName(
      finalFieldValue.__typename,
      prefix
    )
  }

  const isANodeConnection =
    
    finalFieldValue?.id &&
    finalFieldValue?.__typename &&
    Object.keys(finalFieldValue).length === 2 &&
    
    gatsbyNodeTypes.includes(finalFieldValue.__typename)

  if (isANodeConnection) {
    const gatsbyNodeResolver = buildGatsbyNodeObjectResolver(transformerApi)
    return gatsbyNodeResolver(source, _, context)
  }

  return finalFieldValue
}
