import type { Plugin } from 'vite'
import { fetchAllowedMedia } from '../src/lib/video/media-url.ts'

export function videoMediaPlugin(): Plugin {
  return {
    name: `video-media-proxy`,
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = req.url ?? ``
        if (!path.includes(`/video-media`)) {
          next()
          return
        }
        const url = new URL(path, `http://localhost`)
        if (!url.pathname.endsWith(`/video-media`)) {
          next()
          return
        }
        const response = await fetchAllowedMedia(url.searchParams.get(`url`))
        res.statusCode = response.status
        response.headers.forEach((value, key) => res.setHeader(key, value))
        res.end(new Uint8Array(await response.arrayBuffer()))
      })
    },
  }
}
