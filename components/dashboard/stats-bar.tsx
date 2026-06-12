// ── StatsBar ──────────────────────────────────────────────────────────────────
// Thin platform-level stats strip below the navbar on the dashboard.
// Replace hardcoded values with API data once GET /api/stats is available.

const PLATFORM_STATS = [
  { label: 'Total papers', value: '1,289' },
  { label: 'Subjects',     value: '58'    },
  { label: 'AI solutions', value: '4.2k'  },
  { label: 'Contributors', value: '143'   },
]

export function StatsBar() {
  return (
    <div className="border-b border-border bg-muted/30">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-2.5 sm:px-8">
        {PLATFORM_STATS.map((stat) => (
          <div key={stat.label} className="flex items-center gap-2">
            <span className="text-sm font-semibold text-foreground">{stat.value}</span>
            <span className="text-xs text-muted-foreground">{stat.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
