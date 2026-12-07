import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function Button({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`rounded-xl bg-brand-600 px-5 py-2.5 font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50 ${className}`}
      {...props}
    />
  )
}

export function Alert({ children }: { children: ReactNode }) {
  return <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{children}</div>
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-brand-100 bg-white p-5 shadow-sm ${className}`}>{children}</div>
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <div className="mt-1 [&>input]:w-full [&>select]:w-full [&>textarea]:w-full [&>input]:rounded-xl [&>select]:rounded-xl [&>textarea]:rounded-xl [&>input]:border [&>select]:border [&>textarea]:border [&>input]:border-brand-100 [&>select]:border-brand-100 [&>textarea]:border-brand-100 [&>input]:bg-white [&>select]:bg-white [&>textarea]:bg-white [&>input]:px-3 [&>select]:px-3 [&>textarea]:px-3 [&>input]:py-2 [&>select]:py-2 [&>textarea]:py-2">{children}</div>
    </label>
  )
}
