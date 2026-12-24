const archiveVersion = (id: string): string | undefined => /^v[12](?=\/|$)/u.exec(id)?.[0]

/** The v1 and v2 archives reuse the current page titles, so search results and tabs need the version. */
export const archiveTitle = (id: string, title: string): string => {
  const version = archiveVersion(id)

  if (!version || title.endsWith(`${version} Archive`)) return title

  return `${title} (${version} docs)`
}

const maxDescriptionLength = 160

/** TypeDoc described every reference page with the project name. The archived pages are frozen, so the text is set here. */
const archivedReferenceDescription = (id: string): string | undefined => {
  const match = /^v[12]\/api\/reference(?:\/([\w-]+)\/src)?$/u.exec(id)

  if (!match) return undefined

  return `Exported functions, types and constants of ${match[1] ? `@santi020k/eslint-config-${match[1]}` : 'every ESLint Config Basic package'}.`
}

/** Archived pages repeat the current descriptions. Search engines cut long ones, so the version comes first. */
export const archiveDescription = (id: string, description: string): string => {
  const version = archiveVersion(id)

  if (!version || description.includes(version)) return description

  const text = `Archived ${version} documentation: ${archivedReferenceDescription(id) ?? description}`

  if (text.length <= maxDescriptionLength) return text

  return `${text.slice(0, maxDescriptionLength - 1).replace(/\W*\s\S*$/u, '')}…`
}
