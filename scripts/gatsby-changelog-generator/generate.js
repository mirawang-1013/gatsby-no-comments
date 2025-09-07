const fs = require(`fs`)
const path = require(`path`)
const execa = require(`execa`)
const { compare, prerelease, patch, gt, parse, valid } = require(`semver`)
const gitRawCommits = require(`git-raw-commits`)
const conventionalCommitsParser = require(`conventional-commits-parser`)
const dateFormat = require(`dateformat`)
const { renderHeader, renderVersion } = require(`./render`)

const monorepoRoot = () => process.cwd()

function getDirnameFromPackageName(packageName) {
  return packageNameToDirname.get(packageName)
}

const changelogRelativePath = packageName =>
  path.join(`packages`, getDirnameFromPackageName(packageName), `CHANGELOG.md`)

const changelogPath = packageName =>
  path.join(monorepoRoot(), changelogRelativePath(packageName))



const tagToVersion = tag => {
  const split = tag.split(`@`)
  if (tag.startsWith(`@gatsbyjs/`)) {
    return split[2]
  }
  return split[1]
}



const packageNameToDirname = new Map()



function getAllPackageNames() {
  return fs
    .readdirSync(path.join(monorepoRoot(), `packages`), { withFileTypes: true })
    .filter(dirent => dirent.isDirectory())
    .map(dirent => {
      try {
        const localPkg = JSON.parse(
          fs.readFileSync(
            path.join(monorepoRoot(), `packages`, dirent.name, `package.json`)
          )
        )

        if (localPkg && localPkg.name) {
          packageNameToDirname.set(localPkg.name, dirent.name)
        }

        return localPkg.name
      } catch (error) {
        
      }

      packageNameToDirname.set(dirent.name, dirent.name)

      return dirent.name
    })
}

async function getAllVersions(pkg) {
  
  const { stdout } = await execa(`git`, [`tag`, `-l`, `${pkg}@*`])
  return stdout
    .split(/[\r\n]/)
    .map(tagToVersion)
    .sort(compare)
}

async function getTagDate(tag) {
  let result = await execa(`git`, [`rev-list`, `-n`, `1`, tag])
  const hash = String(result.stdout)
  result = await execa(`git`, [`log`, `-1`, `--format=%as`, hash])
  return result.stdout
}


async function resolveGatsbyRelease(tag) {
  
  let result = await execa(`git`, [`rev-list`, `-n`, `1`, tag])
  const hash = String(result.stdout)
  result = await execa(`git`, [`tag`, `--points-at`, hash])
  const gatsbyPackageTag = result.stdout
    .split(`\n`)
    .find(tag => tag.split(`@`)[0] === `gatsby`)

  if (gatsbyPackageTag) {
    const gatsbyPackageVersion = parse(tagToVersion(gatsbyPackageTag))
    return `${gatsbyPackageVersion.major}.${gatsbyPackageVersion.minor}`
  }
  return ``
}

const isStableVersion = v => prerelease(v) === null
const isBranchCutPreminorVersion = v => v.endsWith(`.0-next.0`)

function findFirstReleaseProcessVersion(packageName, versions) {
  
  const version = versions.find(version => version.endsWith(`-next.0`))
  if (!version) {
    throw new Error(
      `Could not find the first release process version for ${packageName} ` +
        `(searched through ${versions.length} existing tags for version "x.y.z-next.0")`
    )
  }
  return version
}

async function buildChangelogEntry(context) {
  const { pkg, version, date, fromTag, toTag, gatsbyRelease = `` } = context

  
  const gitRawCommitsOpts = {
    from: fromTag,
    to: toTag,
    path: `./packages/${pkg}`,
    format: `%B%n-hash-%n%H%n-gitTags-%n%d%n-committerDate-%n%cs`,
  }
  const gitRawExecOpts = {}
  const commitsStream = gitRawCommits(gitRawCommitsOpts, gitRawExecOpts)

  
  const parserOpts = {
    headerPattern: /^\s*(\w*)(?:\(([\w$.\-* ,]*)\))?: (.*)$/,
    headerCorrespondence: [`type`, `scope`, `subject`],
  }
  const stream = commitsStream.pipe(conventionalCommitsParser(parserOpts))

  const commitGroups = new Map([
    [`feat`, []],
    [`fix`, []],
    [`perf`, []],
    [`refactor`, []],
    [`chore`, []],
    [`other`, []],
  ])
  const ignoredChores = new Set([`release`, `changelogs`])

  for await (const commit of stream) {
    
    if (commit.type === `chore` && ignoredChores.has(commit.scope)) {
      continue
    }
    const type = commitGroups.has(commit.type) ? commit.type : `other`
    const commitGroup = commitGroups.get(type)
    commitGroup.push(commit)
  }
  return renderVersion(context, commitGroups)
}




const tagOverrides = new Map([
  [
    
    
    `gatsby-source-contentful@4.0.0-next.0`,
    `5bc1134c7d7f346bfdab0516e1d8660407dde63d`,
  ],
  [
    
    
    `gatsby-plugin-emotion@5.0.0-next.0`,
    `fe8346543838a1eeffd1bb9b1b278e99135a34d1`,
  ],
  [
    
    
    `gatsby-source-wordpress@4.0.0-next.0`,
    `7797522184600284a44929cad5b27f2388eb13ee`,
  ],
  [
    
    
    `gatsby-plugin-utils@3.0.0-next.0`,
    `05f971929f68eccc14686ef556f7f577e3771c0d`,
  ],
])

