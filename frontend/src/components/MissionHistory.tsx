import { formatDate, missionHistory } from '../lib/history'
import type { MissionStep } from '../lib/types'
import { Card } from './ui'

// Journal de la mission : chaque étape déclarée, avec sa date et son commentaire
export default function MissionHistory({ steps }: { steps?: MissionStep[] }) {
  const events = missionHistory(steps)
  return (
    <Card>
      <h2 className="text-lg font-bold">Historique de la mission</h2>
      {events.length === 0 ? (
        <p className="mt-2 text-sm text-ink/60">Aucune étape enregistrée pour l’instant.</p>
      ) : (
        <ol className="mt-3 space-y-3 border-l-2 border-brand-100 pl-4">
          {events.map((e) => (
            <li key={e.key} className="relative">
              <span aria-hidden className="absolute -left-[1.4rem] top-1.5 h-3 w-3 rounded-full bg-brand-600" />
              <p className="font-semibold">{e.label}</p>
              {e.date && <p className="text-xs text-ink/60"><time dateTime={e.date}>{formatDate(e.date)}</time></p>}
              {e.note && <p className="mt-1 text-sm">{e.note}</p>}
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}
