import { reporter } from "./reporter"

enum Flag {
  yes = `-y`, 
  ts = `-ts`, 
}

export interface IFlags {
  yes: boolean
  ts: boolean
}

interface IArgs {
  flags: IFlags
  dirName: string
}


export function parseArgs(args: Array<string>): IArgs {
  const { flags, dirName } = args.reduce(
    (sortedArgs, arg) => {
      switch (arg) {
        case Flag.yes:
          sortedArgs.flags.yes = true
          break
        case Flag.ts:
          sortedArgs.flags.ts = true
          break
        default:
          if (arg.startsWith(`-`)) {
            reporter.warn(
              `Found unknown argument "${arg}", ignoring. Known arguments are: ${Flag.yes}, ${Flag.ts}`
            )
            break
          }
          sortedArgs.dirName = arg
      }
      return sortedArgs
    },
    {
      flags: {
        yes: false,
        ts: false,
      },
      dirName: ``,
    }
  )

  return {
    flags,
    dirName,
  }
}
