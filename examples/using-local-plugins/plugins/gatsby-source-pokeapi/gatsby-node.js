const axios = require(`axios`)
const createNodeHelpers = require(`gatsby-node-helpers`).default

const get = endpoint => axios.get(`https://pokeapi.co/api/v2${endpoint}`)

const getPokemonData = names =>
  Promise.all(
    names.map(async name => {
      const { data: pokemon } = await get(`/pokemon/${name}`)
      const abilities = await Promise.all(
        pokemon.abilities.map(async ({ ability: { name: abilityName } }) => {
          const { data: ability } = await get(`/ability/${abilityName}`)

          return ability
        })
      )

      return { ...pokemon, abilities }
    })
  )

exports.sourceNodes = async ({ actions }) => {
  const { createNode } = actions
  const { createNodeFactory } = createNodeHelpers({
    typePrefix: `Pokeapi`,
  })
  const prepareAbilityNode = createNodeFactory(`Ability`)
  const preparePokemonNode = createNodeFactory(`Pokemon`)

  
  const allPokemon = await getPokemonData([`pikachu`, `charizard`, `squirtle`])

  
  const processPokemon = pokemon => {
    
    const abilityNodes = pokemon.abilities.map(abilityData =>
      prepareAbilityNode(abilityData)
    )

    
    abilityNodes.forEach(node => {
      createNode(node)
    })

    
    const pokemonNode = preparePokemonNode(pokemon)

    
    pokemonNode.abilities___NODE = abilityNodes.map(node => node.id)

    return pokemonNode
  }

  
  allPokemon.forEach(pokemon => createNode(processPokemon(pokemon)))
}
