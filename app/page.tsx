export const metadata = {
  title: 'APM Scheduler',
  description: 'Application Performance Monitoring Scheduler',
}

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-foreground">APM Scheduler</h1>
        <p className="text-lg text-muted-foreground">
          Scheduled HTTP dispatch to external endpoints via Vercel cron
        </p>
        <div className="pt-8 space-y-3 text-left max-w-md mx-auto">
          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="font-semibold text-foreground mb-2">Manual Trigger</h2>
            <p className="text-sm text-muted-foreground">
              POST /api/trigger with header <code className="bg-muted px-1">x-admin-key</code> to test dispatch
            </p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="font-semibold text-foreground mb-2">Vercel Cron</h2>
            <p className="text-sm text-muted-foreground">
              GET /api/cron/broadcast-620 runs on schedule (see vercel.json)
            </p>
          </div>
          <div className="bg-card border border-border rounded-lg p-4">
            <h2 className="font-semibold text-foreground mb-2">Logs</h2>
            <p className="text-sm text-muted-foreground">
              All dispatch results logged to console (visible in Vercel Runtime Logs)
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
