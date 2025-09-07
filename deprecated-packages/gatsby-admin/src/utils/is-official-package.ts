
export default function isOfficialPackage(pkg: Record<string, any>): boolean {
  return (
    pkg.repository &&
    !pkg.name.startsWith(`@`) &&
    
    (pkg.repository.url === `https://github.com/gatsbyjs/gatsby` ||
      
      pkg.repository.url.startsWith(
        `https://github.com/gatsbyjs/gatsby/tree/master/packages/`
      ))
  )
}
