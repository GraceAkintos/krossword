import { PICTURES } from './pictureArt'

export function Picture({ id, className, label }: { id: string; className?: string; label?: string }) {
  return (
    <svg className={className} viewBox="0 0 100 100" role="img" aria-label={label ?? 'Picture clue'}>
      {PICTURES[id]}
    </svg>
  )
}
