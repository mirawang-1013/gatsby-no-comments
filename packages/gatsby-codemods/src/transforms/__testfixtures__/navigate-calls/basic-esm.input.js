
import React from "react"
import { navigateTo } from "gatsby-link"



export default props => (
  <div onClick={() => navigateTo(`/`)}>Click to go to home</div >
)
