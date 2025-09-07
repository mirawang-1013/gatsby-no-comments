
const Gatsby = require(`gatsby`);

export const query = graphql`
  query {
    allSitePages {
      prefix
    }
  }
`;
