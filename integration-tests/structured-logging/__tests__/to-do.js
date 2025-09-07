



const { spawn } = require(`child_process`)
const EventEmitter = require(`events`)
const fetch = require(`node-fetch`)
const fs = require(`fs-extra`)
const path = require(`path`)
const { first, last } = require(`lodash`)

const joi = require(`joi`)



const ISO8601 =
  /^\d{4}(-\d\d(-\d\d(T\d\d:\d\d(:\d\d)?(\.\d+)?(([+-]\d\d:\d\d)|Z)?)?)?)?$/i

jest.setTimeout(100000)

const gatsbyBin = path.join(`node_modules`, `gatsby`, `cli.js`)

const defaultStdio = `ignore`

const collectEventsForDevelop = (events, env = {}) => {
  const gatsbyProcess = spawn(process.execPath, [gatsbyBin, `develop`], {
    stdio: [defaultStdio, defaultStdio, defaultStdio, `ipc`],
    env: {
      ...process.env,
      NODE_ENV: `development`,
      ENABLE_GATSBY_REFRESH_ENDPOINT: true,
      ...env,
    },
  })

  let startedPromiseResolve = () => {}
  const startedPromise = new Promise(resolve => {
    startedPromiseResolve = resolve
  })

  const finishedPromise = new Promise((resolve, reject) => {
    let listening = true

    gatsbyProcess.on(`message`, msg => {
      if (!listening) {
        return
      }
      startedPromiseResolve()

      events.push(msg)
      
      if (
        msg.action &&
        msg.action.type === `SET_STATUS` &&
        msg.action.payload !== `IN_PROGRESS`
      ) {
        setTimeout(() => {
          listening = false
          gatsbyProcess.kill()
          waitChildProcessExit(gatsbyProcess.pid, resolve, reject)
        }, 5000)
      }
    })
  })

  return {
    finishedPromise,
    startedPromise,
    gatsbyProcess,
  }
}


const toMatchSchema = (received, schema) => {
  const validationResult = schema.validate(received, { allowUnknown: false })
  const pass = !validationResult.error

  if (pass) {
    return {
      message: () => `expected not to match schema`,
      pass: true,
    }
  } else {
    return {
      message: () =>
        `${validationResult.error}\n\n${JSON.stringify(received, null, 2)}`,
      pass: false,
    }
  }
}

expect.extend({
  toMatchSchema,
})

const commonAssertions = events => {
  it(`emits actions with a timestamp`, () => {
    events.forEach(event => {
      expect(event).toHaveProperty(
        `action.timestamp`,
        expect.stringMatching(ISO8601)
      )
    })
  })
  
  it(`validate shape of all messages types - joi?`, () => {
    const actionSchema = joi.alternatives().try(
      joi
        .object({
          type: joi.string().required().valid(`SET_STATUS`),
          
          payload: joi
            .string()
            .required()
            .valid(`SUCCESS`, `IN_PROGRESS`, `FAILED`, `INTERRUPTED`),
          
          timestamp: joi.string().required(),
        })
        .required(),

      joi
        .object({
          type: joi
            .string()
            .required()
            .valid(`ACTIVITY_START`, `ACTIVITY_UPDATE`, `ACTIVITY_END`, `LOG`),
          payload: joi.object(),
          
          timestamp: joi.string().required(),
        })
        .required(),

      joi.object({
        type: joi.string().required().valid(`ENGINES_READY`),
        timestamp: joi.string().required(),
      }),

      joi.object({
        type: joi.string().required().valid(`GATSBY_CONFIG_KEYS`),
        payload: joi.object().required(),
        timestamp: joi.string().required(),
      }),

      joi.object({
        type: joi.string().required().valid(`RENDER_PAGE_TREE`),
        payload: joi.object(),
        timestamp: joi.string().required(),
      })
    )

    const eventSchema = joi.object({
      type: joi.string().required().valid(`LOG_ACTION`),
      action: actionSchema,
    })
    events.forEach(event => {
      expect(event).toMatchSchema(eventSchema)
    })
  })
  it(`asserts all activities that started actually ended`, () => {
    const activityStartEventUuids = events
      .filter(event => event.action.type === `ACTIVITY_START`)
      .map(event => event.action.payload.uuid)
    const activityEndEventUuids = events
      .filter(event => event.action.type === `ACTIVITY_END`)
      .map(event => event.action.payload.uuid)

    
    
    
    
    
    
    
    
    
    
    

    
    
    
    
    
    
    
    
    
    

    

    
    expect(new Set(activityStartEventUuids)).toEqual(
      new Set(activityEndEventUuids)
    )
  })
}

