export default function FieldError({ children, className = '' }) {
  return (
    <p className={`field-error ${className}`} role="alert">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M8 2.2 14.4 13.3a.6.6 0 0 1-.52.9H2.12a.6.6 0 0 1-.52-.9L8 2.2Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
        <path d="M8 6.6v3.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="8" cy="11.7" r=".75" fill="currentColor" />
      </svg>
      <span>{children}</span>
    </p>
  )
}