async function generateChangelog(packageName, fromVersion = null) {
  const allVersions = await getAllVersions(packageName)
  const startVersion =
    fromVersion || findFirstReleaseProcessVersion(packageName, allVersions)

  
  
  
  
  
  
  const stableVersions = allVersions.filter(
    v => isStableVersion(v) && gt(v, startVersion)
  )
  const preMinors = allVersions.filter(isBranchCutPreminorVersion)

  const versionRanges = stableVersions.map((v, index, all) => {
    if (index === 0) return [startVersion, v]
    if (patch(v) === 0) {
      
      const preMinor = `${v}-next.0`
      if (
        !preMinors.includes(preMinor) &&
        !tagOverrides.has(`${packageName}@${preMinor}`)
      ) {
        throw new Error(
          `Cannot generate changelog entry for ${packageName}@${v}: missing corresponding pre-minor tag ${preMinor}`
        )
      }
      return [preMinor, v]
    }
    return [all[index - 1], v]
  })

  const chunks = []
  for (const [fromVersion, toVersion] of versionRanges.reverse()) {
    const fromTag = `${packageName}@${fromVersion}`
    const toTag = `${packageName}@${toVersion}`

    const chunk = await buildChangelogEntry({
      pkg: packageName,
      version: toVersion,
      fromTag: tagOverrides.get(fromTag) || fromTag,
      toTag: tagOverrides.get(toTag) || toTag,
      date: await getTagDate(toTag),
      gatsbyRelease:
        patch(toVersion) === 0 ? await resolveGatsbyRelease(toTag) : ``,
    })
    chunks.push(chunk)
  }
  return chunks.join(`\n\n`)
}


async function regenerateChangelog(packageName) {
  const path = changelogPath(packageName)
  const separator = `<a name="before-release-process"></a>`
  const contents = String(fs.readFileSync(path))
  const parts = contents.split(separator)

  if (parts.length !== 2) {
    throw new Error(`Could not find demarcation ${separator.trim()} in ${path}`)
  }
  const changeLog = await generateChangelog(packageName)

  const updatedChangelogParts = [
    renderHeader(packageName),
    `\n\n`,
    changeLog,
    `\n\n`,
    separator,
    parts[1],
  ]

  fs.writeFileSync(path, updatedChangelogParts.join(``))
  console.log(`Updated ${path}`)
}

function addChangelogEntries(packageName, entries, contents) {
  contents = contents || String(fs.readFileSync(changelogPath(packageName)))
  const header = renderHeader(packageName)
  const updatedChangelogParts = [
    header,
    entries.trimRight(),
    contents.slice(header.length).trimStart(),
  ]
  fs.writeFileSync(
    changelogPath(packageName),
    updatedChangelogParts.join(`\n\n`)
  )
}


async function updateChangelog(packageName) {
  const path = changelogPath(packageName)
  const contents = String(fs.readFileSync(path))
  const match = contents.match(/([0-9]+\.[0-9]+\.[0-9]+)/)
  const latestVersion = match ? match[1] : undefined

  if (!valid(latestVersion)) {
    throw new Error(
      `Could not resolve the latest version of ${packageName} in ${path}`
    )
  }
  const changeLog = await generateChangelog(packageName, latestVersion)
  if (!changeLog) {
    return false
  }

  addChangelogEntries(packageName, changeLog, contents)
  console.log(`Updated ${path}`)
  return true
}


async function onNewVersion() {
  
  const { stdout } = await execa(`git`, [`ls-files`, `-m`])
  const packages = String(stdout).split(`\n`).map(toPackageName).filter(Boolean)
  const gatsbyVersion = packages.includes(`gatsby`)
    ? parse(resolvePackageVersion(`gatsby`))
    : undefined

  const updatedChangelogs = []
  for (const packageName of packages) {
    try {
      
      const version = resolvePackageVersion(packageName)

      
      if (!isStableVersion(version)) continue

      
      const allVersions = await getAllVersions(packageName)
      const lastVersion = allVersions
        .filter(v => isStableVersion(v) || isBranchCutPreminorVersion(v))
        .slice(-1)

      const entry = await buildChangelogEntry({
        pkg: packageName,
        version,
        fromTag: lastVersion ? `${packageName}@${lastVersion}` : ``,
        toTag: `HEAD`,
        date: dateFormat(new Date(), `yyyy-mm-dd`),
        gatsbyRelease:
          gatsbyVersion && gatsbyVersion.patch === 0
            ? `${gatsbyVersion.major}.${gatsbyVersion.minor}`
            : ``,
      })

      if (entry) {
        addChangelogEntries(packageName, entry)
        updatedChangelogs.push(changelogRelativePath(packageName))
      }
    } catch (error) {
      console.error(`package "${packageName}": ${error.stack}`)
    }
  }
  if (updatedChangelogs.length) {
    await execa(`git`, [`add`, ...updatedChangelogs])
  }

  function toPackageName(path) {
    const parts = path.split(/[\\/]+/)
    return parts[parts.length - 1] === `package.json` &&
      parts[parts.length - 3] === `packages`
      ? parts[parts.length - 2]
      : undefined
  }

  function resolvePackageVersion(packageName) {
    const packagePath = path.join(`packages`, packageName, `package.json`)
    return JSON.parse(fs.readFileSync(packagePath)).version
  }
}

exports.getAllPackageNames = getAllPackageNames
exports.regenerateChangelog = regenerateChangelog
exports.updateChangelog = updateChangelog
exports.onNewVersion = onNewVersion
exports.changelogRelativePath = changelogRelativePath