const commonAssertionsForSuccess = events => {
  commonAssertions(events)
  it(`emit initial SET_STATUS with IN_PROGRESS - very first message`, () => {
    const event = first(events)
    expect(event).toHaveProperty(`action.type`, `SET_STATUS`)
    expect(event).toHaveProperty(`action.payload`, `IN_PROGRESS`)
  })
  it(`emit final SET_STATUS with SUCCESS - last message`, () => {
    const event = last(events)
    expect(event).toHaveProperty(`action.type`, `SET_STATUS`)
    expect(event).toHaveProperty(`action.payload`, `SUCCESS`)
  })
  
  
  it.skip(`it emits just 2 SET_STATUS`, () => {
    const filteredEvents = events.filter(
      event => event.action.type === `SET_STATUS`
    )
    expect(filteredEvents.length).toEqual(2)
  })

  
  
  
  it.todo(`assert that there are no jobs in progress`)
  it.todo(`assert that there are no apis running`)
}

const commonAssertionsForFailure = events => {
  commonAssertions(events)
  it(`emit initial SET_STATUS with IN_PROGRESS - very first message`, () => {
    const event = first(events)
    expect(event).toHaveProperty(`action.type`, `SET_STATUS`)
    expect(event).toHaveProperty(`action.payload`, `IN_PROGRESS`)
  })
  
  
  it.skip(`it emits just 2 SET_STATUS`, () => {
    const filteredEvents = events.filter(
      event => event.action.type === `SET_STATUS`
    )
    expect(filteredEvents.length).toEqual(2)
  })
}

