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

export interface PhonemeImportRow {
  symbol: string
  description?: string
  blendshapes: Array<{ name: string; value: number }>
}
