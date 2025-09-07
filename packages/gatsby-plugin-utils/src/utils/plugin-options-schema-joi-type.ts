





type Types =
  | "any"
  | "alternatives"
  | "array"
  | "boolean"
  | "binary"
  | "date"
  | "function"
  | "link"
  | "number"
  | "object"
  | "string"
  | "symbol"

type BasicType = boolean | number | string | any[] | object | null

type LanguageMessages = Record<string, string>

type PresenceMode = "optional" | "required" | "forbidden"

interface ErrorFormattingOptions {
  
  escapeHtml?: boolean
  
  label?: "path" | "key" | false
  
  language?: keyof LanguageMessages
  
  render?: boolean
  
  stack?: boolean
  
  wrap?: {
    
    label?: string | false

    
    array?: string | false
  }
}

interface BaseValidationOptions {
  
  abortEarly?: boolean
  
  allowUnknown?: boolean
  
  cache?: boolean
  
  context?: Context
  
  convert?: boolean
  
  dateFormat?: "date" | "iso" | "string" | "time" | "utc"
  
  debug?: boolean
  
  errors?: ErrorFormattingOptions
  
  externals?: boolean
  
  noDefaults?: boolean
  
  nonEnumerables?: boolean
  
  presence?: PresenceMode
  
  skipFunctions?: boolean
  
  stripUnknown?: boolean | { arrays?: boolean; objects?: boolean }
}

interface ValidationOptions extends BaseValidationOptions {
  
  messages?: LanguageMessages
}

interface AsyncValidationOptions extends ValidationOptions {
  
  warnings?: boolean
}

interface LanguageMessageTemplate {
  source: string
  rendered: string
}

interface ErrorValidationOptions extends BaseValidationOptions {
  messages?: Record<string, LanguageMessageTemplate>
}

interface RenameOptions {
  
  alias?: boolean
  
  multiple?: boolean
  
  override?: boolean
  
  ignoreUndefined?: boolean
}

interface TopLevelDomainOptions {
  
  allow?: Set<string> | string[] | boolean
  
  deny?: Set<string> | string[]
}

interface HierarchySeparatorOptions {
  
  separator?: string | false
}

interface EmailOptions {
  
  allowUnicode?: boolean
  
  ignoreLength?: boolean
  
  multiple?: boolean
  
  separator?: string | string[]
  
  tlds?: TopLevelDomainOptions | false
  
  minDomainSegments?: number
}

interface DomainOptions {
  
  allowUnicode?: boolean

  
  tlds?: TopLevelDomainOptions | false
  
  minDomainSegments?: number
}

interface HexOptions {
  
  byteAligned?: boolean
}

interface IpOptions {
  
  version?: string | string[]
  
  cidr?: PresenceMode
}

type GuidVersions = "uuidv1" | "uuidv2" | "uuidv3" | "uuidv4" | "uuidv5"

interface GuidOptions {
  version: GuidVersions[] | GuidVersions
}

interface UriOptions {
  
  scheme?: string | RegExp | Array<string | RegExp>
  
  allowRelative?: boolean
  
  relativeOnly?: boolean
  
  allowQuerySquareBrackets?: boolean
  
  domain?: DomainOptions
}

interface DataUriOptions {
  
  paddingRequired?: boolean
}

interface Base64Options extends Pick<DataUriOptions, "paddingRequired"> {
  
  urlSafe?: boolean
}

interface SwitchCases {
  
  is: SchemaLike
  
  then: SchemaLike
}

interface SwitchDefault {
  
  otherwise: SchemaLike
}

interface WhenOptions {
  
  is?: SchemaLike

  
  not?: SchemaLike

  
  then?: SchemaLike

  
  otherwise?: SchemaLike

  
  switch?: Array<SwitchCases | SwitchDefault>

  
  break?: boolean
}

interface WhenSchemaOptions {
  
  then?: SchemaLike
  
  otherwise?: SchemaLike
}

interface Cache {
  
  set(key: any, value: any): void

  
  get(key: any): any
}
interface CacheProvisionOptions {
  
  max: number
}

interface CacheConfiguration {
  
  provision(options?: CacheProvisionOptions): void
}

interface CompileOptions {
  
  legacy: boolean
}

interface IsSchemaOptions {
  
  legacy: boolean
}

interface ReferenceOptions extends HierarchySeparatorOptions {
  
  adjust?: (value: any) => any

  
  map?: Array<[any, any]>

  
  prefix?: {
    
    global?: string

    
    local?: string

    
    root?: string
  }

  
  ancestor?: number

  
  in?: boolean

  
  iterables?: boolean
}

