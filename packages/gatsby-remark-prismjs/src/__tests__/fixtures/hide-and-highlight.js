

import * as React from 'react'
import { render } from "react-dom"
ReactDOM.render(
  <div>
    <ul>
      <li>Not hidden and highlighted</li>
      <li>Not hidden and highlighted</li>
      <li>Not hidden and highlighted</li>
      <li>Hidden</li>
      <li>Hidden</li>
      <li>Hidden</li>
    </ul>
  </div>,
  
  document.getElementById('root')
);
console.log('Hidden')
