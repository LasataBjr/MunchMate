import { getInitials } from '../../utils/getInitials'

const sizes = {
  md: 'h-10 w-10 text-sm',
  lg: 'h-16 w-16 text-xl',
}

export default function Avatar({ name, size = 'md' }: { name: string; size?: keyof typeof sizes }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-brand-red font-bold text-white ${sizes[size]}`}
    >
      {getInitials(name)}
    </span>
  )
}