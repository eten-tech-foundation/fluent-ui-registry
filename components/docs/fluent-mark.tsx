export function FluentMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden='true' className={className} fill='none' viewBox='0 0 20 16'>
      <path
        d='M7 2h12M4.5 8h10M2 14h5'
        stroke='currentColor'
        strokeLinecap='round'
        strokeWidth={3.2}
      />
    </svg>
  );
}
