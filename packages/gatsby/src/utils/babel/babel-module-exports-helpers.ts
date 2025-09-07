import { ExportNamedDeclaration, ObjectPattern } from "@babel/types"
import { NodePath } from "@babel/core"


export function hasSibling(path: NodePath): boolean {
  return (
    [...path.getAllPrevSiblings(), ...path.getAllNextSiblings()].length !== 0
  )
}


export function removeExportProperties(
  exportPath: NodePath<ExportNamedDeclaration>,
  objectPath: NodePath<ObjectPattern>,
  propertiesToRemove: Array<string>
): void {
  for (let i = 0; i < objectPath.node.properties.length; i++) {
    const property = objectPath.node.properties[i]

    if (
      property.type !== `ObjectProperty` ||
      property.value.type !== `Identifier` ||
      !propertiesToRemove.includes(property.value.name)
    ) {
      continue
    }

    const propertyPath = objectPath.get(`properties.${i}`) as NodePath

    if (hasSibling(propertyPath) && !propertyPath.removed) {
      propertyPath.remove()
      continue
    }

    if (hasSibling(objectPath.parentPath) && !objectPath.parentPath.removed) {
      objectPath.parentPath.remove()
      break
    }

    if (!exportPath.removed) {
      exportPath.remove()
    }
  }
}
