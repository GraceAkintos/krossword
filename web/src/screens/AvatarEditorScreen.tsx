import { AvatarEditor } from '../avatar/AvatarEditor'
import { navigate } from '../app/router'
import { useStore } from '../state/persist'
import { profileStore } from '../state/profile'
import { TopBar } from '../ui/TopBar'

export default function AvatarEditorScreen({ who }: { who: 'player' | 'rival' }) {
  const profile = useStore(profileStore)
  const back = () => navigate({ name: 'profile' })
  return (
    <main className="screen screen-surface">
      <TopBar title={who === 'player' ? 'Your explorer' : 'Pass-and-play rival'} back={{ name: 'profile' }} />
      <div className="screen-content">
        <AvatarEditor
          key={who}
          initial={profile[who]}
          nameLabel={who === 'player' ? 'Explorer name' : 'Rival name'}
          onCancel={back}
          onSave={(look) => {
            profileStore.set({ ...profile, [who]: look })
            back()
          }}
        />
      </div>
    </main>
  )
}
