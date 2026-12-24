import { defineRouteMiddleware } from '@astrojs/starlight/route-data'

import { archiveTitle } from './data/archive-title'

export const onRequest = defineRouteMiddleware(({ locals }) => {
  const { entry, head, id, siteTitle } = locals.starlightRoute
  const title = archiveTitle(id, entry.data.title)

  if (title === entry.data.title) return

  for (const tag of head) {
    if (tag.tag === 'title') tag.content = `${title} | ${siteTitle}`

    if (tag.tag === 'meta' && tag.attrs?.property === 'og:title') tag.attrs.content = title
  }
})
