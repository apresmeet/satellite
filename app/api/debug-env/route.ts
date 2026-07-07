// TEMPORARY diagnostic route — reveals only presence/length of each env var,
// never the actual value, so it's safe to commit and leave deployed briefly.
// Delete this file once the env var scoping issue is confirmed resolved.
export async function GET() {
  const check = (name: string) => {
    const val = process.env[name]
    return {
      present: val !== undefined,
      length: val ? val.length : 0,
      trimmedLength: val ? val.trim().length : 0,
    }
  }

  return Response.json({
    vercel_env: process.env.VERCEL_ENV ?? null, // 'production' | 'preview' | 'development'
    APM_SERVICE_URL: check('APM_SERVICE_URL'),
    APM_SERVICE_KEY: check('APM_SERVICE_KEY'),
    CRON_SECRET: check('CRON_SECRET'),
    ADMIN_KEY: check('ADMIN_KEY'),
  })
}
