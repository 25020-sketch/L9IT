import { cn } from '../../lib/utils.js';

const fieldBase =
  'w-full rounded-xl border bg-white text-sm text-navy-900 placeholder:text-navy-400 transition focus:ring-4 focus:outline-none';
const fieldState = (invalid) =>
  invalid
    ? 'border-lost/60 focus:border-lost focus:ring-lost/15'
    : 'border-navy-100 focus:border-brand-400 focus:ring-brand-100';

/** Text input with an optional leading icon (positioned with logical props → RTL-safe). */
export function Input({ icon: Icon, invalid, className, ...props }) {
  return (
    <div className={cn('relative', className)}>
      {Icon && (
        <Icon size={18} className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-navy-400" />
      )}
      <input
        aria-invalid={invalid || undefined}
        className={cn(fieldBase, fieldState(invalid), 'h-12', Icon ? 'ps-10 pe-3' : 'px-3')}
        {...props}
      />
    </div>
  );
}

export function Textarea({ invalid, className, ...props }) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(fieldBase, fieldState(invalid), 'min-h-32 resize-y px-3 py-3 leading-relaxed', className)}
      {...props}
    />
  );
}

export function Select({ invalid, className, children, ...props }) {
  return (
    <select
      aria-invalid={invalid || undefined}
      className={cn(fieldBase, fieldState(invalid), 'h-12 cursor-pointer px-3', className)}
      {...props}
    >
      {children}
    </select>
  );
}

/** Label + control + hint/error wrapper. Pass the control as children. */
export function FormField({ id, label, optional, hint, error, aside, children, className }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <div className="flex items-baseline justify-between gap-2">
          <label htmlFor={id} className="text-sm font-semibold text-navy-800">
            {label}
            {optional && <span className="ms-1.5 text-xs font-normal text-navy-400">({optional})</span>}
          </label>
          {aside && <span className="text-xs text-navy-400 tabular-nums">{aside}</span>}
        </div>
      )}
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-medium text-lost">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-xs text-navy-400">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
