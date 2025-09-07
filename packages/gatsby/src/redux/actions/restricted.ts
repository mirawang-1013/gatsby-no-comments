import camelCase from "lodash/camelCase"
import isEqual from "lodash/isEqual"

import { GraphQLSchema, GraphQLOutputType } from "graphql"
import { ActionCreator } from "redux"
import { ThunkAction } from "redux-thunk"
import report from "gatsby-cli/lib/reporter"
import { parseTypeDef } from "../../schema/types/type-defs"
import {
  GraphQLFieldExtensionDefinition,
  reservedExtensionNames,
} from "../../schema/extensions"
import { GatsbyGraphQLType } from "../../schema/types/type-builders"
import {
  IGatsbyPlugin,
  ActionsUnion,
  IAddThirdPartySchema,
  ICreateTypes,
  IGatsbyState,
  ICreateFieldExtension,
  IPrintTypeDefinitions,
  ICreateResolverContext,
  IGatsbyPluginContext,
  ICreateSliceAction,
  IAddImageCdnAllowedUrl,
} from "../types"
import { generateComponentChunkName } from "../../utils/js-chunk-names"
import { store } from "../index"
import normalizePath from "normalize-path"
import { validateComponent } from "../../utils/validate-component"

type RestrictionActionNames =
  | "createFieldExtension"
  | "createTypes"
  | "createResolverContext"
  | "addThirdPartySchema"
  | "printTypeDefinitions"
  | "createSlice"
  | "addRemoteFileAllowedUrl"

type SomeActionCreator =
  | ActionCreator<ActionsUnion>
  | ActionCreator<ThunkAction<any, IGatsbyState, any, ActionsUnion>>

export interface ICreateSliceInput {
  id: string
  component: string
  context: Record<string, unknown>
}

export const actions = {
  
  addThirdPartySchema: (
    { schema }: { schema: GraphQLSchema },
    plugin: IGatsbyPlugin,
    traceId?: string
  ): IAddThirdPartySchema => {
    return {
      type: `ADD_THIRD_PARTY_SCHEMA`,
      plugin,
      traceId,
      payload: schema,
    }
  },

  
  createTypes: (
    types:
      | string
      | GraphQLOutputType
      | GatsbyGraphQLType<any, any>
      | Array<string | GraphQLOutputType | GatsbyGraphQLType<any, any>>,
    plugin: IGatsbyPlugin,
    traceId?: string
  ): ICreateTypes => {
    return {
      type: `CREATE_TYPES`,
      plugin,
      traceId,
      payload: Array.isArray(types)
        ? types.map(parseTypeDef)
        : parseTypeDef(types),
    }
  },

  
  createFieldExtension:
    (
      extension: GraphQLFieldExtensionDefinition,
      plugin: IGatsbyPlugin,
      traceId?: string
    ): ThunkAction<
      void,
      IGatsbyState,
      Record<string, unknown>,
      ICreateFieldExtension
    > =>
    (dispatch, getState): void => {
      const { name } = extension || {}
      const { fieldExtensions } = getState().schemaCustomization

      if (!name) {
        report.error(
          `The provided field extension must have a \`name\` property.`
        )
      } else if (reservedExtensionNames.includes(name)) {
        report.error(
          `The field extension name \`${name}\` is reserved for internal use.`
        )
      } else if (fieldExtensions[name]) {
        report.error(
          `A field extension with the name \`${name}\` has already been registered.`
        )
      } else {
        dispatch({
          type: `CREATE_FIELD_EXTENSION`,
          plugin,
          traceId,
          payload: { name, extension },
        })
      }
    },

  
  printTypeDefinitions: (
    {
      path = `schema.gql`,
      include,
      exclude,
      withFieldTypes = true,
    }: {
      path?: string
      include?: { types?: Array<string>; plugins?: Array<string> }
      exclude?: { types?: Array<string>; plugins?: Array<string> }
      withFieldTypes?: boolean
    },
    plugin: IGatsbyPlugin,
    traceId?: string
  ): IPrintTypeDefinitions => {
    return {
      type: `PRINT_SCHEMA_REQUESTED`,
      plugin,
      traceId,
      payload: {
        path,
        include,
        exclude,
        withFieldTypes,
      },
    }
  },

  
  createResolverContext:
    (
      context: IGatsbyPluginContext,
      plugin: IGatsbyPlugin,
      traceId?: string
    ): ThunkAction<
      void,
      IGatsbyState,
      Record<string, unknown>,
      ICreateResolverContext
    > =>
    (dispatch): void => {
      if (!context || typeof context !== `object`) {
        report.error(
          `Expected context value passed to \`createResolverContext\` to be an object. Received "${context}".`
        )
      } else {
        const { name } = plugin || {}
        const payload =
          !name || name === `default-site-plugin`
            ? context
            : { [camelCase(name.replace(/^gatsby-/, ``))]: context }
        dispatch({
          type: `CREATE_RESOLVER_CONTEXT`,
          plugin,
          traceId,
          payload,
        })
      }
    },

  
  createSlice: (
    payload: ICreateSliceInput,
    plugin: IGatsbyPlugin,
    traceId?: string
  ): ICreateSliceAction => {
    if (_CFLAGS_.GATSBY_MAJOR === `5` && process.env.GATSBY_SLICES) {
      let name = `The plugin "${plugin.name}"`
      if (plugin.name === `default-site-plugin`) {
        name = `Your site's "gatsby-node.js"`
      }

      if (!payload.id) {
        const message = `${name} must set the page path when creating a slice`
        report.panic({
          id: `11334`,
          context: {
            pluginName: name,
            sliceObject: payload,
            message,
          },
        })
      }

      const { slices } = store.getState()

      const { error, panicOnBuild } = validateComponent({
        input: payload,
        pluginName: name,
        errorIdMap: {
          noPath: `11333`,
          notAbsolute: `11335`,
          doesNotExist: `11336`,
          empty: `11337`,
          noDefaultExport: `11338`,
        },
      })

      if (error && process.env.NODE_ENV !== `test`) {
        if (panicOnBuild) {
          report.panicOnBuild(error)
        } else {
          report.panic(error)
        }
      }

      const componentPath = normalizePath(payload.component)

      const oldSlice = slices.get(payload.id)
      const contextModified =
        !!oldSlice && !isEqual(oldSlice.context, payload.context)
      const componentModified =
        !!oldSlice && !isEqual(oldSlice.componentPath, componentPath)

      return {
        type: `CREATE_SLICE`,
        plugin,
        payload: {
          componentChunkName: generateComponentChunkName(
            payload.component,
            `slice`
          ),
          componentPath,
          
          name: payload.id,
          context: payload.context || {},
          updatedAt: Date.now(),
        },
        traceId,
        componentModified,
        contextModified,
      }
    } else {
      throw new Error(`createSlice is only available in Gatsby v5`)
    }
  },
  
  addRemoteFileAllowedUrl: (
    url: string | Array<string>,
    plugin: IGatsbyPlugin,
    traceId?: string
  ): IAddImageCdnAllowedUrl => {
    const urls = Array.isArray(url) ? url : [url]
    return {
      type: `ADD_REMOTE_FILE_ALLOWED_URL`,
      payload: { urls },
      plugin,
      traceId,
    }
  },
}

