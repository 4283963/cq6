import { useState } from 'react'

interface Props {
  onClose: () => void
  onComplete: () => void
}

const SAMPLE_JSON = `[
  {
    "symbol": "a",
    "description": "张嘴元音",
    "blendshapes": [
      { "name": "mouthOpen", "value": 0.8 },
      { "name": "jawOpen", "value": 0.6 }
    ]
  },
  {
    "symbol": "o",
    "description": "圆唇元音",
    "blendshapes": [
      { "name": "mouthRound", "value": 0.7 },
      { "name": "jawOpen", "value": 0.3 }
    ]
  },
  {
    "symbol": "e",
    "description": "扁唇元音",
    "blendshapes": [
      { "name": "mouthSmile", "value": 0.5 },
      { "name": "jawOpen", "value": 0.2 }
    ]
  }
]`

export default function ImportModal({ onClose, onComplete }: Props) {
  const [text, setText] = useState(SAMPLE_JSON)
  const [error, setError] = useState<string | null>(null)

  const handleImport = async () => {
    try {
      setError(null)
      const data = JSON.parse(text)

      if (!Array.isArray(data)) {
        throw new Error('根数据必须是数组')
      }

      for (const row of data) {
        if (!row.symbol || typeof row.symbol !== 'string') {
          throw new Error('每项必须包含 string 类型的 symbol 字段')
        }
        if (!Array.isArray(row.blendshapes)) {
          throw new Error(`音素 "${row.symbol}" 缺少 blendshapes 数组`)
        }
        for (const bs of row.blendshapes) {
          if (!bs.name || typeof bs.name !== 'string') {
            throw new Error(`音素 "${row.symbol}" 的 blendshape 缺少 name 字段`)
          }
          if (typeof bs.value !== 'number' || bs.value < 0 || bs.value > 1) {
            throw new Error(
              `音素 "${row.symbol}" 的 "${bs.name}" 值必须是 0 到 1 之间的数字`
            )
          }
        }
      }

      await window.api.phonemes.importMapping(data)
      onComplete()
    } catch (err) {
      setError((err as Error).message)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>📥 导入音素 & 表情基映射表</h3>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="modal-body">
          {error && <div className="error-message">❌ {error}</div>}

          <p style={{ fontSize: 13, color: '#475569', marginBottom: 10 }}>
            请粘贴 JSON 格式的映射数据（已存在的音素会被更新，不存在的会被创建）：
          </p>

          <textarea
            className="import-textarea"
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck={false}
          />

          <div className="import-hint">
            <strong>格式说明：</strong>数组中每项包含 <code>symbol</code>（音素符号）、
            <code>description</code>（可选描述）和 <code>blendshapes</code>
            （表情基数组，每项含 <code>name</code> 和 0~1 的 <code>value</code>）。
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn" onClick={onClose}>
            取消
          </button>
          <button className="btn btn-primary" onClick={handleImport}>
            开始导入
          </button>
        </div>
      </div>
    </div>
  )
}
