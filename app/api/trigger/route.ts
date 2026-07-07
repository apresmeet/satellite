import { dispatch } from '@/lib/dispatchService'

export async function POST(request: Request) {
  // Verify x-admin-key header
  const adminKey = request.headers.get('x-admin-key')
  const expectedKey = (process.env.ADMIN_KEY ?? '').trim()

  if (!adminKey || !expectedKey || adminKey !== expectedKey) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { 
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const body = await request.json()
    const { service, identifier, dryRun = false } = body

    if (!service || !identifier) {
      return new Response(
        JSON.stringify({ error: 'Missing service or identifier' }),
        {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }
      )
    }

    const result = await dispatch(
      (process.env.APM_SERVICE_URL ?? '').trim(),
      identifier,
      service,
      'manual-test',
      dryRun
    )

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    )
  }
}
