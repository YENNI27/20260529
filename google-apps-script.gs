const SHEET_NAME = 'CalendarEvents'

function doGet(e) {
  return HtmlService.createHtmlOutput('<p>Calendar sync endpoint is ready.</p>')
}

function doPost(e) {
  try {
    const payload = typeof e.postData.contents === 'string'
      ? JSON.parse(e.postData.contents)
      : e.parameter

    const events = Array.isArray(payload.events) ? payload.events : []
    const spreadsheetId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID') || payload.spreadsheetId

    if (!spreadsheetId) {
      return ContentService.createTextOutput('Missing SPREADSHEET_ID. Set it in the Apps Script project properties.').setMimeType(ContentService.MimeType.TEXT)
    }

    const spreadsheet = SpreadsheetApp.openById(spreadsheetId)
    let sheet = spreadsheet.getSheetByName(SHEET_NAME)
    if (!sheet) {
      sheet = spreadsheet.insertSheet(SHEET_NAME)
    }

    const headers = ['uid', 'summary', 'start', 'end', 'category', 'description', 'source', 'syncedAt']
    const existing = sheet.getRange(1, 1, 1, headers.length).getValues()[0]
    if (existing.join(',') !== headers.join(',')) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers])
    }

    const rows = events.map((item) => [
      item.uid || '',
      item.summary || '',
      item.start || '',
      item.end || '',
      item.category || '',
      item.description || '',
      payload.source || 'calendar-web-app',
      new Date().toISOString(),
    ])

    if (rows.length) {
      sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, headers.length).setValues(rows)
    }

    return ContentService.createTextOutput(`Saved ${rows.length} event(s) to ${SHEET_NAME}.`).setMimeType(ContentService.MimeType.TEXT)
  } catch (error) {
    return ContentService.createTextOutput('Error: ' + error.message).setMimeType(ContentService.MimeType.TEXT)
  }
}
