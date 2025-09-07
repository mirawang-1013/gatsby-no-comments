#!/usr/bin/env node


const argv = require(`yargs`)
  .command(`$0`, `Add new owner to gatsby packages`, {
    user: {
      default: `@gatsbyjs:ink-team`,
    },
  })
  .help().argv
const getUnownedPackages = require(`../get-unowned-packages`)

const user = argv.user

getUnownedPackages({ user }).then(async ({ packages }) => {
  if (!packages.length) {
    console.log(`${user} has write access to all packages`)
    return
  } else {
    console.log(`Will be adding ${user} to packages:`)
    packages.forEach(pkg => {
      console.log(` - ${pkg.name}`)
    })
  }

  
  
  
  
  
  
  
  
  
  
  
  
  
  
  

  
  
  
  
  
  console.log(
    JSON.stringify(
      packages.map(pkg => pkg.name),
      null,
      2
    )
  )
})
