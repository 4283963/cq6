import { useState, useEffect, useCallback } from 'react'
import type { Phoneme, Blendshape, BlendshapeInput } from '../shared/types'
import PhonemeList from './components/PhonemeList'
import ConfigPanel from './components/ConfigPanel'
import ImportModal from './components/ImportModal'

function App() {
  const [phonemes, setPhonemes] = useState<Phoneme[]>([])
  const [selectedPhoneme, setSelectedPhoneme] = useState<Phoneme | null>(null)
  const [blendshapes, setBlendshapes] = useState<Blendshape[]>([])
  const [showImport, setShowImport] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const loadPhonemes = useCallback(async () => {
    const list = await window.api.phonemes.getAll()
    setPhonemes(list)
    if (list.length > 0 && !selectedPhoneme) {
      setSelectedPhoneme(list[0])
    }
  }, [selectedPhoneme])

  const loadBlendshapes = useCallback(async (phonemeId: number) => {
    const list = await window.api.blendshapes.getByPhonemeId(phonemeId)
    setBlendshapes(list)
  }, [])

  useEffect(() => {
    loadPhonemes()
  }, [loadPhonemes])

  useEffect(() => {
    if (selectedPhoneme) {
      loadBlendshapes(selectedPhoneme.id)
    } else {
      setBlendshapes([])
    }
  }, [selectedPhoneme, loadBlendshapes])

  const showToast = (message: string) => {
    setToast(message)
    setTimeout(() => setToast(null), 2500)
  }

  const handleAddPhoneme = async () => {
    const symbol = prompt('请输入音素符号（如 a, o, e）:')
    if (!symbol) return
    try {
      const newItem = await window.api.phonemes.create({ symbol: symbol.trim() })
      setPhonemes([...phonemes, newItem])
      setSelectedPhoneme(newItem)
      showToast('音素已添加')
    } catch (error) {
      alert('添加失败：' + (error as Error).message)
    }
  }

  const handleRemovePhoneme = async (id: number) => {
    if (!confirm('确定删除此音素及其所有配置吗？')) return
    try {
      await window.api.phonemes.remove(id)
      const remaining = phonemes.filter((p) => p.id !== id)
      setPhonemes(remaining)
      if (selectedPhoneme?.id === id) {
        setSelectedPhoneme(remaining.length > 0 ? remaining[0] : null)
      }
      showToast('已删除')
    } catch (error) {
      alert('删除失败：' + (error as Error).message)
    }
  }

  const handleUpdatePhoneme = async (data: { symbol?: string; description?: string }) => {
    if (!selectedPhoneme) return
    try {
      const updated = await window.api.phonemes.update(selectedPhoneme.id, data)
      setPhonemes(phonemes.map((p) => (p.id === updated.id ? updated : p)))
      setSelectedPhoneme(updated)
    } catch (error) {
      alert('更新失败：' + (error as Error).message)
    }
  }

  const handleSaveBlendshapes = async (items: BlendshapeInput[]) => {
    if (!selectedPhoneme) return
    try {
      await window.api.blendshapes.save(selectedPhoneme.id, items)
      await loadBlendshapes(selectedPhoneme.id)
      showToast('保存成功')
    } catch (error) {
      alert('保存失败：' + (error as Error).message)
    }
  }

  const handleImportComplete = async () => {
    setShowImport(false)
    await loadPhonemes()
    showToast('导入成功')
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎭 虚拟主播表情 & 嘴型配置管理</h1>
        <div className="header-actions">
          <button className="btn" onClick={() => setShowImport(true)}>
            📥 导入映射表
          </button>
        </div>
      </header>

      <div className="app-body">
        <PhonemeList
          phonemes={phonemes}
          selectedId={selectedPhoneme?.id ?? null}
          onSelect={setSelectedPhoneme}
          onAdd={handleAddPhoneme}
          onRemove={handleRemovePhoneme}
        />

        <main className="main-content">
          {selectedPhoneme ? (
            <ConfigPanel
              phoneme={selectedPhoneme}
              blendshapes={blendshapes}
              onUpdatePhoneme={handleUpdatePhoneme}
              onSave={handleSaveBlendshapes}
            />
          ) : (
            <div className="empty-state">← 请选择或添加一个音素开始配置</div>
          )}
        </main>
      </div>

      {showImport && (
        <ImportModal
          onClose={() => setShowImport(false)}
          onComplete={handleImportComplete}
        />
      )}

      {toast && <div className="success-toast">{toast}</div>}
    </div>
  )
}

export default App