interface StringRegexOptions {
  
  name?: string

  
  invert?: boolean
}

interface RuleOptions {
  
  keep?: boolean

  
  message?: string | LanguageMessages

  
  warn?: boolean
}

interface ErrorReport extends Error {
  code: string
  flags: Record<string, ExtensionFlag>
  path: string[]
  prefs: ErrorValidationOptions
  messages: LanguageMessages
  state: State
  value: any
}

interface ValidationError extends Error {
  name: "ValidationError"

  isJoi: boolean

  
  details: ValidationErrorItem[]

  
  annotate(stripColors?: boolean): string

  _object: any
}

interface ValidationErrorItem {
  message: string
  path: Array<string | number>
  type: string
  context?: Context
}

type ValidationErrorFunction = (
  errors: ErrorReport[]
) => string | ValidationErrorItem | Error

interface ValidationResult {
  error?: ValidationError
  errors?: ValidationError
  warning?: ValidationError
  value: any
}

interface CreateErrorOptions {
  flags?: boolean
  messages?: LanguageMessages
}

interface ModifyOptions {
  each?: boolean
  once?: boolean
  ref?: boolean
  schema?: boolean
}

interface MutateRegisterOptions {
  family?: any
  key?: any
}

interface SetFlagOptions {
  clone: boolean
}

interface CustomHelpers<V = any> {
  schema: ExtensionBoundSchema
  state: State
  prefs: ValidationOptions
  original: V
  warn: (code: string, local?: Context) => void
  error: (code: string, local?: Context) => ErrorReport
  message: (messages: LanguageMessages, local?: Context) => ErrorReport
}

type CustomValidator<V = any> = (value: V, helpers: CustomHelpers) => V

type ExternalValidationFunction = (value: any) => any

type SchemaLikeWithoutArray =
  | string
  | number
  | boolean
  | null
  | Schema
  | SchemaMap
type SchemaLike = SchemaLikeWithoutArray | object

type SchemaMap<TSchema = any> = {
  [key in keyof TSchema]?: SchemaLike | SchemaLike[]
}

export type Schema =
  | AnySchema
  | ArraySchema
  | AlternativesSchema
  | BinarySchema
  | BooleanSchema
  | DateSchema
  | FunctionSchema
  | NumberSchema
  | ObjectSchema
  | StringSchema
  | LinkSchema
  | SymbolSchema

type SchemaFunction = (schema: Schema) => Schema

interface AddRuleOptions {
  name: string
  args?: {
    [key: string]: any
  }
}

interface GetRuleOptions {
  args?: Record<string, any>
  method?: string
  name: string
  operator?: string
}

interface SchemaInternals {
  
  $_super: Schema

  
  $_terms: Record<string, any>

  
  $_addRule(rule: string | AddRuleOptions): Schema

  
  $_compile(schema: SchemaLike, options?: CompileOptions): Schema

  
  $_createError(
    code: string,
    value: any,
    context: Context,
    state: State,
    prefs: ValidationOptions,
    options?: CreateErrorOptions
  ): Err

  
  $_getFlag(name: string): any

  
  $_getRule(name: string): GetRuleOptions | undefined

  $_mapLabels(path: string | string[]): string

  
  $_match(value: any, state: State, prefs: ValidationOptions): boolean

  $_modify(options?: ModifyOptions): Schema

  
  $_mutateRebuild(): this

  $_mutateRegister(schema: Schema, options?: MutateRegisterOptions): void

  
  $_property(name: string): any

  
  $_reach(path: string[]): Schema

  
  $_rootReferences(): any

  
  $_setFlag(flag: string, value: any, options?: SetFlagOptions): void

  
  $_validate(
    value: any,
    state: State,
    prefs: ValidationOptions
  ): ValidationResult
}

interface AnySchema extends SchemaInternals {
  
  _flags: Record<string, any>

  
  $: this

  
  ruleset: this

