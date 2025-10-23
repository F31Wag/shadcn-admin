/**
 * Vite Plugin for API Routes
 *
 * Handles /api/* routes in development mode
 */

import { Plugin } from 'vite'
import { POST as chatHandler } from './src/api/chat'
import { POST as uiGenHandler } from './src/api/ui-generate'

export function apiPlugin(): Plugin {
  return {
    name: 'vite-plugin-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const handler =
          req.url === '/api/chat' && req.method === 'POST'
            ? chatHandler
            : req.url === '/api/ui-generate' && req.method === 'POST'
              ? uiGenHandler
              : null

        if (handler) {
          try {
            // Create a Request object from the Node.js request
            const body = await new Promise<string>((resolve) => {
              let data = ''
              req.on('data', (chunk) => {
                data += chunk
              })
              req.on('end', () => {
                resolve(data)
              })
            })

            const request = new Request(`http://localhost${req.url}`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                ...Object.fromEntries(
                  Object.entries(req.headers).map(([key, value]) => [
                    key,
                    Array.isArray(value) ? value[0] : value || '',
                  ])
                ),
              },
              body,
            })

            const response = await handler(request)

            // Copy headers from Response to Node.js response
            response.headers.forEach((value, key) => {
              res.setHeader(key, value)
            })

            res.statusCode = response.status

            // Handle streaming response
            if (response.body) {
              const reader = response.body.getReader()
              const pump = async () => {
                const { done, value } = await reader.read()
                if (done) {
                  res.end()
                  return
                }
                res.write(value)
                pump()
              }
              await pump()
            } else {
              res.end()
            }

            return
          } catch (error) {
            console.error('API error:', error)
            res.statusCode = 500
            res.setHeader('Content-Type', 'application/json')
            res.end(
              JSON.stringify({
                error:
                  error instanceof Error ? error.message : 'Unknown error',
              })
            )
            return
          }
        }

        next()
      })
    },
  }
}