const withDeprecationWarning =
  (
    actionName: RestrictionActionNames,
    action: SomeActionCreator,
    api: API,
    allowedIn: Array<API>
  ): SomeActionCreator =>
  (...args: Array<any>): ReturnType<ActionCreator<any>> => {
    report.warn(
      `Calling \`${actionName}\` in the \`${api}\` API is deprecated. ` +
        `Please use: ${allowedIn.map(a => `\`${a}\``).join(`, `)}.`
    )
    return action(...args)
  }

const withErrorMessage =
  (actionName: RestrictionActionNames, api: API, allowedIn: Array<API>) =>
  () =>
  // return a thunk that does not dispatch anything
  (): void => {
    report.error(
      `\`${actionName}\` is not available in the \`${api}\` API. ` +
        `Please use: ${allowedIn.map(a => `\`${a}\``).join(`, `)}.`
    )
  }

const nodeAPIs = Object.keys(require(`../../utils/api-node-docs`))

const ALLOWED_IN = `ALLOWED_IN`
const DEPRECATED_IN = `DEPRECATED_IN`

type API = string

type Restrictions = Record<
  RestrictionActionNames,
  Partial<{
    ALLOWED_IN: Array<API>
    DEPRECATED_IN: Array<API>
  }>
>

type AvailableActionsByAPI = Record<
  API,
  { [K in RestrictionActionNames]: SomeActionCreator }
>

const set = (
  availableActionsByAPI: Record<string, any>,
  api: API,
  actionName: RestrictionActionNames,
  action: SomeActionCreator
): void => {
  availableActionsByAPI[api] = availableActionsByAPI[api] || {}
  availableActionsByAPI[api][actionName] = action
}

const mapAvailableActionsToAPIs = (
  restrictions: Restrictions
): AvailableActionsByAPI => {
  const availableActionsByAPI: AvailableActionsByAPI = {}

  const actionNames = Object.keys(restrictions) as Array<
    keyof typeof restrictions
  >
  actionNames.forEach(actionName => {
    const action = actions[actionName]

    const allowedIn: Array<API> = restrictions[actionName][ALLOWED_IN] || []
    allowedIn.forEach(api =>
      set(availableActionsByAPI, api, actionName, action)
    )

    const deprecatedIn: Array<API> =
      restrictions[actionName][DEPRECATED_IN] || []
    deprecatedIn.forEach(api =>
      set(
        availableActionsByAPI,
        api,
        actionName,
        withDeprecationWarning(actionName, action, api, allowedIn)
      )
    )

    const forbiddenIn = nodeAPIs.filter(
      api => ![...allowedIn, ...deprecatedIn].includes(api)
    )
    forbiddenIn.forEach(api =>
      set(
        availableActionsByAPI,
        api,
        actionName,
        withErrorMessage(actionName, api, allowedIn)
      )
    )
  })

  return availableActionsByAPI
}

export const availableActionsByAPI = mapAvailableActionsToAPIs({
  createFieldExtension: {
    [ALLOWED_IN]: [`createSchemaCustomization`],
    [DEPRECATED_IN]: [`sourceNodes`],
  },
  createTypes: {
    [ALLOWED_IN]: [`createSchemaCustomization`],
    [DEPRECATED_IN]: [`onPreInit`, `onPreBootstrap`, `sourceNodes`],
  },
  createResolverContext: {
    [ALLOWED_IN]: [`createSchemaCustomization`],
  },
  addThirdPartySchema: {
    [ALLOWED_IN]: [`createSchemaCustomization`],
    [DEPRECATED_IN]: [`onPreInit`, `onPreBootstrap`, `sourceNodes`],
  },
  printTypeDefinitions: {
    [ALLOWED_IN]: [`createSchemaCustomization`],
  },
  createSlice: {
    [ALLOWED_IN]: [`createPages`],
  },
  addRemoteFileAllowedUrl: {
    [ALLOWED_IN]: [
      `onPreInit`,
      `onPreBootstrap`,
      `onPluginInit`,
      `createSchemaCustomization`,
    ],
  },
})
