import type { Phoneme, Blendshape, BlendshapeInput, PhonemeImportRow } from '../../shared/types'

export type { Phoneme, Blendshape, BlendshapeInput, PhonemeImportRow }

declare global {
  interface Window {
    api: {
      phonemes: {
        getAll: () => Promise<Phoneme[]>
        create: (data: { symbol: string; description?: string }) => Promise<Phoneme>
        update: (id: number, data: { symbol?: string; description?: string }) => Promise<Phoneme>
        remove: (id: number) => Promise<void>
        importMapping: (rows: PhonemeImportRow[]) => Promise<Phoneme[]>
        onImportProgress: (cb: (progress: { processed: number; total: number }) => void) => () => void
      }
      blendshapes: {
        getByPhonemeId: (phonemeId: number) => Promise<Blendshape[]>
        save: (phonemeId: number, items: BlendshapeInput[]) => Promise<void>
        getAllNames: () => Promise<string[]>
      }
    }
  }
}

export {}
