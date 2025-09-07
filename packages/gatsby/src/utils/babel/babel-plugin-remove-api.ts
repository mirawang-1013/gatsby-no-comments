import { declare } from "@babel/helper-plugin-utils"
import * as t from "@babel/types"
import type { PluginObj, ConfigAPI, NodePath } from "@babel/core"
import { removeExportProperties } from "./babel-module-exports-helpers"


export default declare(function removeApiCalls(
  api: ConfigAPI,
  options: { apis?: Array<string> }
): PluginObj {
  api.assertVersion(7)

  const apisToRemove = options?.apis ?? []

  if (!apisToRemove.length) {
    console.warn(
      `No list of APIs was given to remove, check your plugin options.`
    )
  }

  return {
    name: `remove-api`,
    visitor: {
      Program: {
        exit(path, state): void {
          if (!state.apiRemoved) {
            return
          }

          
          let removed = false

          
          do {
            removed = false
            
            path.scope.crawl()

            Object.keys(path.scope.bindings).forEach(refName => {
              const ref = path.scope.bindings[refName]

              if (ref.referenced) {
                
                
                if (ref.path.type === `FunctionDeclaration`) {
                  const isSelfReferenced = ref.referencePaths.every(
                    refPath => !!refPath.findParent(p => p === ref.path)
                  )

                  if (isSelfReferenced) {
                    ref.path.remove()
                    removed = true
                  }
                }
              } else {
                
                if (
                  t.isVariableDeclarator(ref.path) &&
                  t.isObjectPattern(
                    (ref.path.parent as t.VariableDeclaration).declarations[0]
                      .id
                  )
                ) {
                  const objectPattern = (
                    ref.path.parent as t.VariableDeclaration
                  ).declarations[0].id as t.ObjectPattern
                  objectPattern.properties = objectPattern.properties.filter(
                    prop =>
                      t.isObjectProperty(prop)
                        ? (prop.value as t.Identifier).name !== refName
                        : ((prop as t.RestElement).argument as t.Identifier)
                            .name !== refName
                  )

                  
                  if (!objectPattern.properties.length) {
                    ref.path.remove()
                  }
                } else {
                  ref.path.remove()
                }

                
                if (
                  ref.kind === `module` &&
                  !(ref.path.parent as t.ImportDeclaration).specifiers.length &&
                  ref.path.parentPath
                ) {
                  ref.path.parentPath.remove()
                }

                removed = true
              }
            })
          } while (removed)
        },
      },

      

      ExportDefaultDeclaration(path, state): void {
        if (apisToRemove.includes(`default`)) {
          state.apiRemoved = true
          path.remove()
        }
      },
      ExportNamedDeclaration(path, state): void {
        const declaration = path.node.declaration

        if (t.isExportNamedDeclaration(path.node)) {
          const specifiersToKeep: Array<
            | t.ExportDefaultSpecifier
            | t.ExportNamespaceSpecifier
            | t.ExportSpecifier
          > = []

          
          path.node.specifiers.forEach(specifier => {
            if (
              t.isExportSpecifier(specifier) &&
              t.isIdentifier(specifier.exported) &&
              apisToRemove.includes(specifier.exported.name)
            ) {
              const binding = path.scope.bindings[specifier.local.name]
              
              if (binding) {
                binding.path.remove()
              }
            } else {
              specifiersToKeep.push(specifier)
            }
          })

          path.node.specifiers = specifiersToKeep
        }

        
        let apiToCheck
        if (t.isFunctionDeclaration(declaration) && declaration.id) {
          apiToCheck = declaration.id.name
        }

        
        if (
          t.isVariableDeclaration(declaration) &&
          t.isIdentifier(declaration.declarations[0].id)
        ) {
          apiToCheck = declaration.declarations[0].id.name
        }

        if (apiToCheck && apisToRemove.includes(apiToCheck)) {
          state.apiRemoved = true
          path.remove()
        }

        
        if (t.isVariableDeclaration(declaration)) {
          for (let i = 0; i < declaration?.declarations.length; i++) {
            if (declaration?.declarations[i].id.type === `ObjectPattern`) {
              const objectPath = path.get(
                `declaration.declarations.${i}.id`
              ) as NodePath<t.ObjectPattern>
              removeExportProperties(path, objectPath, apisToRemove)
            }
          }
        }
        
        else if (path.node?.source) {
          if (path.node.specifiers.length === 0) {
            path.remove()
          }
        }
      },

      
      ExpressionStatement(path, state): void {
        if (
          !t.isAssignmentExpression(path.node.expression) ||
          !t.isMemberExpression(path.node.expression.left) ||
          (path.node.expression.left.object as t.Identifier).name !== `exports`
        ) {
          return
        }

        const apiToCheck = (path.node.expression.left.property as t.Identifier)
          .name
        if (apiToCheck && apisToRemove.includes(apiToCheck)) {
          state.apiRemoved = true
          path.remove()
        }
      },
    },
  }
})
