const { spawn } = require(`child_process`)
const path = require(`path`)

jest.setTimeout(20000) 

const gatsbyBin = path.join(`node_modules`, `gatsby`, `cli.js`)

describe(`IPC Send`, () => {
  let gatsbyProcess

  beforeAll(() => {
    gatsbyProcess = spawn(process.execPath, [gatsbyBin, `develop`], {
      stdio: [`ignore`, `ignore`, `ignore`, `ipc`],
      env: {
        ...process.env,
        NODE_ENV: `development`,
      },
    })
  })

  afterAll(() => {
    gatsbyProcess.kill()
  })

  
  it(`should kill the develop process when exit command is given`, done => {
    expect.assertions(1)
    gatsbyProcess.on("exit", () => {
      expect(true).toBe(true)
      done()
    })

    let hasSentExitCode
    gatsbyProcess.on("message", msg => {
      if (hasSentExitCode) {
        return
      }

      hasSentExitCode = true

      gatsbyProcess.send({
        type: "COMMAND",
        action: {
          type: "EXIT",
          payload: "SIGINT",
        },
      })
    })
  })
})
