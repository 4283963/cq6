export interface Phoneme {
  id: number
  symbol: string
  description: string | null
  created_at: string
  updated_at: string
}

export interface Blendshape {
  id: number
  phoneme_id: number
  name: string
  value: number
  created_at: string
  updated_at: string
}

export interface BlendshapeInput {
  id?: number
  name: string
  value: number
}

declare global {
  interface Window {
    api: {
      phonemes: {
        getAll: () => Promise<Phoneme[]>
        create: (data: { symbol: string; description?: string }) => Promise<Phoneme>
        update: (id: number, data: { symbol?: string; description?: string }) => Promise<Phoneme>
        remove: (id: number) => Promise<void>
        importMapping: (
          rows: Array<{
            symbol: string
            description?: string
            blendshapes: Array<{ name: string; value: number }>
          }>
        ) => Promise<Phoneme[]>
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
