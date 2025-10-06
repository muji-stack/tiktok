// 状態管理
let currentData = [];
let selectedRowIndex = null;
let editingRecord = null;
let spreadsheetId = null;

// DOM要素
const connectionModal = document.getElementById('connectionModal');
const mainApp = document.getElementById('mainApp');
const editModal = document.getElementById('editModal');
const dataTableBody = document.getElementById('dataTableBody');

// 接続処理
document.getElementById('connectBtn').addEventListener('click', async () => {
  const credentialsPath = document.getElementById('credentialsPath').value;
  const sid = document.getElementById('spreadsheetId').value;

  if (!credentialsPath || !sid) {
    alert('⚠️ すべての項目を入力してください');
    return;
  }

  const result = await window.electronAPI.connectSheets(credentialsPath, sid);

  if (result.success) {
    spreadsheetId = sid;
    const sheetSelector = document.getElementById('sheetSelector');
    sheetSelector.innerHTML = '';

    result.worksheets.forEach(sheet => {
      const option = document.createElement('option');
      option.value = sheet;
      option.textContent = sheet;
      sheetSelector.appendChild(option);
    });

    document.getElementById('sheetSelectorContainer').classList.remove('hidden');
    document.getElementById('selectSheetBtn').classList.remove('hidden');
    alert('✅ Google Sheetsに接続しました！\nシートを選択してください。');
  } else {
    alert('❌ 接続エラー: ' + result.error);
  }
});

// シート選択処理
document.getElementById('selectSheetBtn').addEventListener('click', async () => {
  const sheetName = document.getElementById('sheetSelector').value;

  if (!sheetName) {
    alert('⚠️ シートを選択してください');
    return;
  }

  const result = await window.electronAPI.selectSheet(spreadsheetId, sheetName);

  if (result.success) {
    connectionModal.classList.add('hidden');
    mainApp.classList.remove('hidden');
    await loadData();
  } else {
    alert('❌ エラー: ' + result.error);
  }
});

// データ読み込み
async function loadData() {
  const result = await window.electronAPI.getData();

  if (result.success) {
    currentData = result.data;
    displayData(currentData);
  } else {
    alert('❌ データ取得エラー: ' + result.error);
  }
}

// データ表示
function displayData(data) {
  dataTableBody.innerHTML = '';

  data.forEach((record, index) => {
    const row = document.createElement('tr');
    row.className = 'cursor-pointer transition-all';
    row.dataset.index = index;
    row.dataset.rowIndex = record._row_index;

    row.innerHTML = `
      <td class="px-4 py-3">${record['日付'] || ''}</td>
      <td class="px-4 py-3">${record['曜日'] || ''}</td>
      <td class="px-4 py-3">${record['時間帯'] || ''}</td>
      <td class="px-4 py-3">${record['配信時間(分)'] || ''}</td>
      <td class="px-4 py-3">${record['最大同接'] || ''}</td>
      <td class="px-4 py-3">${record['視聴者数合計'] || ''}</td>
      <td class="px-4 py-3">${record['いいね数'] || ''}</td>
      <td class="px-4 py-3">${record['コメント数'] || ''}</td>
      <td class="px-4 py-3">${record['獲得フォロワー'] || ''}</td>
      <td class="px-4 py-3">${record['ギフトコイン数'] || ''}</td>
      <td class="px-4 py-3">${record['推定報酬額(USD)'] || ''}</td>
      <td class="px-4 py-3">${record['サブスク売上(人数)'] || ''}</td>
      <td class="px-4 py-3 font-semibold text-green-600">${record['合計売上(円)'] || ''}</td>
    `;

    row.addEventListener('click', () => {
      document.querySelectorAll('tbody tr').forEach(r => r.classList.remove('selected'));
      row.classList.add('selected');
      selectedRowIndex = index;
    });

    row.addEventListener('dblclick', () => {
      selectedRowIndex = index;
      editRecord();
    });

    dataTableBody.appendChild(row);
  });
}

// 曜日計算
function getWeekdayJapanese(dateStr) {
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  try {
    const date = new Date(dateStr);
    return weekdays[date.getDay()];
  } catch {
    return '';
  }
}

// 新規追加
document.getElementById('addBtn').addEventListener('click', () => {
  editingRecord = null;
  showEditModal();
});

// 編集
document.getElementById('editBtn').addEventListener('click', () => {
  if (selectedRowIndex === null) {
    alert('⚠️ 編集するレコードを選択してください');
    return;
  }
  editRecord();
});

function editRecord() {
  if (selectedRowIndex === null) return;
  editingRecord = currentData[selectedRowIndex];
  showEditModal(editingRecord);
}

// 削除
document.getElementById('deleteBtn').addEventListener('click', async () => {
  if (selectedRowIndex === null) {
    alert('⚠️ 削除するレコードを選択してください');
    return;
  }

  if (!confirm('本当に削除しますか？')) {
    return;
  }

  const rowIndex = currentData[selectedRowIndex]._row_index;
  const result = await window.electronAPI.deleteData(rowIndex);

  if (result.success) {
    alert('✅ データを削除しました');
    await loadData();
    selectedRowIndex = null;
  } else {
    alert('❌ 削除エラー: ' + result.error);
  }
});

// 検索
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

// 検索ボタンのクリック
searchBtn.addEventListener('click', () => {
  performSearch();
});

// Enterキーでも検索
searchInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    performSearch();
  }
});

function performSearch() {
  const keyword = searchInput.value.toLowerCase();

  if (!keyword) {
    displayData(currentData);
    return;
  }

  const filtered = currentData.filter(record => {
    return Object.values(record).some(value =>
      String(value).toLowerCase().includes(keyword)
    );
  });

  displayData(filtered);
}

