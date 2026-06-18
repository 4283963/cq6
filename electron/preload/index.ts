import { contextBridge, ipcRenderer } from 'electron'
import type { Phoneme, Blendshape, BlendshapeInput, PhonemeImportRow } from '../../shared/types'

contextBridge.exposeInMainWorld('api', {
  phonemes: {
    getAll: (): Promise<Phoneme[]> => ipcRenderer.invoke('phonemes:getAll'),
    create: (data: { symbol: string; description?: string }): Promise<Phoneme> =>
      ipcRenderer.invoke('phonemes:create', data),
    update: (id: number, data: { symbol?: string; description?: string }): Promise<Phoneme> =>
      ipcRenderer.invoke('phonemes:update', id, data),
    remove: (id: number): Promise<void> => ipcRenderer.invoke('phonemes:remove', id),
    importMapping: (rows: PhonemeImportRow[]): Promise<Phoneme[]> =>
      ipcRenderer.invoke('phonemes:importMapping', rows)
  },
  blendshapes: {
    getByPhonemeId: (phonemeId: number): Promise<Blendshape[]> =>
      ipcRenderer.invoke('blendshapes:getByPhonemeId', phonemeId),
    save: (phonemeId: number, items: BlendshapeInput[]): Promise<void> =>
      ipcRenderer.invoke('blendshapes:save', phonemeId, items),
    getAllNames: (): Promise<string[]> => ipcRenderer.invoke('blendshapes:getAllNames')
  }
})
