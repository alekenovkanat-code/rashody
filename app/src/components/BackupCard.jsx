import { useState } from 'react'
import { BUTTON_PRIMARY, BUTTON_SECONDARY, CARD, FIELD, LABEL } from '../lib/classes.js'
import { CATEGORIES } from '../lib/constants.js'
import { backupMissing, joinWords } from '../lib/dataStore.js'
import { canShareFiles } from '../lib/share.js'
import ExcelExport from './ExcelExport.jsx'

const dateTimeFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short', timeStyle: 'short' })

// Возвращает текст о последней копии
function getLastBackupText({ backupMeta, backupMetaReadable }) {
  if (!backupMetaReadable) return 'Дата последней копии неизвестна'
  if (!backupMeta) return 'Копия ещё не создавалась'
  return `Последняя подготовка: ${dateTimeFormat.format(new Date(backupMeta.preparedAt))}`
}

// Возвращает напоминание о копии или пустую строку
function getReminder(data, metaError) {
  if (!data.backupMetaReadable) return 'Не удалось прочитать отметку копии. Состояние копии неизвестно; скачайте новую.'
  if (metaError) return metaError
  if (!data.storageReadable || !data.budgetReadable) {
    return 'Не удалось прочитать все данные. Состояние копии неизвестно; восстановите данные перед подготовкой копии.'
  }
  const hasData = data.expenses.length > 0 || Object.values(data.budgets).some((limits) => Object.keys(limits).length > 0)
    || data.categories.length > CATEGORIES.length
  if (!hasData) return ''
  if (!data.backupMeta) return 'Скачайте копию, чтобы сохранить историю вне браузера'
  return data.backupMeta.revision === data.revision ? '' : 'Есть изменения после последней копии'
}

// Возвращает, что будет заменено из копии и что останется прежним
function getReplaceText(backup) {
  if (!backup) return ''
  const missing = backupMissing(backup)
  const replaced = joinWords(['траты', 'категории', 'бюджеты', ...['цели копилки', 'долги', 'подписки'].filter((item) => !missing.includes(item))])
  const kept = missing.length ? ` ${joinWords(missing).replace(/^./, (letter) => letter.toUpperCase())} останутся прежними: в этой копии их нет.` : ''
  return `Все текущие ${replaced} будут заменены.${kept}`
}

// Показывает скачивание и восстановление резервной копии
function BackupCard({ data, month, metaError, status, pendingImport, onExport, onShare, onFileChoose, onImportConfirm, onImportCancel }) {
  const reminder = getReminder(data, metaError)
  // Умеет ли браузер отправлять файлы; проверяется один раз
  const [canShare] = useState(canShareFiles)

  // Передаёт выбранный файл и очищает поле, чтобы тот же файл можно было выбрать снова
  function handleFileChange(event) {
    const file = event.target.files[0]
    event.target.value = ''
    onFileChoose(file)
  }

  return (
    <section className={CARD} id="backup-section" aria-labelledby="backup-title">
      <h2 id="backup-title" className="mt-0 mb-2 text-title font-semibold">Резервная копия</h2>
      <p className="text-on-surface-variant text-body my-2">Расходы, категории, бюджеты всех месяцев, цели копилки, долги и подписки в одном файле.</p>
      <p id="backup-last" className="text-on-surface-variant text-body mt-0 mb-2">{getLastBackupText(data)}</p>
      <p
        id="backup-reminder"
        role="status"
        hidden={reminder === ''}
        className="mt-0 mb-4 text-warning! [overflow-wrap:anywhere] text-on-surface-variant text-body"
      >
        {reminder}
      </p>
      <div className="grid grid-cols-1 items-end gap-4 mt-4 pt-4 border-t border-outline-variant">
        <div className="flex flex-wrap gap-2">
          <button id="export-data" type="button" onClick={onExport} className={`${BUTTON_SECONDARY} w-full sm:w-auto m-0 text-body`}>
            Скачать копию
          </button>
          {canShare ? (
            <button id="share-data" type="button" onClick={onShare} className={`${BUTTON_SECONDARY} w-full sm:w-auto m-0 text-body`}>
              Поделиться копией
            </button>
          ) : null}
        </div>
        <div className="min-w-0">
          <label htmlFor="import-file" className={LABEL}>Восстановить из файла</label>
          <input
            id="import-file"
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className={`${FIELD} px-2 py-0 overflow-hidden file:min-h-11 file:min-w-11 file:font-sans file:text-body file:font-semibold file:bg-primary file:text-on-primary file:border-0 file:rounded-lg file:px-4 file:py-2 file:mr-2 file:cursor-pointer hover:file:bg-primary-container`}
          />
        </div>
      </div>
      <div
        id="import-preview"
        hidden={!pendingImport}
        className="max-w-[600px] mt-6 p-4 rounded-lg bg-surface-container-high text-body [overflow-wrap:anywhere]"
      >
        <p id="import-description" className="text-on-surface-variant text-body">
          {pendingImport
            ? `В копии: трат — ${pendingImport.expenses.length}, категорий — ${pendingImport.categories.length}, месяцев бюджета — ${Object.keys(pendingImport.budgets).length}${pendingImport.goals === null ? '' : `, целей копилки — ${pendingImport.goals.length}`}${pendingImport.debts === null ? '' : `, долгов — ${pendingImport.debts.length}`}${pendingImport.subscriptions === null ? '' : `, подписок — ${pendingImport.subscriptions.length}`}.`
            : ''}
        </p>
        <p className="text-on-surface-variant text-body my-2">
          {getReplaceText(pendingImport)}
        </p>
        <button id="confirm-import" type="button" onClick={onImportConfirm} className={`${BUTTON_PRIMARY} w-full mt-4 text-body`}>
          Заменить данные из копии
        </button>
        <button id="cancel-import" type="button" onClick={onImportCancel} className={`${BUTTON_SECONDARY} w-full mt-4 text-body`}>
          Отмена
        </button>
      </div>
      <p
        id="backup-status"
        role="status"
        className="mt-4 mb-0 text-body text-on-surface-variant [overflow-wrap:anywhere] empty:hidden"
      >
        {status}
      </p>
      <ExcelExport expenses={data.expenses} month={month} />
    </section>
  )
}

export default BackupCard
