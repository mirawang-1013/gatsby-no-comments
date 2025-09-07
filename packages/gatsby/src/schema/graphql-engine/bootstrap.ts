

import "../../utils/engines-fs-provider"
import "./platform-and-arch-check"

import { getCache as getGatsbyCache } from "../../utils/get-cache"

if (!global._polyfillRemoteFileCache) {
  global._polyfillRemoteFileCache = getGatsbyCache(`gatsby`)
}
