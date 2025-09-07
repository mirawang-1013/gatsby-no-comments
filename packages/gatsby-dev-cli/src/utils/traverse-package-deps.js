const _ = require(`lodash`)
const path = require(`path`)




const traversePackagesDeps = ({
  packages,
  monoRepoPackages,
  seenPackages = [...packages],
  depTree = {},
  packageNameToPath,
}) => {
  packages.forEach(p => {
    let pkgJson
    try {
      const packageRoot = packageNameToPath.get(p)
      if (packageRoot) {
        pkgJson = require(path.join(packageRoot, `package.json`))
      } else {
        console.error(`"${p}" package doesn't exist in monorepo.`)
        
        seenPackages = seenPackages.filter(seenPkg => seenPkg !== p)
        return
      }
    } catch (e) {
      console.error(`"${p}" package doesn't exist in monorepo.`, e)
      
      seenPackages = seenPackages.filter(seenPkg => seenPkg !== p)
      return
    }

    const fromMonoRepo = _.intersection(
      Object.keys({ ...pkgJson.dependencies }),
      monoRepoPackages
    )

    fromMonoRepo.forEach(pkgName => {
      depTree[pkgName] = (depTree[pkgName] || new Set()).add(p)
    })

    
    const newPackages = _.difference(fromMonoRepo, seenPackages)

    if (newPackages.length) {
      newPackages.forEach(depFromMonorepo => {
        seenPackages.push(depFromMonorepo)
      })

      traversePackagesDeps({
        packages: fromMonoRepo,
        monoRepoPackages,
        seenPackages,
        depTree,
        packageNameToPath,
      })
    }
  })
  return { seenPackages, depTree }
}

exports.traversePackagesDeps = traversePackagesDeps
