const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { google } = require('googleapis');
const fs = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 800,
    minWidth: 1200,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    titleBarStyle: 'hiddenInset', // macOSでモダンなタイトルバー
    backgroundColor: '#F5F7FA',
    show: false
  });

  mainWindow.loadFile('src/index.html');

  // ウィンドウの準備ができたら表示
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // 開発者ツール（デバッグ用）
  mainWindow.webContents.openDevTools();
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Google Sheets API連携
let sheetsClient = null;
let currentSheet = null;

ipcMain.handle('connect-sheets', async (event, { credentialsPath, spreadsheetId }) => {
  try {
    const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: [
        'https://www.googleapis.com/auth/spreadsheets',
        'https://www.googleapis.com/auth/drive'
      ]
    });

    sheetsClient = google.sheets({ version: 'v4', auth });

    // スプレッドシートの情報を取得
    const spreadsheet = await sheetsClient.spreadsheets.get({
      spreadsheetId
    });

    const worksheets = spreadsheet.data.sheets.map(sheet => sheet.properties.title);

    return {
      success: true,
      worksheets,
      spreadsheetId
    };
  } catch (error) {
    console.error('接続エラー:', error);
    return {
      success: false,
      error: error.message
    };
  }
});

ipcMain.handle('select-sheet', async (event, { spreadsheetId, sheetName }) => {
  try {
    currentSheet = {
      spreadsheetId,
      sheetName
    };

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
});

ipcMain.handle('get-data', async (event) => {
  try {
    if (!sheetsClient || !currentSheet) {
      throw new Error('シートが選択されていません');
    }

    const response = await sheetsClient.spreadsheets.values.get({
      spreadsheetId: currentSheet.spreadsheetId,
      range: `${currentSheet.sheetName}!A:M`
    });

    const rows = response.data.values || [];

    if (rows.length === 0) {
      return { success: true, data: [] };
    }

    const headers = rows[0];
    const data = rows.slice(1).map((row, index) => {
      const record = { _row_index: index + 2 };
      headers.forEach((header, i) => {
        record[header] = row[i] || '';
      });
      return record;
    });

    return { success: true, data };
  } catch (error) {
    console.error('データ取得エラー:', error);
    return {
      success: false,
      error: error.message
    };
  }
});

ipcMain.handle('add-data', async (event, recordData) => {
  try {
    if (!sheetsClient || !currentSheet) {
      throw new Error('シートが選択されていません');
    }

    const values = [
      recordData['日付'],
      recordData['曜日'],
      recordData['時間帯'],
      recordData['配信時間(分)'],
      recordData['最大同接'],
      recordData['視聴者数合計'],
      recordData['いいね数'],
      recordData['コメント数'],
      recordData['獲得フォロワー'],
      recordData['ギフトコイン数'],
      recordData['推定報酬額(USD)'],
      recordData['サブスク売上(人数)'],
      recordData['合計売上(円)']
    ];

    await sheetsClient.spreadsheets.values.append({
      spreadsheetId: currentSheet.spreadsheetId,
      range: `${currentSheet.sheetName}!A:M`,
      valueInputOption: 'USER_ENTERED',
      resource: {
        values: [values]
      }
    });

    return { success: true };
  } catch (error) {
    console.error('データ追加エラー:', error);
    return {
      success: false,
      error: error.message
    };
  }
});

ipcMain.handle('update-data', async (event, { rowIndex, recordData }) => {
  try {
    if (!sheetsClient || !currentSheet) {
      throw new Error('シートが選択されていません');
    }

    const values = [
      recordData['日付'],
      recordData['曜日'],
      recordData['時間帯'],
      recordData['配信時間(分)'],
      recordData['最大同接'],
      recordData['視聴者数合計'],
      recordData['いいね数'],
      recordData['コメント数'],
      recordData['獲得フォロワー'],
      recordData['ギフトコイン数'],
      recordData['推定報酬額(USD)'],
      recordData['サブスク売上(人数)'],
      recordData['合計売上(円)']
    ];

    await sheetsClient.spreadsheets.values.update({
      spreadsheetId: currentSheet.spreadsheetId,
      range: `${currentSheet.sheetName}!A${rowIndex}:M${rowIndex}`,
      valueInputOption: 'USER_ENTERED',
      resource: {
        values: [values]
      }
    });

    return { success: true };
  } catch (error) {
    console.error('データ更新エラー:', error);
    return {
      success: false,
      error: error.message
    };
  }
});

ipcMain.handle('delete-data', async (event, rowIndex) => {
  try {
    if (!sheetsClient || !currentSheet) {
      throw new Error('シートが選択されていません');
    }

    const spreadsheet = await sheetsClient.spreadsheets.get({
      spreadsheetId: currentSheet.spreadsheetId
    });

    const sheet = spreadsheet.data.sheets.find(
      s => s.properties.title === currentSheet.sheetName
    );

    if (!sheet) {
      throw new Error('シートが見つかりません');
    }

    const sheetId = sheet.properties.sheetId;

    await sheetsClient.spreadsheets.batchUpdate({
      spreadsheetId: currentSheet.spreadsheetId,
      resource: {
        requests: [{
          deleteDimension: {
            range: {
              sheetId: sheetId,
              dimension: 'ROWS',
              startIndex: rowIndex - 1,
              endIndex: rowIndex
            }
          }
        }]
      }
    });

    return { success: true };
  } catch (error) {
    console.error('データ削除エラー:', error);
    return {
      success: false,
      error: error.message
    };
  }
});
