import React from "react"
import { StaticQuery, graphql } from "gatsby"
import Img from "gatsby-image"
import { StaticImage } from "gatsby-plugin-image"



const Image = () => (
  <StaticQuery
    query={graphql`
      query {
        placeholderImage: file(relativePath: { eq: "gatsby-astronaut.png" }) {
          childImageSharp {
            fluid(maxWidth: 300) {
              ...GatsbyImageSharpFluid
            }
          }
        }
      }
    `}
    render={data => (
      <div>
        <StaticImage alt="Gatsby Icon" src="../images/gatsby-icon.png" />
        <Img fluid={data.placeholderImage.childImageSharp.fluid} />
      </div>
    )}
  />
)
export default Image
