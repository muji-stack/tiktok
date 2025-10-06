const { contextBridge, ipcRenderer } = require('electron');

// セキュアなAPIをレンダラープロセスに公開
contextBridge.exposeInMainWorld('electronAPI', {
  connectSheets: (credentialsPath, spreadsheetId) =>
    ipcRenderer.invoke('connect-sheets', { credentialsPath, spreadsheetId }),

  selectSheet: (spreadsheetId, sheetName) =>
    ipcRenderer.invoke('select-sheet', { spreadsheetId, sheetName }),

  getData: () =>
    ipcRenderer.invoke('get-data'),

  addData: (recordData) =>
    ipcRenderer.invoke('add-data', recordData),

  updateData: (rowIndex, recordData) =>
    ipcRenderer.invoke('update-data', { rowIndex, recordData }),

  deleteData: (rowIndex) =>
    ipcRenderer.invoke('delete-data', rowIndex)
});
