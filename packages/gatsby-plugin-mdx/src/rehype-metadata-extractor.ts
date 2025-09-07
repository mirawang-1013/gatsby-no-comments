import type { Plugin } from "unified"


const rehypeMdxMetadataExtractor: Plugin = function () {
  const metadata = {}
  
  this.data(`mdxMetadata`, metadata)
  return (_tree, file): void => {
    Object.assign(metadata, file.data.meta)
  }
}

export default rehypeMdxMetadataExtractor
