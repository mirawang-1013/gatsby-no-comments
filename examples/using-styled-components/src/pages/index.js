import React, { Fragment } from "react"
import { Helmet } from "react-helmet"
import styled from "styled-components"
import GlobalStyle from "../styles/GlobalStyle"


const Title = styled.h1`
  font-size: 1.5em;
  text-align: center;
  color: palevioletred;
`


const ExternalLink = styled.a`
  text-decoration: none;
  color: #1e88e5;
`


const Wrapper = styled.section`
  text-align: center;
  border-radius: 10px;
  padding: 5.5rem;
  background: papayawhip;
  margin: 3rem auto 0 auto;
  max-width: 800px;
`

class IndexPage extends React.Component {
  render() {
    return (
      <Fragment>
        <Helmet>
          <title>Gatsby Styled Components</title>
          <meta
            name="description"
            content="Gatsby example site using Styled Components"
          />
          <meta name="referrer" content="origin" />
        </Helmet>
        <GlobalStyle />
        <Wrapper>
          <Title>Hello World, this is my first styled component!</Title>
          <p>
            <ExternalLink href="https://www.gatsbyjs.com/plugins/gatsby-plugin-styled-components/">
              gatsby-plugin-styled-component docs
            </ExternalLink>
          </p>
        </Wrapper>
      </Fragment>
    )
  }
}

export default IndexPage
