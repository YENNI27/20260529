import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { generateIcs, parseIcs } from './utils/calendar.js'

function App() {
  const [events, setEvents] = useState([])
  const [categories, setCategories] = useState(['學期課程', '重要截止', '行政會議'])
  const [newCategory, setNewCategory] = useState('')
  const [gasUrl, setGasUrl] = useState('')
  const [status, setStatus] = useState('載入中...')
  const [draft, setDraft] = useState({
    summary: '',
    start: '',
    end: '',
    category: '一般',
    description: '',
  })

  useEffect(() => {
    fetch('/calendar-events-2026-05-29.ics')
      .then((res) => res.text())
      .then((text) => {
        const imported = parseIcs(text)
        setEvents(imported)
        setCategories((prev) => Array.from(new Set([...prev, ...imported.map((item) => item.category)])))
        setStatus(`已成功匯入 ${imported.length} 筆行事曆資料。`)
      })
      .catch(() => {
        setStatus('找不到 sample ICS，您可直接手動新增事項。')
      })
  }, [])

  const filteredEvents = useMemo(() => events, [events])

  const handleImport = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      const text = await file.text()
      const imported = parseIcs(text)
      setEvents(imported)
      setCategories((prev) => Array.from(new Set([...prev, ...imported.map((item) => item.category)])))
      setStatus(`已匯入 ${imported.length} 筆活動。`)
    } catch (error) {
      setStatus('匯入失敗，請確認檔案為有效 .ics 格式。')
      console.error(error)
    }
  }

  const handleExport = () => {
    const ics = generateIcs(events)
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'calendar-events-export.ics'
    link.click()
    URL.revokeObjectURL(url)
    setStatus('ICS 匯出完成。')
  }

  const addCategory = () => {
    const category = newCategory.trim()
    if (!category) return
    setCategories((prev) => Array.from(new Set([...prev, category])))
    setDraft((prev) => ({ ...prev, category }))
    setNewCategory('')
    setStatus(`已新增分類「${category}」。`)
  }

  const addEvent = () => {
    if (!draft.summary || !draft.start || !draft.end) {
      setStatus('請至少填寫標題、開始與結束日期。')
      return
    }

    const item = {
      uid: `local-${Date.now()}`,
      start: draft.start,
      end: draft.end,
      summary: draft.summary,
      category: draft.category || '一般',
      description: draft.description,
    }

    setEvents((prev) => [item, ...prev])
    setDraft({ summary: '', start: '', end: '', category: draft.category || '一般', description: '' })
    setStatus('已新增一筆活動。')
  }

  const saveToSheets = async () => {
    if (!gasUrl.trim()) {
      setStatus('請先貼上 Google Apps Script Web App 的網址。')
      return
    }

    try {
      const response = await fetch(gasUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events, source: 'calendar-web-app' }),
      })

      if (!response.ok) throw new Error('Google Sheets 寫入失敗')
      const text = await response.text()
      setStatus(`資料已同步到 Google Sheets：${text || '成功'}`)
    } catch (error) {
      setStatus('同步到 Google Sheets 失敗，請確認 Apps Script 已部署為 Web App。')
      console.error(error)
    }
  }

  return (
    <main className="calendar-app">
      <header className="hero-card">
        <div>
          <p className="eyebrow">ICS 行事曆管理</p>
          <h1>Google Sheets 行事曆儀表板</h1>
          <p className="lede">支援匯入/匯出 .ics、新增分類與同步資料到 Google Sheets。</p>
        </div>
        <div className="pill-box">{events.length} 筆活動</div>
      </header>

      <section className="grid two-col">
        <article className="panel">
          <h2>匯入 / 匯出</h2>
          <label className="field">匯入 ICS 檔案
            <input type="file" accept=".ics,text/calendar" onChange={handleImport} />
          </label>
          <button className="primary-btn" type="button" onClick={handleExport}>匯出 ICS</button>
          <label className="field">Google Apps Script Web App URL
            <input value={gasUrl} onChange={(e) => setGasUrl(e.target.value)} placeholder="https://script.google.com/macros/s/.../exec" />
          </label>
          <button className="secondary-btn" type="button" onClick={saveToSheets}>同步到 Google Sheets</button>
          <p className="status">{status}</p>
        </article>

        <article className="panel">
          <h2>新增分類</h2>
          <label className="field">新分類名稱
            <input value={newCategory} onChange={(e) => setNewCategory(e.target.value)} placeholder="例如：校務會議" />
          </label>
          <button className="primary-btn" type="button" onClick={addCategory}>加入分類</button>
          <div className="chip-list">
            {categories.map((item) => (
              <button key={item} className="chip" type="button" onClick={() => setDraft((prev) => ({ ...prev, category: item }))}>{item}</button>
            ))}
          </div>
        </article>
      </section>

      <section className="grid two-col">
        <article className="panel">
          <h2>新增活動</h2>
          <label className="field">活動標題
            <input value={draft.summary} onChange={(e) => setDraft((prev) => ({ ...prev, summary: e.target.value }))} placeholder="例如：招生委員會會議" />
          </label>
          <label className="field">開始日期
            <input type="date" value={draft.start} onChange={(e) => setDraft((prev) => ({ ...prev, start: e.target.value.replace(/-/g, '') }))} />
          </label>
          <label className="field">結束日期
            <input type="date" value={draft.end} onChange={(e) => setDraft((prev) => ({ ...prev, end: e.target.value.replace(/-/g, '') }))} />
          </label>
          <label className="field">分類
            <select value={draft.category} onChange={(e) => setDraft((prev) => ({ ...prev, category: e.target.value }))}>
              {categories.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="field">描述
            <textarea value={draft.description} onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))} rows="3" />
          </label>
          <button className="primary-btn" type="button" onClick={addEvent}>新增活動</button>
        </article>

        <article className="panel">
          <h2>目前活動列表</h2>
          <ul className="event-list">
            {filteredEvents.map((item) => (
              <li key={item.uid} className="event-card">
                <strong>{item.summary}</strong>
                <span>{item.start} → {item.end}</span>
                <small>{item.category}</small>
                <p>{item.description || '無補充說明'}</p>
              </li>
            ))}
          </ul>
        </article>
      </section>
    </main>
  )
}

export default App
