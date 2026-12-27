import { useStore } from '../state/persist'
import { walletStore } from '../game/wallet'
import { Icon } from './icons'

export function HintChip() {
  const hints = useStore(walletStore)
  return (
    <span className="chip" aria-label={`${hints} ${hints === 1 ? 'hint' : 'hints'} in your wallet`}>
      <Icon name="hint" />
      <span aria-hidden="true">{hints}</span>
    </span>
  )
}
