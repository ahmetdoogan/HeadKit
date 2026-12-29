// Language belongs to the interface. Keep player JSON independent of it.
const key = 'headkit.language'
const listeners = new Set()
const supported = value => value === 'tr' || value === 'en'

export function preferredLanguage(query, saved, browser) {
  if (supported(query)) return query
  if (supported(saved)) return saved
  return /^tr(?:-|$)/i.test(browser) ? 'tr' : 'en'
}

function initialLanguage() {
  let saved
  try { saved = globalThis.localStorage?.getItem(key) } catch {}
  const query = new URLSearchParams(globalThis.location?.search).get('lang')
  return preferredLanguage(query, saved, globalThis.navigator?.language)
}

export let lang = initialLanguage()
export const t = (tr, en) => lang === 'tr' ? tr : en

export function onLanguageChange(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function setLanguage(next) {
  if (!supported(next)) return
  try { globalThis.localStorage?.setItem(key, next) } catch {}
  // Keep shared links in sync without navigating or interrupting a render.
  if (globalThis.location?.search && globalThis.history) {
    const url = new URL(location.href)
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', next)
      try { history.replaceState(history.state, '', url) } catch {}
    }
  }
  if (lang === next) return
  lang = next
  for (const listener of listeners) listener(next)
}