describe(`develop`, () => {
  describe(`initial work finishes with SUCCESS`, () => {
    let events = []

    beforeAll(async () => {
      await collectEventsForDevelop(events).finishedPromise
    })

    commonAssertionsForSuccess(events)

    
    
    
    
    it.todo(`asserts activities of bootstrap`)
  })

  describe(`work finishes with FAILED`, () => {
    describe(`called with reporter.panic`, () => {
      let events = []

      beforeAll(async () => {
        await collectEventsForDevelop(events, {
          PANIC_ON_BUILD: true,
        }).finishedPromise
      })

      commonAssertionsForFailure(events)
      it(`emit final SET_STATUS with FAILED - last message`, () => {
        const event = last(events)
        expect(event).toHaveProperty(`action.type`, `SET_STATUS`)
        expect(event).toHaveProperty(`action.payload`, `FAILED`)
      })
    })

    
    
    describe.skip(`unhandledRejection`, () => {
      let events = []

      beforeAll(async () => {
        await collectEventsForDevelop(events, {
          UNHANDLED_REJECTION: true,
        }).finishedPromise
      })

      commonAssertionsForFailure(events)
      it(`emit final SET_STATUS with FAILED - last message`, () => {
        const event = last(events)
        expect(event).toHaveProperty(`action.type`, `SET_STATUS`)
        expect(event).toHaveProperty(`action.payload`, `FAILED`)
      })
    })
    describe(`process.exit`, () => {
      let events = []

      beforeAll(async () => {
        await collectEventsForDevelop(events, {
          PROCESS_EXIT: true,
        }).finishedPromise
      })

      commonAssertionsForFailure(events)
      it(`emit final SET_STATUS with FAILED - last message`, () => {
        const event = last(events)
        expect(event).toHaveProperty(`action.type`, `SET_STATUS`)
        expect(event).toHaveProperty(`action.payload`, `FAILED`)
      })
    })

    
    describe(`process.kill`, () => {
      let events = []

      beforeAll(done => {
        const { startedPromise, gatsbyProcess } =
          collectEventsForDevelop(events)

        startedPromise.then(() => {
          gatsbyProcess.kill(`SIGTERM`)
          waitChildProcessExit(gatsbyProcess.pid, done, done.fail)
        })
      })

      commonAssertionsForFailure(events)

      
      it(`emit final SET_STATUS with INTERRUPTED - last message`, () => {
        const event = last(events)
        expect(event).toHaveProperty(`action.type`, `SET_STATUS`)
        expect(event).toHaveProperty(`action.payload`, `INTERRUPTED`)
      })
    })
  })

  
  describe.skip(`test preview workflows`, () => {
    let gatsbyProcess
    const eventEmitter = new EventEmitter()
    const events = []
    const clearEvents = () => {
      events.splice(0, events.length)
    }
    beforeAll(done => {
      gatsbyProcess = spawn(process.execPath, [gatsbyBin, `develop`], {
        stdio: [defaultStdio, defaultStdio, defaultStdio, `ipc`],
        env: {
          ...process.env,
          NODE_ENV: `development`,
          GATSBY_LOGGER: `json`,
          ENABLE_GATSBY_REFRESH_ENDPOINT: true,
        },
      })

      gatsbyProcess.on(`message`, msg => {
        events.push(msg)

        
        if (
          msg.action &&
          msg.action.type === `SET_STATUS` &&
          msg.action.payload !== `IN_PROGRESS`
        ) {
          setTimeout(() => {
            eventEmitter.emit(`done`)
            done()
          }, 5000)
        }
      })
    })

    afterAll(done => {
      gatsbyProcess.kill()
      waitChildProcessExit(gatsbyProcess.pid, done, done.fail)
    })

    describe(`code change`, () => {
      beforeAll(() => {
        return fs.cp(
          path.join(__dirname, "../src/pages/index.js"),
          path.join(__dirname, "../original/"),
          {
            overwrite: true,
          }
        )
      })

      describe(`invalid`, () => {
        beforeAll(done => {
          clearEvents()

          const codeWithError = `import React from "react"
    import { graphql } from "gatsby"

    import Something from "not-existing-package"

    const IndexPage = ({ data }) => (
      <div>
        Hello world!
        <br />
        {JSON.stringify(data, null, 2)}
      </div>
    )

    export default IndexPage

    export const pageQuery = graphql\`
      {
        allTest {
          nodes {
            field
          }
        }
      }
    \`
    `
          fs.writeFile(require.resolve(`../src/pages/index.js`), codeWithError)

          eventEmitter.once(`done`, () => {
            done()
          })
        })

        commonAssertionsForFailure(events)
      })
      describe(`valid`, () => {
        beforeAll(async done => {
          clearEvents()

          await fs.cp(
            path.join(__dirname, "../original/index.js"),
            path.join(__dirname, "../src/pages/index.js"),
            {
              overwrite: true,
            }
          )

          eventEmitter.once(`done`, () => {
            done()
          })
        })

        commonAssertionsForSuccess(events)
      })
    })
    describe(`data change`, () => {
      describe(`via refresh webhook`, () => {
        beforeAll(done => {
          clearEvents()

          fetch(`http://localhost:8000/__refresh`, {
            method: `POST`,
            headers: {
              "Content-Type": `application/json`,
            },
            body: JSON.stringify({
              data: {
                field: `Dolor sit amet`,
              },
            }),
          })

          eventEmitter.once(`done`, () => {
            done()
          })
        })
        commonAssertionsForSuccess(events)
      })
      describe(`with stateful plugin (i.e. Sanity)`, () => {
        beforeAll(done => {
          clearEvents()

          fetch(`http://localhost:8000/___statefulUpdate/`, {
            method: `POST`,
            headers: {
              "Content-Type": `application/json`,
            },
            body: JSON.stringify({
              data: {
                field: `Consectetur adipiscing elit`,
              },
            }),
          })

          eventEmitter.once(`done`, () => {
            done()
          })
        })

        commonAssertionsForSuccess(events)
      })
    })
  })
})

