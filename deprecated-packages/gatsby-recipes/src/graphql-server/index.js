import execa from "execa"
import path from "path"
import fs from "fs"
import detectPort from "detect-port"
import { getService, createServiceLock } from "gatsby-core-utils"




export default async function startGraphQLServer(programPath, forceStart) {
  
  
  if (process.env.RECIPES_DEV_MODE) {
    return { port: 50400 }
  }

  let { port } = (await getService(programPath, `recipesgraphqlserver`)) || {}

  if (!port || forceStart) {
    
    
    port = await detectPort(50400)
    await createServiceLock(programPath, `recipesgraphqlserver`, { port })

    const subprocess = execa(
      `node`,
      [require.resolve(`gatsby-recipes/dist/graphql-server/server.js`), port],
      {
        all: true,
        env: {
          
          
          
          FORCE_COLOR: `true`,
        },
      }
    )

    
    subprocess.stderr?.on(`data`, data => {
      console.log(data.toString())
    })

    process.on(`exit`, () => {
      subprocess.kill(`SIGTERM`, {
        forceKillAfterTimeout: 2000,
      })
    })

    
    if (process.env.DEBUG) {
      const logFile = path.resolve(`./recipe-server.log`)
      fs.writeFileSync(logFile, `\n-----\n${new Date().toJSON()}\n`)
      const writeStream = fs.createWriteStream(logFile, { flags: `a` })
      
      subprocess.stdout?.pipe(writeStream)
    }
  }

  return {
    port,
  }
}
