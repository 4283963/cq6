import { useState, useEffect } from 'react'
import type { Phoneme, Blendshape, BlendshapeInput } from '../../shared/types'

interface Props {
  phoneme: Phoneme
  blendshapes: Blendshape[]
  onUpdatePhoneme: (data: { symbol?: string; description?: string }) => void
  onSave: (items: BlendshapeInput[]) => void
}

export default function ConfigPanel({ phoneme, blendshapes, onUpdatePhoneme, onSave }: Props) {
  const [symbol, setSymbol] = useState(phoneme.symbol)
  const [description, setDescription] = useState(phoneme.description ?? '')
  const [items, setItems] = useState<BlendshapeInput[]>([])
  const [newName, setNewName] = useState('')

  useEffect(() => {
    setSymbol(phoneme.symbol)
    setDescription(phoneme.description ?? '')
  }, [phoneme.id, phoneme.symbol, phoneme.description])

  useEffect(() => {
    setItems(
      blendshapes.map((b) => ({
        id: b.id,
        name: b.name,
        value: b.value
      }))
    )
  }, [blendshapes])

  const handleSymbolBlur = () => {
    if (symbol.trim() && symbol !== phoneme.symbol) {
      onUpdatePhoneme({ symbol: symbol.trim() })
    } else {
      setSymbol(phoneme.symbol)
    }
  }

  const handleDescriptionBlur = () => {
    if (description !== (phoneme.description ?? '')) {
      onUpdatePhoneme({ description: description || undefined })
    }
  }

  const updateValue = (index: number, value: number) => {
    const clamped = Math.max(0, Math.min(1, value))
    setItems(items.map((it, i) => (i === index ? { ...it, value: clamped } : it)))
  }

  const updateName = (index: number, name: string) => {
    setItems(items.map((it, i) => (i === index ? { ...it, name } : it)))
  }

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const addItem = () => {
    const name = newName.trim()
    if (!name) return
    if (items.some((it) => it.name === name)) {
      alert('该表情基名称已存在')
      return
    }
    setItems([...items, { name, value: 0 }])
    setNewName('')
  }

  const adjustAll = (factor: number) => {
    if (items.length === 0) return
    setItems(
      items.map((it) => ({
        ...it,
        value: Math.max(0, Math.min(1, Math.round((it.value * factor) * 100) / 100))
      }))
    )
  }

  const handleSave = () => {
    const invalid = items.filter((it) => !it.name.trim())
    if (invalid.length > 0) {
      alert('存在未填写名称的表情基')
      return
    }
    const duplicates = new Set(items.map((it) => it.name))
    if (duplicates.size !== items.length) {
      alert('存在重复的表情基名称')
      return
    }
    onSave(items)
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <div className="symbol-edit">
            <span className="panel-subtitle">音素符号：</span>
            <input
              className="symbol-input"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              onBlur={handleSymbolBlur}
              maxLength={10}
            />
          </div>
          <div className="panel-subtitle" style={{ marginTop: 8 }}>
            ID: {phoneme.id} · 创建于 {phoneme.created_at.split('T')[0]}
          </div>
        </div>
      </div>

      <input
        className="description-input"
        placeholder="音素描述（例如：张嘴元音 a）"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        onBlur={handleDescriptionBlur}
      />

      <div className="blendshape-section-title" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span>面部肌肉系数配置（Blendshapes） · 共 {items.length} 项</span>
        <span style={{ display: 'flex', gap: 6 }}>
          <button
            className="btn btn-sm"
            onClick={() => adjustAll(0.9)}
            disabled={items.length === 0}
            title="所有系数统一调低 10%"
          >
            −10%
          </button>
          <button
            className="btn btn-sm"
            onClick={() => adjustAll(1.1)}
            disabled={items.length === 0}
            title="所有系数统一调高 10%"
          >
            +10%
          </button>
        </span>
      </div>

      {items.length === 0 && (
        <div className="empty-state" style={{ padding: 40, background: '#fff', borderRadius: 8 }}>
          暂无配置，请添加表情基
        </div>
      )}

      <div className="blendshape-grid">
        {items.map((item, index) => (
          <div className="blendshape-card" key={index}>
            <div className="blendshape-card-header">
              <input
                className="blendshape-name-input"
                value={item.name}
                onChange={(e) => updateName(index, e.target.value)}
                placeholder="表情基名称"
              />
              <button
                className="blendshape-remove"
                onClick={() => removeItem(index)}
                title="删除"
              >
                ×
              </button>
            </div>
            <div className="slider-row">
              <input
                type="range"
                className="slider"
                min={0}
                max={1}
                step={0.01}
                value={item.value}
                onChange={(e) => updateValue(index, parseFloat(e.target.value))}
              />
              <input
                type="number"
                className="value-display"
                min={0}
                max={1}
                step={0.01}
                value={item.value.toFixed(2)}
                onChange={(e) => updateValue(index, parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="add-blendshape">
        <input
          placeholder="添加新表情基名称，例如：mouthOpen, jawOpen, browInnerUp..."
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addItem()}
        />
        <button className="btn btn-primary" onClick={addItem}>
          + 添加
        </button>
      </div>

      <div className="save-section">
        <button className="btn btn-primary" onClick={handleSave}>
          💾 保存所有更改
        </button>
      </div>
    </div>
  )
}