// 検索クリア
document.getElementById('clearSearchBtn').addEventListener('click', () => {
  document.getElementById('searchInput').value = '';
  displayData(currentData);
});

// 更新
document.getElementById('refreshBtn').addEventListener('click', loadData);

// 編集モーダル表示
function showEditModal(record = null) {
  console.log('showEditModal called with:', record); // デバッグ用

  const modalTitle = document.getElementById('modalTitle');
  modalTitle.textContent = record ? '📝 データ編集' : '➕ 新規追加';

  const form = document.getElementById('editForm');
  form.innerHTML = '';

  // レコードから値を取得（undefinedの場合は空文字列）
  const getValue = (fieldName) => {
    if (!record) return '';
    const value = record[fieldName];
    return value !== undefined && value !== null ? String(value) : '';
  };

  const fields = [
    { label: '📅 日付', name: '日付', type: 'text', value: record ? getValue('日付') : new Date().toISOString().split('T')[0] },
    { label: '📆 曜日', name: '曜日', type: 'text', value: getValue('曜日'), readonly: true },
    { label: '🕐 時間帯', name: '時間帯', type: 'select', options: ['朝', '昼', '夕方', '夜'], value: getValue('時間帯') },
    { label: '⏱️ 配信時間(分)', name: '配信時間(分)', type: 'text', value: getValue('配信時間(分)') },
    { label: '👥 最大同接', name: '最大同接', type: 'text', value: getValue('最大同接') },
    { label: '👁️ 視聴者数合計', name: '視聴者数合計', type: 'text', value: getValue('視聴者数合計') },
    { label: '❤️ いいね数', name: 'いいね数', type: 'text', value: getValue('いいね数') },
    { label: '💬 コメント数', name: 'コメント数', type: 'text', value: getValue('コメント数') },
    { label: '➕ 獲得フォロワー', name: '獲得フォロワー', type: 'text', value: getValue('獲得フォロワー') },
    { label: '🎁 ギフトコイン数', name: 'ギフトコイン数', type: 'text', value: getValue('ギフトコイン数') },
    { label: '💵 推定報酬額(USD)', name: '推定報酬額(USD)', type: 'text', value: getValue('推定報酬額(USD)') },
    { label: '📺 サブスク売上(人数)', name: 'サブスク売上(人数)', type: 'text', value: getValue('サブスク売上(人数)') },
    { label: '💰 合計売上(円)', name: '合計売上(円)', type: 'text', value: getValue('合計売上(円)') }
  ];

  console.log('Fields:', fields); // デバッグ用

  fields.forEach(field => {
    const div = document.createElement('div');

    const label = document.createElement('label');
    label.className = 'block text-sm font-medium text-gray-700 mb-2';
    label.textContent = field.label;

    let input;
    if (field.type === 'select') {
      input = document.createElement('select');
      input.className = 'w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition';

      // 空のオプションを追加
      const emptyOption = document.createElement('option');
      emptyOption.value = '';
      emptyOption.textContent = '選択してください';
      input.appendChild(emptyOption);

      field.options.forEach(opt => {
        const option = document.createElement('option');
        option.value = opt;
        option.textContent = opt;
        if (opt === field.value) option.selected = true;
        input.appendChild(option);
      });
    } else {
      input = document.createElement('input');
      input.type = field.type;
      input.className = 'w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition';

      // 値を確実に設定
      const fieldValue = field.value || '';
      console.log(`Setting field ${field.name} to:`, fieldValue); // デバッグ
      input.value = fieldValue;

      if (field.step) input.step = field.step;
      if (field.readonly) {
        input.readOnly = true;
        input.className += ' bg-gray-100';
      }
    }

    input.name = field.name;
    input.id = `field_${field.name}`;
    input.setAttribute('data-field', field.name); // デバッグ用

    // 日付変更時に曜日を自動更新
    if (field.name === '日付') {
      input.addEventListener('change', (e) => {
        const weekdayInput = document.getElementById('field_曜日');
        if (weekdayInput) {
          weekdayInput.value = getWeekdayJapanese(e.target.value);
        }
      });
      // 初期値設定
      setTimeout(() => {
        const weekdayInput = document.getElementById('field_曜日');
        if (weekdayInput && input.value) {
          weekdayInput.value = getWeekdayJapanese(input.value);
        }
      }, 10);
    }

    div.appendChild(label);
    div.appendChild(input);
    form.appendChild(div);
  });

  editModal.classList.remove('hidden');
}

// 保存
document.getElementById('saveBtn').addEventListener('click', async () => {
  const form = document.getElementById('editForm');
  const recordData = {};

  // フォームからすべての入力を取得
  const inputs = form.querySelectorAll('input, select');
  inputs.forEach(input => {
    recordData[input.name] = input.value;
  });

  let result;
  if (editingRecord) {
    // 更新
    const rowIndex = editingRecord._row_index;
    result = await window.electronAPI.updateData(rowIndex, recordData);
  } else {
    // 新規追加
    result = await window.electronAPI.addData(recordData);
  }

  if (result.success) {
    alert(editingRecord ? '✅ データを更新しました' : '✅ データを追加しました');
    editModal.classList.add('hidden');
    await loadData();
    selectedRowIndex = null;
    editingRecord = null;
  } else {
    alert('❌ エラー: ' + result.error);
  }
});

// キャンセル
document.getElementById('cancelBtn').addEventListener('click', () => {
  editModal.classList.add('hidden');
});
