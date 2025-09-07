import * as PropTypes from "prop-types"
import React from "react"
import { graphql } from "gatsby"
import PostDetail from "../components/post-detail"
import Layout from "../layouts"

class PostTemplate extends React.Component {
  static propTypes = {
    data: PropTypes.shape({
      postsJson: PropTypes.object.isRequired,
    }),
  }
  render() {
    let isModal = false
    
    
    
    
    if (
      typeof window !== `undefined` &&
      window.___GATSBYGRAM_INITIAL_RENDER_COMPLETE
    ) {
      isModal = true
    }
    return (
      <Layout location={this.props.location} isModal={isModal}>
        <PostDetail post={this.props.data.postsJson} />
      </Layout>
    )
  }
}

export default PostTemplate







export const pageQuery = graphql`
  query($id: String!) {
    # Select the post which equals this id.
    postsJson(id: { eq: $id }) {
      ...PostDetail_details
    }
  }
`
