import { ipcMain, IpcMainInvokeEvent } from 'electron'
import { withDatabase, phonemeDao, blendshapeDao, getDatabase, saveDatabase } from '../db'
import type { Phoneme, Blendshape, BlendshapeInput, PhonemeImportRow } from '../../../shared/types'

const BATCH_SIZE = 50

function yieldEventLoop(): Promise<void> {
  return new Promise((resolve) => setImmediate(resolve))
}

async function processImportInBatches(
  rows: PhonemeImportRow[],
  onProgress: (processed: number, total: number) => void
): Promise<Phoneme[]> {
  const db = await getDatabase()
  const total = rows.length
  const results: Phoneme[] = []

  for (let i = 0; i < total; i += BATCH_SIZE) {
    const end = Math.min(i + BATCH_SIZE, total)
    const batch = rows.slice(i, end)
    const batchResult = phonemeDao.importBatch(db, batch)
    results.push(...batchResult)
    saveDatabase()

    onProgress(end, total)
    await yieldEventLoop()
  }

  return results
}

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
      event: IpcMainInvokeEvent,
      rows: PhonemeImportRow[]
    ): Promise<Phoneme[]> => {
      const webContents = event.sender
      return processImportInBatches(rows, (processed, total) => {
        if (!webContents.isDestroyed()) {
          webContents.send('phonemes:importMapping:progress', { processed, total })
        }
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
      items: BlendshapeInput[]
    ): Promise<void> => {
      return withDatabase((db) => blendshapeDao.save(db, phonemeId, items))
    }
  )

  ipcMain.handle('blendshapes:getAllNames', async (): Promise<string[]> => {
    return withDatabase((db) => blendshapeDao.getAllNames(db))
  })
}