  type?: Types | string

  
  allow(...values: any[]): this

  
  alter(targets: Record<string, SchemaFunction>): this

  
  bind(): this

  
  cache(cache?: Cache): this

  
  cast(to: "map" | "number" | "set" | "string"): this

  
  concat(schema: this): this

  
  custom(fn: CustomValidator, description?: string): this

  
  default(
    value?:
      | BasicType
      | Reference
      | ((parent: any, helpers: CustomHelpers) => BasicType | Reference)
  ): this

  
  describe(): Description

  
  description(desc: string): this

  
  disallow(...values: any[]): this

  
  dotenv(name: string): this

  
  empty(schema?: SchemaLike): this

  
  equal(...values: any[]): this

  
  error(err: Error | ValidationErrorFunction): this

  
  example(value: any, options?: { override: boolean }): this

  
  exist(): this

  
  external(method: ExternalValidationFunction, description?: string): this

  
  extract(path: string | string[]): Schema

  
  failover(value: any): this

  
  forbidden(): this

  
  fork(key: string | string[] | string[][], adjuster: SchemaFunction): this

  
  id(name?: string): this

  
  invalid(...values: any[]): this

  
  keep(): this

  
  label(name: string): this

  
  message(message: string): this

  
  messages(messages: LanguageMessages): this

  
  meta(meta: object): this

  
  not(...values: any[]): this

  
  note(...notes: string[]): this

  
  only(): this

  
  optional(): this

  
  options(options: ValidationOptions): this

  
  prefs(options: ValidationOptions): this

  
  preferences(options: ValidationOptions): this

  
  presence(mode: PresenceMode): this

  
  raw(enabled?: boolean): this

  
  required(): this

  
  rule(options: RuleOptions): this

  
  shared(ref: Schema): this

  
  strict(isStrict?: boolean): this

  
  strip(enabled?: boolean): this

  
  tag(...tags: string[]): this

  
  tailor(targets: string | string[]): Schema

  
  unit(name: string): this

  
  valid(...values: any[]): this

  
  validate(value: any, options?: ValidationOptions): ValidationResult

  
  validateAsync(value: any, options?: AsyncValidationOptions): Promise<any>

  
  warn(): this

  
  warning(code: string, context?: Context): this

  
  when(ref: string | Reference, options: WhenOptions): this

  
  when(ref: Schema, options: WhenSchemaOptions): this
}

interface Description {
  type?: Types | string
  label?: string
  description?: string
  flags?: object
  notes?: string[]
  tags?: string[]
  meta?: any[]
  example?: any[]
  valids?: any[]
  invalids?: any[]
  unit?: string
  options?: ValidationOptions
  [key: string]: any
}

interface Context {
  [key: string]: any
  key?: string
  label?: string
  value?: any
}

interface State {
  key?: string
  path: Array<string | number>
  parent?: any
  reference?: any
  ancestors?: any
  localize?(...args: any[]): State
}

interface BooleanSchema extends AnySchema {
  
  falsy(...values: Array<string | number>): this

  
  sensitive(enabled?: boolean): this

  
  truthy(...values: Array<string | number>): this
}

interface NumberSchema extends AnySchema {
  
  greater(limit: number | Reference): this

  
  integer(): this

  
  less(limit: number | Reference): this

  
  max(limit: number | Reference): this

  
  min(limit: number | Reference): this

  
  multiple(base: number | Reference): this

  
  negative(): this

  
  port(): this

  
  positive(): this

  
  precision(limit: number): this

  
  sign(sign: "positive" | "negative"): this

  
  unsafe(enabled?: any): this
}

interface StringSchema extends AnySchema {
  
  alphanum(): this

  
  base64(options?: Base64Options): this

  
  case(direction: "upper" | "lower"): this

  
  creditCard(): this

  
  dataUri(options?: DataUriOptions): this

  
  domain(options?: DomainOptions): this

  
  email(options?: EmailOptions): this

  
  guid(options?: GuidOptions): this

  
  hex(options?: HexOptions): this

  
  hostname(): this

  
  insensitive(): this

  
  ip(options?: IpOptions): this

  
  isoDate(): this

  
  isoDuration(): this

  
  length(limit: number | Reference, encoding?: string): this

  
  lowercase(): this

  
  max(limit: number | Reference, encoding?: string): this

  
  min(limit: number | Reference, encoding?: string): this

  
  normalize(form?: "NFC" | "NFD" | "NFKC" | "NFKD"): this

  
  pattern(pattern: RegExp, options?: string | StringRegexOptions): this

  
  regex(pattern: RegExp, options?: string | StringRegexOptions): this

  
  replace(pattern: RegExp | string, replacement: string): this

  
  token(): this

  
  trim(enabled?: any): this

  
  truncate(enabled?: boolean): this

  
  uppercase(): this

  
  uri(options?: UriOptions): this

  
  uuid(options?: GuidOptions): this
}

interface SymbolSchema extends AnySchema {
  
  map(
    iterable:
      | Iterable<[string | number | boolean | symbol, symbol]>
      | { [key: string]: symbol }
  ): this
}

interface ArraySortOptions {
  
  order?: "ascending" | "descending"
  by?: string | Reference
}

interface ArrayUniqueOptions extends HierarchySeparatorOptions {
  
  ignoreUndefined?: boolean
}

type ComparatorFunction = (a: any, b: any) => boolean

