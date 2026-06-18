import { contextBridge, ipcRenderer } from 'electron'
import type { Phoneme, Blendshape, BlendshapeInput, PhonemeImportRow } from '../../shared/types'

export interface ImportProgress {
  processed: number
  total: number
}

contextBridge.exposeInMainWorld('api', {
  phonemes: {
    getAll: (): Promise<Phoneme[]> => ipcRenderer.invoke('phonemes:getAll'),
    create: (data: { symbol: string; description?: string }): Promise<Phoneme> =>
      ipcRenderer.invoke('phonemes:create', data),
    update: (id: number, data: { symbol?: string; description?: string }): Promise<Phoneme> =>
      ipcRenderer.invoke('phonemes:update', id, data),
    remove: (id: number): Promise<void> => ipcRenderer.invoke('phonemes:remove', id),
    importMapping: (rows: PhonemeImportRow[]): Promise<Phoneme[]> =>
      ipcRenderer.invoke('phonemes:importMapping', rows),
    onImportProgress: (cb: (progress: ImportProgress) => void): (() => void) => {
      const listener = (_event: unknown, progress: ImportProgress) => cb(progress)
      ipcRenderer.on('phonemes:importMapping:progress', listener)
      return () => ipcRenderer.removeListener('phonemes:importMapping:progress', listener)
    }
  },
  blendshapes: {
    getByPhonemeId: (phonemeId: number): Promise<Blendshape[]> =>
      ipcRenderer.invoke('blendshapes:getByPhonemeId', phonemeId),
    save: (phonemeId: number, items: BlendshapeInput[]): Promise<void> =>
      ipcRenderer.invoke('blendshapes:save', phonemeId, items),
    getAllNames: (): Promise<string[]> => ipcRenderer.invoke('blendshapes:getAllNames')
  }
})