describe(`build`, () => {
  describe(`initial work finishes with SUCCESS`, () => {
    let gatsbyProcess
    let events = []

    beforeAll(async () => {
      gatsbyProcess = spawn(process.execPath, [gatsbyBin, `build`], {
        stdio: [defaultStdio, defaultStdio, defaultStdio, `ipc`],
        env: {
          ...process.env,
          NODE_ENV: `production`,
          
          ENABLE_GATSBY_REFRESH_ENDPOINT: true,
        },
      })

      await new Promise(resolve => {
        gatsbyProcess.on(`message`, msg => {
          events.push(msg)
        })

        gatsbyProcess.on(`exit`, exitCode => {
          resolve()
        })
      })
    })
    commonAssertionsForSuccess(events)

    
    
    
    
    it.todo(`asserts activities of bootstrap`)
  })

  describe(`work finishes with FAILED`, () => {
    describe(`called with reporter.panic`, () => {
      let gatsbyProcess
      let events = []

      beforeAll(async () => {
        gatsbyProcess = spawn(process.execPath, [gatsbyBin, `build`], {
          stdio: [defaultStdio, defaultStdio, defaultStdio, `ipc`],
          env: {
            ...process.env,
            NODE_ENV: `production`,
            ENABLE_GATSBY_REFRESH_ENDPOINT: true,
            PANIC_ON_BUILD: true,
          },
        })

        await new Promise(resolve => {
          gatsbyProcess.on(`message`, msg => {
            events.push(msg)
          })

          gatsbyProcess.on(`exit`, exitCode => {
            resolve()
          })
        })
      })
      commonAssertionsForFailure(events)
      it(`emit final SET_STATUS with FAILED - last message`, () => {
        const event = last(events)
        expect(event).toHaveProperty(`action.type`, `SET_STATUS`)
        expect(event).toHaveProperty(`action.payload`, `FAILED`)
      })
    })
    describe(`unhandledRejection`, () => {
      let gatsbyProcess
      let events = []

      beforeAll(async () => {
        gatsbyProcess = spawn(process.execPath, [gatsbyBin, `build`], {
          stdio: [defaultStdio, defaultStdio, defaultStdio, `ipc`],
          env: {
            ...process.env,
            NODE_ENV: `production`,
            ENABLE_GATSBY_REFRESH_ENDPOINT: true,
            UNHANDLED_REJECTION: true,
          },
        })

        await new Promise(resolve => {
          gatsbyProcess.on(`message`, msg => {
            events.push(msg)
          })

          gatsbyProcess.on(`exit`, exitCode => {
            resolve()
          })
        })
      })
      commonAssertionsForFailure(events)
      it(`emit final SET_STATUS with FAILED - last message`, () => {
        const event = last(events)
        expect(event).toHaveProperty(`action.type`, `SET_STATUS`)
        expect(event).toHaveProperty(`action.payload`, `FAILED`)
      })
    })
    describe(`process.exit`, () => {
      let gatsbyProcess
      let events = []

      beforeAll(async () => {
        gatsbyProcess = spawn(process.execPath, [gatsbyBin, `build`], {
          stdio: [defaultStdio, defaultStdio, defaultStdio, `ipc`],
          env: {
            ...process.env,
            NODE_ENV: `production`,
            ENABLE_GATSBY_REFRESH_ENDPOINT: true,
            PROCESS_EXIT: true,
          },
        })

        await new Promise(resolve => {
          gatsbyProcess.on(`message`, msg => {
            events.push(msg)
          })

          gatsbyProcess.on(`exit`, exitCode => {
            resolve()
          })
        })
      })
      commonAssertionsForFailure(events)
      it(`emit final SET_STATUS with FAILED - last message`, () => {
        const event = last(events)
        expect(event).toHaveProperty(`action.type`, `SET_STATUS`)
        expect(event).toHaveProperty(`action.payload`, `FAILED`)
      })
    })

    
    describe(`process.kill`, () => {
      let gatsbyProcess
      let events = []

      beforeAll(async () => {
        gatsbyProcess = spawn(process.execPath, [gatsbyBin, `build`], {
          stdio: [defaultStdio, defaultStdio, defaultStdio, `ipc`],
          env: {
            ...process.env,
            NODE_ENV: `production`,
            ENABLE_GATSBY_REFRESH_ENDPOINT: true,
          },
        })

        await new Promise((resolve, reject) => {
          let killing = false
          gatsbyProcess.on(`message`, msg => {
            events.push(msg)

            if (!killing) {
              killing = true
              setTimeout(() => {
                gatsbyProcess.kill(`SIGTERM`)
                waitChildProcessExit(gatsbyProcess.pid, resolve, reject)
              }, 2000)
            }
          })
        })
      })
      commonAssertionsForFailure(events)
      it(`emit final SET_STATUS with INTERRUPTED - last message`, () => {
        const event = last(events)
        expect(event).toHaveProperty(`action.type`, `SET_STATUS`)
        expect(event).toHaveProperty(`action.payload`, `INTERRUPTED`)
      })
    })
  })
})

function waitChildProcessExit(pid, resolve, reject, attempt = 0) {
  try {
    process.kill(pid, 0) 
    if (attempt > 15) {
      reject(new Error("Gatsby process hasn't exited in 15 seconds"))
      return
    }
    setTimeout(() => {
      waitChildProcessExit(pid, resolve, reject, attempt + 1)
    }, 1000)
  } catch (e) {
    resolve()
  }
}


