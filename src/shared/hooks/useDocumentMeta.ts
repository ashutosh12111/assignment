import { useEffect } from 'react'

interface MetaOptions {
  title: string
  description: string
  og?: {
    title?: string
    description?: string
    type?: string
    url?: string
  }
}

function ensureMeta(selector: string, create: () => HTMLMetaElement) {
  const existing = document.head.querySelector<HTMLMetaElement>(selector)
  if (existing) {
    return existing
  }

  const element = create()
  document.head.appendChild(element)
  return element
}

export function useDocumentMeta({ title, description, og }: MetaOptions) {
  useEffect(() => {
    document.title = title

    const descriptionTag = ensureMeta('meta[name="description"]', () => {
      const element = document.createElement('meta')
      element.name = 'description'
      return element
    })
    descriptionTag.content = description

    if (og) {
      const ogEntries = {
        title: og.title ?? title,
        description: og.description ?? description,
        type: og.type ?? 'website',
        url: og.url ?? window.location.href,
      }

      Object.entries(ogEntries).forEach(([property, content]) => {
        const tag = ensureMeta(`meta[property="og:${property}"]`, () => {
          const element = document.createElement('meta')
          element.setAttribute('property', `og:${property}`)
          return element
        })
        tag.content = content
      })
    }
  }, [description, og, title])
}
