import { isCI } from "gatsby-core-utils"




export const isTTY = (): boolean => process.stdout.isTTY && !isCI()