interface ArraySchema extends AnySchema {
  
  has(schema: SchemaLike): this

  
  items(...types: SchemaLikeWithoutArray[]): this

  
  length(limit: number | Reference): this

  
  max(limit: number | Reference): this

  
  min(limit: number | Reference): this

  
  ordered(...types: SchemaLikeWithoutArray[]): this

  
  single(enabled?: any): this

  
  sort(options?: ArraySortOptions): this

  
  sparse(enabled?: any): this

  
  unique(
    comparator?: string | ComparatorFunction,
    options?: ArrayUniqueOptions
  ): this
}

interface ObjectPatternOptions {
  fallthrough?: boolean
  matches: SchemaLike | Reference
}

export interface ObjectSchema<TSchema = any> extends AnySchema {
  
  and(...peers: Array<string | HierarchySeparatorOptions>): this

  
  append(schema?: SchemaMap<TSchema>): this

  
  assert(ref: string | Reference, schema: SchemaLike, message?: string): this

  
  
  instance(constructor: Function, name?: string): this

  
  keys(schema?: SchemaMap<TSchema>): this

  
  length(limit: number): this

  
  max(limit: number | Reference): this

  
  min(limit: number | Reference): this

  
  nand(...peers: Array<string | HierarchySeparatorOptions>): this

  
  or(...peers: Array<string | HierarchySeparatorOptions>): this

  
  oxor(...peers: Array<string | HierarchySeparatorOptions>): this

  
  pattern(
    pattern: RegExp | SchemaLike,
    schema: SchemaLike,
    options?: ObjectPatternOptions
  ): this

  
  ref(): this

  
  regex(): this

  
  rename(from: string | RegExp, to: string, options?: RenameOptions): this

  
  schema(type?: SchemaLike): this

  
  unknown(allow?: boolean): this

  
  with(
    key: string,
    peers: string | string[],
    options?: HierarchySeparatorOptions
  ): this

  
  without(
    key: string,
    peers: string | string[],
    options?: HierarchySeparatorOptions
  ): this

  
  xor(...peers: Array<string | HierarchySeparatorOptions>): this
}

interface BinarySchema extends AnySchema {
  
  encoding(encoding: string): this

  
  min(limit: number | Reference): this

  
  max(limit: number | Reference): this

  
  length(limit: number | Reference): this
}

interface DateSchema extends AnySchema {
  
  greater(date: "now" | Date | number | string | Reference): this

  
  iso(): this

  
  less(date: "now" | Date | number | string | Reference): this

  
  min(date: "now" | Date | number | string | Reference): this

  
  max(date: "now" | Date | number | string | Reference): this

  
  timestamp(type?: "javascript" | "unix"): this
}

interface FunctionSchema extends ObjectSchema {
  
  arity(n: number): this

  
  class(): this

  
  minArity(n: number): this

  
  maxArity(n: number): this
}

interface AlternativesSchema extends AnySchema {
  
  conditional(ref: string | Reference, options: WhenOptions): this
  conditional(ref: Schema, options: WhenSchemaOptions): this

  
  match(mode: "any" | "all" | "one"): this

  
  try(...types: SchemaLikeWithoutArray[]): this
}

interface LinkSchema extends AnySchema {
  
  concat(schema: Schema): this

  
  ref(ref: string): this
}

interface Reference extends Exclude<ReferenceOptions, "prefix"> {
  depth: number
  type: string
  key: string
  root: string
  path: string[]
  display: string
  toString(): string
}

type ExtensionBoundSchema = Schema & SchemaInternals

interface RuleArgs {
  name: string
  ref?: boolean
  assert?: ((value: any) => boolean) | AnySchema
  message?: string

  
  normalize?(value: any): any
}

type RuleMethod = (...args: any[]) => any

interface ExtensionRule {
  
  alias?: string
  
  multi?: boolean
  
  convert?: boolean
  
  args?: Array<RuleArgs | string>
  
  method?: RuleMethod | false
  
  validate?(
    value: any,
    helpers: any,
    args: Record<string, any>,
    options: any
  ): any

  
  priority?: boolean
  manifest?: boolean
}

interface CoerceResult {
  errors?: ErrorReport[]
  value?: any
}

type CoerceFunction = (value: any, helpers: CustomHelpers) => CoerceResult

interface CoerceObject {
  method: CoerceFunction
  from?: string | string[]
}

interface ExtensionFlag {
  setter?: string
  default?: any
}

interface ExtensionTermManifest {
  mapped: {
    from: string
    to: string
  }
}

