// ================================================================
// C5MEN FASHION - GOOGLE APPS SCRIPT API
// Copy toàn bộ đoạn code này vào Google Apps Script
// ================================================================

const SPREADSHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();

function doGet(e) {
  try {
    const ordersData = getSheetData('Orders');
    const returnsData = getSheetData('Returns');
    const inventoryData = getSheetData('Inventory');
    
    // Convert boolean strings to actual booleans for sellerFault
    const formattedReturns = returnsData.map(r => {
      if (r.sellerFault !== undefined) {
        r.sellerFault = (String(r.sellerFault).toLowerCase() === 'true' || String(r.sellerFault) === '1' || r.sellerFault === true);
      }
      return r;
    });

    const responseData = {
      status: "success",
      data: {
        orders: ordersData,
        returns: formattedReturns,
        inventory: inventoryData
      }
    };

    return ContentService.createTextOutput(JSON.stringify(responseData))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function getSheetData(sheetName) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(sheetName);
  if (!sheet) return [];
  
  const rawData = sheet.getDataRange().getValues();
  if (rawData.length <= 1) return []; // Empty or just headers
  
  const headers = rawData[0];
  const rows = rawData.slice(1);
  
  const resultData = rows.map(row => {
    let obj = {};
    headers.forEach((header, index) => {
      // Bỏ qua cột trống
      if(header && String(header).trim() !== "") {
        // Parse numbers when dealing with money/qty
        let val = row[index];
        obj[header.trim()] = val;
      }
    });
    return obj;
  });
  
  return resultData;
}
