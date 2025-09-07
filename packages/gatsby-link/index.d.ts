import * as React from "react"
import { NavigateOptions, LinkProps } from "@reach/router" 


export interface GatsbyLinkProps<TState> extends LinkProps<TState> {
  
  activeClassName?: string
  
  activeStyle?: object
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void
  
  partiallyActive?: boolean
  
  replace?: boolean
  
  state?: TState
  
  to: string
}


export class Link<TState> extends React.Component<
  GatsbyLinkProps<TState>,
  any
> {}


export const navigate: {
  (to: string, options?: NavigateOptions<{}>): void
  (to: number): void
}


export const withPrefix: (path: string) => string
export const withAssetPrefix: (path: string) => string
