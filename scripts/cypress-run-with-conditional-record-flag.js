const childProcess = require(`child_process`)
const path = require(`path`)

const IS_CI = !!(
  process.env.CI || 
  process.env.CONTINUOUS_INTEGRATION || 
  process.env.BUILD_NUMBER || 
  process.env.RUN_ID || 
  exports.name ||
  false
)

const shouldRecord = !!process.env.CYPRESS_RECORD_KEY && IS_CI

const cypressBin = path.join(process.cwd(), `node_modules/.bin/cypress`)




const cypressArgs = [`run`, ...process.argv.slice(2)]

if (shouldRecord) {
  cypressArgs.push(`--record`)

  if (process.env.CYPRESS_GROUP_NAME) {
    cypressArgs.push(`--group`, process.env.CYPRESS_GROUP_NAME)
  }
}

childProcess.execFileSync(cypressBin, cypressArgs, {
  cwd: process.cwd(),
  stdio: `inherit`,
})
