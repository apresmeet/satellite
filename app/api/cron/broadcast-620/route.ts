import { dispatch } from '@/lib/dispatchService'

export async function GET(request: Request) {
  // Verify Vercel's CRON_SECRET header
  const authHeader = request.headers.get('authorization')
  const expectedAuth = `Bearer ${(process.env.CRON_SECRET ?? '').trim()}`

  if (!authHeader || authHeader !== expectedAuth) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const result = await dispatch(
    (process.env.APM_SERVICE_URL ?? '').trim(),
    '620',
    'broadcast',
    'vercel',
    false
  )

  return new Response(JSON.stringify(result), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}
