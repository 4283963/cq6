import { ipcMain } from 'electron'
import { withDatabase, phonemeDao, blendshapeDao } from '../db'
import type { Phoneme, Blendshape, BlendshapeInput, PhonemeImportRow } from '../../../shared/types'

export function registerIpcHandlers(): void {
  ipcMain.handle('phonemes:getAll', async (): Promise<Phoneme[]> => {
    return withDatabase((db) => phonemeDao.getAll(db))
  })

  ipcMain.handle(
    'phonemes:create',
    async (
      _event,
      data: { symbol: string; description?: string }
    ): Promise<Phoneme> => {
      return withDatabase((db) => phonemeDao.create(db, data))
    }
  )

  ipcMain.handle(
    'phonemes:update',
    async (
      _event,
      id: number,
      data: { symbol?: string; description?: string }
    ): Promise<Phoneme> => {
      return withDatabase((db) => phonemeDao.update(db, id, data))
    }
  )

  ipcMain.handle('phonemes:remove', async (_event, id: number): Promise<void> => {
    return withDatabase((db) => phonemeDao.remove(db, id))
  })

  ipcMain.handle(
    'phonemes:importMapping',
    async (
      _event,
      rows: PhonemeImportRow[]
    ): Promise<Phoneme[]> => {
      return withDatabase((db) => {
        const created: Phoneme[] = []
        for (const row of rows) {
          let phoneme = phonemeDao.getBySymbol(db, row.symbol)
          if (phoneme) {
            phoneme = phonemeDao.update(db, phoneme.id, {
              description: row.description
            })
          } else {
            phoneme = phonemeDao.create(db, {
              symbol: row.symbol,
              description: row.description
            })
          }
          blendshapeDao.save(db, phoneme.id, row.blendshapes)
          created.push(phoneme)
        }
        return created
      })
    }
  )

  ipcMain.handle(
    'blendshapes:getByPhonemeId',
    async (_event, phonemeId: number): Promise<Blendshape[]> => {
      return withDatabase((db) => blendshapeDao.getByPhonemeId(db, phonemeId))
    }
  )

  ipcMain.handle(
    'blendshapes:save',
    async (
      _event,
      phonemeId: number,
      items: Array<{ id?: number; name: string; value: number }>
    ): Promise<void> => {
      return withDatabase((db) => blendshapeDao.save(db, phonemeId, items))
    }
  )

  ipcMain.handle('blendshapes:getAllNames', async (): Promise<string[]> => {
    return withDatabase((db) => blendshapeDao.getAllNames(db))
  })
}
