import { getPhysicalCpuCount } from "./physical-cpu-count"


export const cpuCoreCount = (ignoreEnvVar?: boolean): number => {
  try {
    let coreCount = getPhysicalCpuCount() || 1

    if (ignoreEnvVar) {
      
      
      return coreCount
    }

    if (typeof process.env.GATSBY_CPU_COUNT !== `undefined`) {
      const coreCountArg =
        Number(process.env.GATSBY_CPU_COUNT) || process.env.GATSBY_CPU_COUNT

      switch (typeof coreCountArg) {
        case `string`:
          

          
          
          if (coreCountArg === `logical_cores`) {
            coreCount = require(`os`).cpus().length

            if (typeof coreCount !== `number`) {
              throw new Error(
                `process.env.GATSBY_CPU_COUNT is set to 'logical_cores' but there was a problem finding the number of logical cores`
              )
            }
          }
          break

        case `number`:
          
          coreCount = coreCountArg
          break

        default:
          break
      }
    }

    return coreCount
  } catch (err) {
    throw new Error(`There has been a problem counting the number of CPU cores`)
  }
}
