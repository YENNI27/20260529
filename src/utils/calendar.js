const escapeText = (value = '') =>
  String(value)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n')

const formatDate = (value) => {
  const raw = String(value || '').replace(/[-:]/g, '').slice(0, 8)
  return raw
}

export function parseIcs(icsText) {
  const lines = String(icsText || '')
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  const events = []
  let current = null

  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') {
      current = {}
      continue
    }

    if (line === 'END:VEVENT' && current) {
      events.push({
        uid: current.uid || `event-${events.length + 1}`,
        start: current.start || '',
        end: current.end || '',
        summary: current.summary || '未命名活動',
        category: current.category || '一般',
        description: current.description || '',
      })
      current = null
      continue
    }

    if (!current) continue

    if (line.startsWith('UID:')) current.uid = line.slice(4)
    else if (line.startsWith('DTSTART')) {
      const match = line.match(/DTSTART[^:]*:(.*)$/)
      current.start = formatDate(match ? match[1] : '')
    } else if (line.startsWith('DTEND')) {
      const match = line.match(/DTEND[^:]*:(.*)$/)
      current.end = formatDate(match ? match[1] : '')
    } else if (line.startsWith('SUMMARY:')) current.summary = line.slice(8)
    else if (line.startsWith('DESCRIPTION:')) current.description = line.slice(12)
    else if (line.startsWith('CATEGORIES:')) current.category = line.slice(11)
  }

  return events
}

export function generateIcs(events = []) {
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Calendar Web App//ZH',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
  ]

  for (const event of events) {
    lines.push(`UID:${event.uid || `event-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`}`)
    lines.push(`DTSTAMP:${now}`)
    lines.push(`DTSTART;VALUE=DATE:${formatDate(event.start)}`)
    lines.push(`DTEND;VALUE=DATE:${formatDate(event.end || event.start)}`)
    lines.push(`SUMMARY:${escapeText(event.summary)}`)
    if (event.category) lines.push(`CATEGORIES:${escapeText(event.category)}`)
    if (event.description) lines.push(`DESCRIPTION:${escapeText(event.description)}`)
    lines.push('END:VEVENT')
  }

  lines.push('END:VCALENDAR')

  return lines.join('\n')
}
