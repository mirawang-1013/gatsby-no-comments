import { Rule } from "eslint"
import {
  Node,
  Identifier,
  ImportDeclaration,
  TaggedTemplateExpression,
  VariableDeclaration,
  CallExpression,
  Literal,
  TemplateLiteral,
  VariableDeclarator,
  ObjectPattern,
  AssignmentProperty,
  ExportNamedDeclaration,
} from "estree"
import { store } from "../../redux"
import { isPageTemplate } from "../eslint-rules-helpers"

const DEFAULT_GRAPHQL_TAG_NAME = `graphql`

function isApiExport(node: ExportNamedDeclaration, name: string): boolean {
  
  
  
  if (
    node.declaration?.type === `FunctionDeclaration` &&
    node.declaration.id?.name === name
  ) {
    return true
  }

  
  
  if (node.declaration?.type === `VariableDeclaration`) {
    for (const declaration of node.declaration.declarations) {
      if (
        declaration.type === `VariableDeclarator` &&
        declaration.id.type === `Identifier` &&
        declaration.id.name === name
      ) {
        return true
      }
    }
  }

  if (name === `Head`) {
    
    

    
    if (
      node.declaration?.type === `ClassDeclaration` &&
      node.declaration?.id?.type === `Identifier` &&
      node.declaration?.id?.name === name
    ) {
      return true
    }

    
    if (
      node.source &&
      node.specifiers.some(specifier => specifier.exported.name === name)
    ) {
      return true
    }
  }

  return false
}

function hasOneValidNamedDeclaration(
  node: Node,
  varName: string | undefined
): boolean {
  
  
  
  if (node.type === `ExportNamedDeclaration` && node.declaration === null) {
    
    
    
    const nonQueryExports = node.specifiers.some(e =>
      varName
        ? e.exported.name !== varName && e.exported.name !== `default`
        : e.exported.name !== `default`
    )
    return !nonQueryExports
  }

  return false
}

function isTemplateQuery(
  node: Node,
  graphqlTagName: string,
  namespaceSpecifierName: string
): boolean {
  

  
  
  
  
  
  

  
  

  return (
    node.type === `ExportNamedDeclaration` &&
    node.declaration?.type === `VariableDeclaration` &&
    node.declaration?.declarations.every(el => {
      if (
        el?.init?.type === `TaggedTemplateExpression` &&
        el.init.tag.type === `Identifier`
      ) {
        return el.init.tag.name === graphqlTagName
      } else if (
        el?.init?.type === `TaggedTemplateExpression` &&
        el.init.tag.type === `MemberExpression`
      ) {
        return (
          (el.init.tag.object as Identifier).name === namespaceSpecifierName &&
          (el.init.tag.property as Identifier).name === DEFAULT_GRAPHQL_TAG_NAME
        )
      }
      return false
    })
  )
}

const limitedExports: Rule.RuleModule = {
  meta: {
    type: `problem`,
    messages: {
      limitedExportsPageTemplates: `In page templates only a default export of a valid React component and the named exports of a page query, getServerData, Head or config are allowed.
        All other named exports will cause Fast Refresh to not preserve local component state and do a full refresh.

        Please move your other named exports to another file. Also make sure that you only export page queries that use the "graphql" tag from "gatsby".
`,
    },
  },
  create: context => {
    if (!isPageTemplate(store, context)) {
      return {}
    }

    let queryVariableName: string | undefined = ``
    let graphqlTagName = ``
    let namespaceSpecifierName = ``

    return {
      
      VariableDeclaration: (node): void => {
        
        const requiredFromGatsby = (
          node as VariableDeclaration
        ).declarations.find(el => {
          
          if (
            (el.init as CallExpression)?.arguments?.[0]?.type ===
            `TemplateLiteral`
          ) {
            return (
              ((el.init as CallExpression).arguments[0] as TemplateLiteral)
                ?.quasis[0].value.raw === `gatsby`
            )
          }

          return (
            ((el.init as CallExpression)?.arguments?.[0] as Literal)?.value ===
            `gatsby`
          )
        })

        if (requiredFromGatsby) {
          
          const graphqlTagSpecifier = (
            (requiredFromGatsby as VariableDeclarator).id as ObjectPattern
          )?.properties.find(
            el =>
              ((el as AssignmentProperty).key as Identifier).name ===
              DEFAULT_GRAPHQL_TAG_NAME
          )

          if (graphqlTagSpecifier) {
            graphqlTagName = (
              (graphqlTagSpecifier as AssignmentProperty).value as Identifier
            ).name
          }
        }

        return undefined
      },
      
      ImportDeclaration: (node): void => {
        
        if ((node as ImportDeclaration).source.value === `gatsby`) {
          const graphqlTagSpecifier = (
            node as ImportDeclaration
          ).specifiers.find(el => {
            
            
            if (el.type === `ImportSpecifier`) {
              
              return el.imported.name === DEFAULT_GRAPHQL_TAG_NAME
            }
            
            if (el.type === `ImportNamespaceSpecifier`) {
              namespaceSpecifierName = el.local.name
              return false
            }
            return false
          })
          if (graphqlTagSpecifier) {
            
            
            graphqlTagName = graphqlTagSpecifier.local.name
          }
        }
        return undefined
      },
      TaggedTemplateExpression: (node): void => {
        if (
          (node as TaggedTemplateExpression).type ===
            `TaggedTemplateExpression` &&
          ((node as TaggedTemplateExpression).tag as Identifier)?.name ===
            graphqlTagName
        ) {
          if (queryVariableName) {
            return undefined
          }
          
          queryVariableName = node.parent?.id?.name
        }

        return undefined
      },
      ExportNamedDeclaration: (node): void => {
        if (hasOneValidNamedDeclaration(node, queryVariableName)) {
          return undefined
        }

        if (isTemplateQuery(node, graphqlTagName, namespaceSpecifierName)) {
          return undefined
        }

        if (isApiExport(node, `getServerData`)) {
          return undefined
        }

        if (isApiExport(node, `config`)) {
          return undefined
        }

        if (isApiExport(node, `Head`)) {
          return undefined
        }

        context.report({
          node,
          messageId: `limitedExportsPageTemplates`,
        })

        return undefined
      },
    }
  },
}

module.exports = limitedExports
