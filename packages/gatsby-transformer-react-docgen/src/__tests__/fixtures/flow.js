
import React, { Component } from "react"

type Props = {
  
  primitive: number,
  
  literalsAndUnion: "string" | "otherstring" | number,
  arr: Array<any>,
  func?: (value: string) => void,
  obj?: { subvalue: ?boolean },
  
  badDocumented: ReactNode,
}


export default class MyComponent extends Component<void, Props, void> {
  props: Props

  render(): ?ReactElement {
    
  }
}
