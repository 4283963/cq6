import type { Phoneme } from '../../shared/types'

interface Props {
  phonemes: Phoneme[]
  selectedId: number | null
  onSelect: (phoneme: Phoneme) => void
  onAdd: () => void
  onRemove: (id: number) => void
}

export default function PhonemeList({ phonemes, selectedId, onSelect, onAdd, onRemove }: Props) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h2>音素列表</h2>
        <button className="btn btn-primary btn-sm" onClick={onAdd}>
          + 添加
        </button>
      </div>

      <ul className="phoneme-list">
        {phonemes.length === 0 && (
          <li className="empty-state" style={{ padding: 40 }}>
            暂无音素
          </li>
        )}
        {phonemes.map((p) => (
          <li
            key={p.id}
            className={`phoneme-item ${selectedId === p.id ? 'active' : ''}`}
            onClick={() => onSelect(p)}
          >
            <div>
              <div className="phoneme-symbol">{p.symbol}</div>
              {p.description && <div className="phoneme-description">{p.description}</div>}
            </div>
            <button
              className="phoneme-delete"
              onClick={(e) => {
                e.stopPropagation()
                onRemove(p.id)
              }}
              title="删除"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}
