/** The v1 and v2 archives reuse the current page titles, so search results and tabs need the version. */
export const archiveTitle = (id: string, title: string): string => {
  const version = /^v[12](?=\/|$)/u.exec(id)?.[0]

  if (!version || title.endsWith(`${version} Archive`)) return title

  return `${title} (${version} docs)`
}
