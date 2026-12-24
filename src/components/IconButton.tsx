type IconButtonProps = {
  label: string
  onClick: () => void
  children: React.ReactNode
  className?: string
}

export function IconButton({ label, onClick, children, className = '' }: IconButtonProps) {
  return (
    <button className={`icon-button ${className}`} type="button" aria-label={label} title={label} onClick={onClick}>
      {children}
    </button>
  )
}
