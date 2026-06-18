import type { Database } from 'sql.js'
import type { Phoneme, Blendshape } from '../../../shared/types'

export type { Phoneme, Blendshape }

function rowToPhoneme(row: Record<string, any>): Phoneme {
  return {
    id: row.id as number,
    symbol: row.symbol as string,
    description: row.description as string | null,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string
  }
}

function rowToBlendshape(row: Record<string, any>): Blendshape {
  return {
    id: row.id as number,
    phoneme_id: row.phoneme_id as number,
    name: row.name as string,
    value: row.value as number,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string
  }
}

export const phonemeDao = {
  getAll(db: Database): Phoneme[] {
    const stmt = db.prepare('SELECT id, symbol, description, created_at, updated_at FROM phonemes ORDER BY id ASC')
    const results: Phoneme[] = []
    while (stmt.step()) {
      results.push(rowToPhoneme(stmt.getAsObject()))
    }
    stmt.free()
    return results
  },

  create(db: Database, data: { symbol: string; description?: string }): Phoneme {
    db.run(
      'INSERT INTO phonemes (symbol, description) VALUES (?, ?)',
      [data.symbol, data.description ?? null]
    )
    const id = (db as any).lastInsertRowid as number
    const stmt = db.prepare(
      'SELECT id, symbol, description, created_at, updated_at FROM phonemes WHERE id = ?'
    )
    stmt.bind([id])
    stmt.step()
    const result = rowToPhoneme(stmt.getAsObject())
    stmt.free()
    return result
  },

  update(db: Database, id: number, data: { symbol?: string; description?: string }): Phoneme {
    const fields: string[] = []
    const params: any[] = []

    if (data.symbol !== undefined) {
      fields.push('symbol = ?')
      params.push(data.symbol)
    }
    if (data.description !== undefined) {
      fields.push('description = ?')
      params.push(data.description)
    }
    fields.push('updated_at = CURRENT_TIMESTAMP')
    params.push(id)

    db.run(`UPDATE phonemes SET ${fields.join(', ')} WHERE id = ?`, params)

    const stmt = db.prepare(
      'SELECT id, symbol, description, created_at, updated_at FROM phonemes WHERE id = ?'
    )
    stmt.bind([id])
    stmt.step()
    const result = rowToPhoneme(stmt.getAsObject())
    stmt.free()
    return result
  },

  remove(db: Database, id: number): void {
    db.run('DELETE FROM phonemes WHERE id = ?', [id])
  },

  getBySymbol(db: Database, symbol: string): Phoneme | null {
    const stmt = db.prepare(
      'SELECT id, symbol, description, created_at, updated_at FROM phonemes WHERE symbol = ?'
    )
    stmt.bind([symbol])
    let result: Phoneme | null = null
    if (stmt.step()) {
      result = rowToPhoneme(stmt.getAsObject())
    }
    stmt.free()
    return result
  },

  importBatch(
    db: Database,
    rows: Array<{ symbol: string; description?: string; blendshapes: Array<{ name: string; value: number }> }>
  ): Phoneme[] {
    const created: Phoneme[] = []
    db.run('BEGIN TRANSACTION')
    try {
      for (const row of rows) {
        let phoneme = phonemeDao.getBySymbol(db, row.symbol)
        if (phoneme) {
          phoneme = phonemeDao.update(db, phoneme.id, { description: row.description })
        } else {
          phoneme = phonemeDao.create(db, { symbol: row.symbol, description: row.description })
        }
        blendshapeDao.saveNoTransaction(db, phoneme.id, row.blendshapes)
        created.push(phoneme)
      }
      db.run('COMMIT')
    } catch (err) {
      db.run('ROLLBACK')
      throw err
    }
    return created
  }
}

export const blendshapeDao = {
  getByPhonemeId(db: Database, phonemeId: number): Blendshape[] {
    const stmt = db.prepare(
      'SELECT id, phoneme_id, name, value, created_at, updated_at FROM blendshapes WHERE phoneme_id = ? ORDER BY name ASC'
    )
    stmt.bind([phonemeId])
    const results: Blendshape[] = []
    while (stmt.step()) {
      results.push(rowToBlendshape(stmt.getAsObject()))
    }
    stmt.free()
    return results
  },

  getAllNames(db: Database): string[] {
    const stmt = db.prepare('SELECT DISTINCT name FROM blendshapes ORDER BY name ASC')
    const results: string[] = []
    while (stmt.step()) {
      const row = stmt.getAsObject()
      results.push((row as any).name as string)
    }
    stmt.free()
    return results
  },

  saveNoTransaction(
    db: Database,
    phonemeId: number,
    items: Array<{ id?: number; name: string; value: number }>
  ): void {
    db.run('DELETE FROM blendshapes WHERE phoneme_id = ?', [phonemeId])
    for (const item of items) {
      db.run(
        'INSERT INTO blendshapes (phoneme_id, name, value) VALUES (?, ?, ?)',
        [phonemeId, item.name, item.value]
      )
    }
  },

  save(db: Database, phonemeId: number, items: Array<{ id?: number; name: string; value: number }>): void {
    db.run('BEGIN TRANSACTION')
    try {
      blendshapeDao.saveNoTransaction(db, phonemeId, items)
      db.run('COMMIT')
    } catch (err) {
      db.run('ROLLBACK')
      throw err
    }
  }
}
