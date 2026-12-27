// The avatar editor: a big live preview, category tabs, style tiles and colour swatches.
import { useId, useState } from 'react'
import { Icon } from '../ui/icons'
import { Avatar } from './Avatar'
import {
  ACCESSORIES,
  BACKPACKS,
  cleanName,
  EYE_COLORS,
  EYE_STYLES,
  FACE_DETAILS,
  FACIAL_HAIR,
  GEAR_COLORS,
  HAIR_COLORS,
  HAIR_STYLES,
  HATS,
  MOUTHS,
  NAME_MAX_LENGTH,
  OUTFITS,
  randomAvatar,
  SKIN_TONES,
  type AvatarConfig,
} from './avatarOptions'
import './avatar.css'

export interface Look {
  name: string
  avatar: AvatarConfig
}

interface AvatarEditorProps {
  initial: Look
  nameLabel?: string
  saveLabel?: string
  onSave: (look: Look) => void
  onCancel?: () => void
}

type Field = keyof AvatarConfig
type Group =
  | { kind: 'styles'; label: string; field: Field; options: readonly string[]; framing: 'bust' | 'full' }
  | { kind: 'colors'; label: string; field: Field; options: readonly string[] }

const CATEGORIES: { id: string; label: string; groups: Group[] }[] = [
  {
    id: 'skin',
    label: 'Skin',
    groups: [
      { kind: 'colors', label: 'Skin tone', field: 'skin', options: SKIN_TONES },
      { kind: 'styles', label: 'Details', field: 'faceDetail', options: FACE_DETAILS, framing: 'bust' },
    ],
  },
  {
    id: 'hair',
    label: 'Hair',
    groups: [
      { kind: 'styles', label: 'Hairstyle', field: 'hairStyle', options: HAIR_STYLES, framing: 'bust' },
      { kind: 'colors', label: 'Hair colour', field: 'hairColor', options: HAIR_COLORS },
    ],
  },
  {
    id: 'face',
    label: 'Face',
    groups: [
      { kind: 'styles', label: 'Eyes', field: 'eyes', options: EYE_STYLES, framing: 'bust' },
      { kind: 'colors', label: 'Eye colour', field: 'eyeColor', options: EYE_COLORS },
      { kind: 'styles', label: 'Mouth', field: 'mouth', options: MOUTHS, framing: 'bust' },
      { kind: 'styles', label: 'Facial hair', field: 'facialHair', options: FACIAL_HAIR, framing: 'bust' },
    ],
  },
  {
    id: 'outfit',
    label: 'Outfit',
    groups: [
      { kind: 'styles', label: 'Clothes', field: 'outfit', options: OUTFITS, framing: 'full' },
      { kind: 'colors', label: 'Colour', field: 'outfitColor', options: GEAR_COLORS },
    ],
  },
  {
    id: 'hat',
    label: 'Hat',
    groups: [
      { kind: 'styles', label: 'Hat', field: 'hat', options: HATS, framing: 'bust' },
      { kind: 'colors', label: 'Colour', field: 'hatColor', options: GEAR_COLORS },
    ],
  },
  {
    id: 'gear',
    label: 'Gear',
    groups: [
      { kind: 'styles', label: 'Bag', field: 'backpack', options: BACKPACKS, framing: 'full' },
      { kind: 'colors', label: 'Bag colour', field: 'backpackColor', options: GEAR_COLORS },
      { kind: 'styles', label: 'Accessory', field: 'accessory', options: ACCESSORIES, framing: 'bust' },
    ],
  },
]

function optionLabel(value: string): string {
  if (value === 'none') return 'None'
  const text = value.replace(/-/g, ' ')
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function AvatarEditor({ initial, nameLabel = 'Explorer name', saveLabel = 'Save', onSave, onCancel }: AvatarEditorProps) {
  const [avatar, setAvatar] = useState(initial.avatar)
  const [name, setName] = useState(initial.name)
  const [tab, setTab] = useState(CATEGORIES[0].id)
  const baseId = useId()
  const category = CATEGORIES.find((c) => c.id === tab) ?? CATEGORIES[0]

  function set(field: Field, value: string) {
    setAvatar((current) => ({ ...current, [field]: value }))
  }

  function save() {
    onSave({ name: cleanName(name, initial.name), avatar })
  }

  return (
    <div className="avatar-editor">
      <div className="avatar-editor-preview">
        <Avatar avatar={avatar} className="avatar-editor-figure" title={`Preview of ${name || 'your explorer'}`} />
        <button type="button" className="icon-btn avatar-editor-random" onClick={() => setAvatar(randomAvatar())} aria-label="Randomise look">
          <Icon name="dice" />
        </button>
      </div>

      <label className="field">
        {nameLabel}
        <input
          className="input"
          value={name}
          maxLength={NAME_MAX_LENGTH}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => setName(event.target.value)}
        />
        <small className="field-help">Only shown on this device. Please don't use your full real name.</small>
      </label>

      <div className="avatar-tabs" role="tablist" aria-label="Customise">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            id={`${baseId}-tab-${c.id}`}
            aria-selected={c.id === tab}
            aria-controls={`${baseId}-panel`}
            className="avatar-tab"
            onClick={() => setTab(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="avatar-panel" role="tabpanel" id={`${baseId}-panel`} aria-labelledby={`${baseId}-tab-${tab}`}>
        {category.groups.map((group) => (
          <fieldset key={group.field} className="avatar-group">
            <legend>{group.label}</legend>
            {group.kind === 'colors' ? (
              <div className="swatches">
                {group.options.map((color, i) => (
                  <button
                    key={color}
                    type="button"
                    className="swatch"
                    style={{ background: color }}
                    aria-label={`${group.label} ${i + 1} of ${group.options.length}`}
                    aria-pressed={avatar[group.field] === color}
                    onClick={() => set(group.field, color)}
                  />
                ))}
              </div>
            ) : (
              <div className="style-options">
                {group.options.map((value) => (
                  <button
                    key={value}
                    type="button"
                    className="style-option"
                    aria-pressed={avatar[group.field] === value}
                    onClick={() => set(group.field, value)}
                  >
                    <Avatar avatar={{ ...avatar, [group.field]: value }} framing={group.framing} className="style-option-preview" />
                    <span>{optionLabel(value)}</span>
                  </button>
                ))}
              </div>
            )}
          </fieldset>
        ))}
      </div>

      <div className="avatar-editor-actions">
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
        <button type="button" className="btn btn-primary" onClick={save}>
          {saveLabel}
        </button>
      </div>
    </div>
  )
}
