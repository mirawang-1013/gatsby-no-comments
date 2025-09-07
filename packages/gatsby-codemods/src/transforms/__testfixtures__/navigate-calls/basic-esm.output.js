
import React from "react"
import { navigate } from 'gatsby';



export default props => (
  <div onClick={() => navigate(`/`)}>Click to go to home</div >
)