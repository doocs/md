export function normalizeBase(value = '/') {
  const trimmed = String(value || '/').trim()
  if (!trimmed || trimmed === '/')
    return '/'
  return `/${trimmed.replace(/^\/+|\/+$/g, '')}/`
}

export function withBase(path, base = '/') {
  const normalized = normalizeBase(base)
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//'))
    return path
  if (normalized === '/')
    return path
  if (path === '/')
    return normalized
  if (path.startsWith('/#'))
    return `${normalized}${path.slice(1)}`
  if (path === normalized.slice(0, -1) || path.startsWith(normalized))
    return path
  return `${normalized}${path.slice(1)}`
}
