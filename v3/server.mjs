process.env.FORMA_VERSION='3'
process.env.PORT ||= '4383'
await import('../v2/server.mjs')
