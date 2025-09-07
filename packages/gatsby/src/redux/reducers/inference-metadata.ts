

import { omit } from "lodash"
import {
  addNode,
  addNodes,
  deleteNode,
  ignore,
  disable,
} from "../../schema/infer/inference-metadata"
import { NodeInterfaceFields } from "../../schema/types/node-interface"
import { typesWithoutInference } from "../../schema/types/type-defs"

import { IGatsbyState, ActionsUnion } from "../types"

const ignoredFields: Set<string> = new Set(NodeInterfaceFields)

const initialTypeMetadata = (): { ignoredFields: Set<string> } => {
  return { ignoredFields }
}

const incrementalReducer = (
  state: IGatsbyState["inferenceMetadata"]["typeMap"] = {},
  action: ActionsUnion
): IGatsbyState["inferenceMetadata"]["typeMap"] => {
  switch (action.type) {
    case `CREATE_TYPES`: {
      const typeDefs = Array.isArray(action.payload)
        ? action.payload
        : [action.payload]
      const ignoredTypes = typeDefs.reduce(typesWithoutInference, [])
      ignoredTypes.forEach(type => {
        state[type] = ignore(state[type] || initialTypeMetadata())
      })
      return state
    }

    case `BUILD_TYPE_METADATA`: {
      
      const { nodes, typeName, clearExistingMetadata } = action.payload
      if (!state[typeName]?.ignored) {
        const initialMetadata =
          clearExistingMetadata || !state[typeName]
            ? initialTypeMetadata()
            : state[typeName]

        state[typeName] = addNodes(initialMetadata, nodes)
      }
      return state
    }

    case `DISABLE_TYPE_INFERENCE`: {
      
      const types = action.payload
      types.forEach(type => {
        state[type] = disable(state[type] || initialTypeMetadata())
      })
      return state
    }

    case `CREATE_NODE`: {
      const { payload: node, oldNode } = action
      const { type } = node.internal
      if (oldNode) {
        state[type] = deleteNode(state[type] || initialTypeMetadata(), oldNode)
      }
      state[type] = addNode(state[type] || initialTypeMetadata(), node)
      return state
    }

    case `DELETE_NODE`: {
      const node = action.payload
      if (!node) return state
      const { type } = node.internal
      state[type] = deleteNode(state[type] || initialTypeMetadata(), node)
      return state
    }

    case `ADD_FIELD_TO_NODE`: {
      const { payload: node, addedField } = action
      const { type } = node.internal

      
      
      
      const previousFields = omit(node.fields, [addedField])
      state[type] = deleteNode(state[type], { ...node, fields: previousFields })
      state[type] = addNode(state[type], { ...node, fields: node.fields })

      
      
      
      
      return state
    }

    case `ADD_CHILD_NODE_TO_PARENT_NODE`: {
      
      const { type } = action.payload.internal
      state[type].dirty = true
      return state
    }

    case `SET_SCHEMA`: {
      Object.keys(state).forEach(type => {
        state[type].dirty = false
      })
      return state
    }

    default:
      return state
  }
}

enum StepsEnum {
  initialBuild = `initialBuild`,
  incrementalBuild = `incrementalBuild`,
}

const initialState = (): IGatsbyState["inferenceMetadata"] => {
  return {
    step: StepsEnum.initialBuild, 
    typeMap: {},
  }
}

export const inferenceMetadataReducer = (
  state: IGatsbyState["inferenceMetadata"] = initialState(),
  action: ActionsUnion
): IGatsbyState["inferenceMetadata"] => {
  switch (action.type) {
    case `CREATE_NODE`:
    case `DELETE_NODE`:
    case `ADD_CHILD_NODE_TO_PARENT_NODE`:
    case `ADD_FIELD_TO_NODE`: {
      
      
      
      
      
      if (state.step === StepsEnum.initialBuild) {
        return state
      }
      state.typeMap = incrementalReducer(state.typeMap, action)
      return state
    }

    case `START_INCREMENTAL_INFERENCE`: {
      return {
        ...state,
        step: StepsEnum.incrementalBuild,
      }
    }

    case `DELETE_CACHE`: {
      return initialState()
    }

    default: {
      state.typeMap = incrementalReducer(state.typeMap, action)
      return state
    }
  }
}
