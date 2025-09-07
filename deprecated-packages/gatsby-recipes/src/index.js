import cli from "./cli"
import startGraphQLServer from "./graphql-server"


const recipesHandler = async data => cli(data)

export * from "./resources"
export { startGraphQLServer, recipesHandler }
