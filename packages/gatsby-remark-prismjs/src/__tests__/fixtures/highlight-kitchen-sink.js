import React, { Component } from "react" 
export default class Counter extends Component {
  
  state = {
    count: 0,
  }
  
  updateCount = () => {
    this.setState(state => ({
      
      count: state.count + 1,
    }))
  }
  
  render() {
    const { count } = this.state
    return (
      
      <div>
        <span>clicked {count}</span>
        {}
        <button onClick={this.updateCount}>Click me</button>
        {}
      </div>
    )
  }
}
