import { defineRouteMiddleware } from '@astrojs/starlight/route-data'

import { archiveDescription, archiveTitle } from './data/archive-title'

// Starlight announces every page as an article, in a language without a region. These are reference
// pages with no publication date, and social readers expect a full locale.
const socialMetadata = new Map([
  ['og:locale', 'en_US'],
  ['og:type', 'website']
])

export const onRequest = defineRouteMiddleware(({ locals }) => {
  const { entry, head, id, siteTitle } = locals.starlightRoute
  const title = archiveTitle(id, entry.data.title)
  const isArchivePage = title !== entry.data.title

  for (const tag of head) {
    if (tag.tag === 'title' && isArchivePage) tag.content = `${title} | ${siteTitle}`

    if (tag.tag !== 'meta' || !tag.attrs) continue

    const property = String(tag.attrs.property)
    const content = socialMetadata.get(property)

    if (content) tag.attrs.content = content

    if (property === 'og:title' && isArchivePage) tag.attrs.content = title

    if (property === 'og:description' || tag.attrs.name === 'description') tag.attrs.content = archiveDescription(id, String(tag.attrs.content))
  }
})
