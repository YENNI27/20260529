import test from 'node:test'
import assert from 'node:assert/strict'

import { parseIcs, generateIcs } from './calendar.js'

test('parseIcs extracts events and categories from sample ICS text', () => {
  const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nBEGIN:VEVENT\nDTSTART;VALUE=DATE:20260801\nDTEND;VALUE=DATE:20260802\nSUMMARY:測試活動\nCATEGORIES:工作\nDESCRIPTION:說明\nEND:VEVENT\nEND:VCALENDAR`

  const events = parseIcs(ics)

  assert.equal(events.length, 1)
  assert.equal(events[0].summary, '測試活動')
  assert.equal(events[0].category, '工作')
  assert.equal(events[0].description, '說明')
})

test('generateIcs creates a valid VCALENDAR payload', () => {
  const ics = generateIcs([
    {
      uid: 'demo-1',
      start: '20260801',
      end: '20260802',
      summary: 'Demo',
      category: '工作',
      description: 'Desc',
    },
  ])

  assert.match(ics, /BEGIN:VCALENDAR/)
  assert.match(ics, /BEGIN:VEVENT/)
  assert.match(ics, /SUMMARY:Demo/)
  assert.match(ics, /CATEGORIES:工作/)
})
