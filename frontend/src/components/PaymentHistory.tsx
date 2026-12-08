import { paymentPath } from '../lib/history'
import type { PaymentStatus } from '../lib/types'

// Parcours du paiement : étapes franchies, étape actuelle, étapes à venir
export default function PaymentHistory({ status }: { status: PaymentStatus }) {
  return (
    <div>
      <h3 className="text-sm font-bold">Historique du paiement</h3>
      <ol className="mt-2 space-y-1">
        {paymentPath(status).map((s) => (
          <li key={s.status} className="flex items-center gap-3 text-sm" aria-current={s.state === 'current' ? 'step' : undefined}>
            <span aria-hidden className={`grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold ${s.state === 'done' ? 'bg-brand-600 text-white' : s.state === 'current' ? 'border-4 border-brand-600 bg-white' : 'border-2 border-ink/30'}`}>{s.state === 'done' ? '✓' : ''}</span>
            <span className={s.state === 'current' ? 'font-bold' : s.state === 'todo' ? 'text-ink/60' : ''}>{s.label}</span>
            {s.state === 'current' && <span className="ml-auto text-xs font-semibold text-brand-600">actuel</span>}
          </li>
        ))}
      </ol>
    </div>
  )
}
