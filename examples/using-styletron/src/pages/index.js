import React from "react"
import { styled } from "styletron-react"


const Container = styled(`div`, {
  margin: `0 auto`,
  marginTop: `3rem`,
  padding: `1.5rem`,
  maxWidth: 800,
  color: `red`,
})


const Title = styled(`h1`, {
  fontSize: `1.5em`,
  textAlign: `center`,
  color: `#744d9e`,
})


const Wrapper = styled(`div`, {
  padding: `4em`,
  background: `#f5f3f7`,
})

class IndexPage extends React.Component {
  render() {
    return (
      <Container>
        <Wrapper>
          <Title>
            Hello World, this is my first component styled with Styletron!
          </Title>
          <p>
            <a href="https://www.gatsbyjs.com/plugins/gatsby-plugin-styletron/">
              gatsby-plugin-styletron docs
            </a>
          </p>
        </Wrapper>
      </Container>
    )
  }
}

export default IndexPage
