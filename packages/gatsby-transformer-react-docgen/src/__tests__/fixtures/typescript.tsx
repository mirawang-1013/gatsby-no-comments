import React, { Component } from "react"

interface Props {
  
  primitive: number
  
  literalsAndUnion: "string" | "otherstring" | number
  arr: Array<any>
  func?: (value: string) => void
  obj?: { subvalue: boolean }
}

const foo: number = 1 as const

export default class MyComponent extends Component<Props, void> {
  props: Props

  render(): ReactElement {
    
  }
}

export function Foo(props: Props) {
  return <div />
}