interface ExtensionTerm {
  init: any[] | null
  register?: any
  manifest?: Record<string, "schema" | "single" | ExtensionTermManifest>
}

interface Extension {
  type: string
  args?(...args: SchemaLike[]): Schema
  base?: Schema
  coerce?: CoerceFunction | CoerceObject
  flags?: Record<string, ExtensionFlag>
  manifest?: {
    build?(obj: ExtensionBoundSchema, desc: Record<string, any>): any
  }
  messages?: LanguageMessages | string
  modifiers?: Record<string, (rule: any, enabled?: boolean) => any>
  overrides?: Record<string, (value: any) => Schema>
  prepare?(value: any, helpers: CustomHelpers): any
  rebuild?(schema: ExtensionBoundSchema): void
  rules?: Record<string, ExtensionRule & ThisType<SchemaInternals>>
  terms?: Record<string, ExtensionTerm>
  validate?(value: any, helpers: CustomHelpers): any

  
  cast?: Record<
    string,
    { from(value: any): any; to(value: any, helpers: CustomHelpers): any }
  >
  properties?: Record<string, any>
}

type ExtensionFactory = (joi: PluginOptionsSchemaJoi) => Extension

interface Err {
  toString(): string
}



export interface PluginOptionsSchemaJoi {
  
  version: string

  ValidationError: new (
    message: string,
    details: any,
    original: any
  ) => ValidationError

  
  any(): AnySchema

  
  array(): ArraySchema

  
  bool(): BooleanSchema

  
  boolean(): BooleanSchema

  
  binary(): BinarySchema

  
  date(): DateSchema

  
  func(): FunctionSchema

  
  function(): FunctionSchema

  
  number(): NumberSchema

  
  
  object<TSchema = any, T = TSchema>(
    schema?: SchemaMap<T>
  ): ObjectSchema<TSchema>

  
  string(): StringSchema

  
  symbol(): SymbolSchema

  
  alternatives(types: SchemaLike[]): AlternativesSchema
  alternatives(...types: SchemaLike[]): AlternativesSchema

  
  alt(types: SchemaLike[]): AlternativesSchema
  alt(...types: SchemaLike[]): AlternativesSchema

  
  link(ref?: string): LinkSchema

  
  assert(value: any, schema: Schema, options?: ValidationOptions): void
  assert(
    value: any,
    schema: Schema,
    message: string | Error,
    options?: ValidationOptions
  ): void

  
  attempt(value: any, schema: Schema, options?: ValidationOptions): any
  attempt(
    value: any,
    schema: Schema,
    message: string | Error,
    options?: ValidationOptions
  ): any

  cache: CacheConfiguration

  
  compile(schema: SchemaLike, options?: CompileOptions): Schema

  
  checkPreferences(prefs: ValidationOptions): void

  
  custom(fn: CustomValidator, description?: string): Schema

  
  defaults(fn: SchemaFunction): PluginOptionsSchemaJoi

  
  expression(template: string, options?: ReferenceOptions): any

  
  extend(...extensions: Array<Extension | ExtensionFactory>): any

  
  in(ref: string, options?: ReferenceOptions): Reference

  
  isError(error: any): error is ValidationError

  
  isExpression(expression: any): boolean

  
  isRef(ref: any): ref is Reference

  
  isSchema(schema: any, options?: IsSchemaOptions): boolean

  
  override: symbol

  
  ref(key: string, options?: ReferenceOptions): Reference

  
  types(): {
    alternatives: AlternativesSchema
    any: AnySchema
    array: ArraySchema
    binary: BinarySchema
    boolean: BooleanSchema
    date: DateSchema
    function: FunctionSchema
    link: LinkSchema
    number: NumberSchema
    object: ObjectSchema
    string: StringSchema
    symbol: SymbolSchema
  }

  
  x(template: string, options?: ReferenceOptions): any

  
  
  

  
  subPlugins(...values: any[]): Schema

  
  allow(...values: any[]): Schema

  
  valid(...values: any[]): Schema
  equal(...values: any[]): Schema

  
  invalid(...values: any[]): Schema
  disallow(...values: any[]): Schema
  not(...values: any[]): Schema

  
  required(): Schema

  
  exist(): Schema

  
  optional(): Schema

  
  forbidden(): Schema

  
  preferences(options: ValidationOptions): Schema

  
  prefs(options: ValidationOptions): Schema

  
  when(ref: string | Reference, options: WhenOptions): AlternativesSchema
  when(ref: Schema, options: WhenSchemaOptions): AlternativesSchema

  
  build(...args: any[]): any

  
  options(...args: any[]): any

  
  trace(...args: any[]): any
  untrace(...args: any[]): any
}
