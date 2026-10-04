
/**
 * Emily & Francisco Zion Wedding signup backend.
 * 1) Create/open a Google Sheet.
 * 2) Extensions > Apps Script, paste this file, Save.
 * 3) Deploy > New deployment > Web app.
 * 4) Execute as: Me. Who has access: Anyone with the link.
 * 5) Copy the Web App URL into config.js -> backendUrl.
 */
const SHEET_NAME = "App Responses";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) {
      sh = ss.insertSheet(SHEET_NAME);
      sh.appendRow([
        "Submitted At","Guest ID","Guest Name","Invitation / Household",
        "Friday April 30","Saturday May 1","Sunday May 2","Monday May 3","Tuesday May 4","Wednesday May 5","Thursday May 6","Friday May 7","Saturday May 8","Sunday May 9","Monday May 10",
        "Bus Seat","Notes"
      ]);
      sh.setFrozenRows(1);
    }

    const values = [
      data.submittedAt || new Date().toISOString(),
      data.guestId || "",
      data.guestName || "",
      data.party || "",
      JSON.stringify(data.choices?.["Friday April 30"] || []),
      JSON.stringify(data.choices?.["Saturday May 1"] || []),
      JSON.stringify(data.choices?.["Sunday May 2"] || []),
      JSON.stringify(data.choices?.["Monday May 3"] || []),
      JSON.stringify(data.choices?.["Tuesday May 4"] || []),
      JSON.stringify(data.choices?.["Wednesday May 5"] || []),
      JSON.stringify(data.choices?.["Thursday May 6"] || []),
      JSON.stringify(data.choices?.["Friday May 7"] || []),
      JSON.stringify(data.choices?.["Saturday May 8"] || []),
      JSON.stringify(data.choices?.["Sunday May 9"] || []),
      JSON.stringify(data.choices?.["Monday May 10"] || []),
      data.bus || "",
      data.notes || ""
    ];

    // Update existing guest response if found, otherwise append.
    const lastRow = sh.getLastRow();
    let targetRow = 0;
    if (lastRow >= 2 && data.guestId) {
      const ids = sh.getRange(2,2,lastRow-1,1).getValues().flat();
      const idx = ids.findIndex(v => String(v) === String(data.guestId));
      if (idx >= 0) targetRow = idx + 2;
    }
    if (targetRow) sh.getRange(targetRow,1,1,values.length).setValues([values]);
    else sh.appendRow(values);

    return ContentService
      .createTextOutput(JSON.stringify({ok:true}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ok:false,error:String(err)}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    const ss=SpreadsheetApp.getActiveSpreadsheet(), sh=ss.getSheetByName(SHEET_NAME);
    const counts={}; if(sh && sh.getLastRow()>=2){const vals=sh.getRange(2,5,sh.getLastRow()-1,11).getValues(); vals.flat().forEach(cell=>{try{const arr=JSON.parse(cell||"[]"); (Array.isArray(arr)?arr:[arr]).forEach(v=>{const a=typeof v==="string"?v:(v&&v.activity); if(a)counts[a]=(counts[a]||0)+1})}catch(err){}})}
    return ContentService.createTextOutput(JSON.stringify({ok:true,counts:counts})).setMimeType(ContentService.MimeType.JSON);
  } catch(err){return ContentService.createTextOutput(JSON.stringify({ok:false,error:String(err)})).setMimeType(ContentService.MimeType.JSON)}
}
