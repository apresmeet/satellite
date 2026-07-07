export type DispatchOutcome = 'success' | 'timeout' | 'error'

export interface DispatchResult {
  identifier: string
  service: string
  caller: string
  fired_at: string
  http_status?: number
  response_body?: string
  duration_ms: number
  outcome: DispatchOutcome
  error?: string
}

/**
 * Core dispatch function with ~8 second timeout.
 * Treats 202 or post-timeout success as success outcome.
 * Logs result to console (visible in Vercel Runtime Logs), never throws uncaught.
 */
export async function dispatch(
  url: string,
  identifier: string,
  service: string,
  caller: string,
  dryRun: boolean = false
): Promise<DispatchResult> {
  const firedAt = new Date().toISOString()
  const startTime = performance.now()

  const result: Partial<DispatchResult> = {
    identifier,
    service,
    caller,
    fired_at: firedAt,
  }

  try {
    // Attempt fetch with 8 second timeout
    let timedOut = false
    const abortController = new AbortController()
    const timeoutId = setTimeout(() => {
      timedOut = true
      abortController.abort()
    }, 8000)

    let response: Response | undefined
    let responseText = ''

    try {
      // Trim defensively — env vars pasted via a dashboard UI commonly pick
      // up trailing whitespace/newlines that are invisible in the editor but
      // make fetch() throw "Failed to parse URL" or break exact-match auth.
      response = await fetch(url.trim(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-APM-Service-Key': (process.env.APM_SERVICE_KEY ?? '').trim(),
        },
        body: JSON.stringify({
          service,
          caller,
          identifier,
          dry_run: dryRun,
        }),
        signal: abortController.signal,
      })

      responseText = await response.text()
      clearTimeout(timeoutId)
    } catch (err) {
      clearTimeout(timeoutId)
      if (timedOut) {
        // Treat timeout as success (fire-and-forget)
        const duration = Math.round(performance.now() - startTime)
        result.duration_ms = duration
        result.outcome = 'success'
        result.http_status = 999 // Special code for timeout
        result.response_body = 'Timeout (treated as success)'

        const finalResult = result as DispatchResult
        console.log('[APM]', JSON.stringify(finalResult))
        return finalResult
      }

      throw err
    }

    const duration = Math.round(performance.now() - startTime)
    result.duration_ms = duration

    // 202 Accepted is success
    if (response && response.status === 202) {
      result.outcome = 'success'
      result.http_status = response.status
      result.response_body = responseText.substring(0, 500)

      const finalResult = result as DispatchResult
      console.log('[APM]', JSON.stringify(finalResult))
      return finalResult
    }

    // 4xx errors are treated as real errors
    if (response && response.status >= 400 && response.status < 500) {
      result.outcome = 'error'
      result.http_status = response.status
      result.response_body = responseText.substring(0, 500)
      result.error = `HTTP ${response.status}`

      const finalResult = result as DispatchResult
      console.log('[APM]', JSON.stringify(finalResult))
      return finalResult
    }

    // Other 2xx success
    result.outcome = 'success'
    result.http_status = response?.status
    result.response_body = responseText.substring(0, 500)

    const finalResult = result as DispatchResult
    console.log('[APM]', JSON.stringify(finalResult))
    return finalResult
  } catch (err) {
    const duration = Math.round(performance.now() - startTime)
    result.duration_ms = duration
    result.outcome = 'error'
    result.error = err instanceof Error ? err.message : String(err)

    const finalResult = result as DispatchResult
    console.log('[APM]', JSON.stringify(finalResult))
    return finalResult
  }
}
