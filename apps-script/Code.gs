/**
 * 한양의 큰길 3D 길 안내: 소원을 구글 시트에 저장하고 읽어 오는 Apps Script.
 * 시트 열: 시각 | 이름 | 소원 | 숨김(체크하면 화면에서 빠짐)
 */
const SHEET_NAME = '소원';
const MAX_SHOWN = 300;

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['시각', '이름', '소원', '숨김']);
    sh.setFrozenRows(1);
    sh.getRange('D2:D2000').insertCheckboxes();
  }
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// 수식으로 해석되지 않게 막고, 길이를 제한한다.
function clean_(value, max) {
  let s = String(value == null ? '' : value).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1).filter(function (r) { return r[2] && r[3] !== true; });
  const wishes = rows.slice(-MAX_SHOWN).map(function (r) {
    return { ts: new Date(r[0]).getTime(), name: String(r[1] || ''), text: String(r[2]) };
  });
  return json_({ wishes: wishes, total: rows.length });
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const text = clean_(data.text, 60);
    if (!text) return json_({ ok: false, error: 'empty' });
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      sheet_().appendRow([new Date(), clean_(data.name, 12), text, false]);
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}
