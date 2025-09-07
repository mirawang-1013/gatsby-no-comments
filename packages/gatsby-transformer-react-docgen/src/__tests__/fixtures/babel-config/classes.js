
import React from "react"

const Baz = () => <div />

const Buz = function() {
  return <div />
}

function Foo() {
  return <div />
}

Baz.Foo = () => <div />


class Bar extends React.Component {
  static propTypes = {
    
    objProp: React.PropTypes.object,

    reqProp: React.PropTypes.object.isRequired,

    
    funcProp: React.PropTypes.func,

    stringProp: React.PropTypes.string,

    boolProp: React.PropTypes.bool,

    "aria-property": React.PropTypes.string,

    enumProp: React.PropTypes.oneOf([true, "john", 5, null, Infinity]),

    otherProp: React.PropTypes.instanceOf(Message),

    shapeProp: React.PropTypes.shape({
      setter: React.PropTypes.func,
      name: React.PropTypes.string,
    }),

    unionProp: React.PropTypes.oneOfType([
      React.PropTypes.func,
      React.PropTypes.string,
    ]),

    reqUnionProp: React.PropTypes.oneOfType([
      React.PropTypes.func,
      React.PropTypes.string,
    ]).isRequired,

    customProp(props, name, componentName) {
      return React.PropTypes.any.isRequired(props, name, componentName)
    },

    customIdentifier: someValidator,

    customCallExpression: someValidator(),
  }
  render() {
    return <Foo />
  }
}

const Qux = React.createClass({
  render() {
    return <Foo />
  },
})
