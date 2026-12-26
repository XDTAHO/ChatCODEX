// ===== 1. 狀態 =====
const PAGE_SIZE = 20;
const state = { keyword: '', area: '', status: '', page: 1 };
const $ = (id) => document.getElementById(id);

// ===== 2. 篩選 =====
function filterDevices() {
  const keyword = state.keyword.trim().toLowerCase();
  return DEVICES.filter((d) =>
    (!keyword || (d.id + d.name).toLowerCase().includes(keyword)) &&
    (!state.area || d.area === state.area) &&
    (!state.status || d.status === state.status)
  );
}

// ===== 3. 統計 =====
function renderStats(rows) {
  const count = (s) => rows.filter((d) => d.status === s).length;
  $('stats').innerHTML = ['正常', '待檢', '異常']
    .map((s) => `<div>${s} <strong>${count(s)}</strong></div>`).join('');
}

// ===== 4. 表格 =====
function renderTable(rows) {
  const start = (state.page - 1) * PAGE_SIZE;
  $('rows').innerHTML = rows.slice(start, start + PAGE_SIZE).map((d) => `
    <tr>
      <td>${d.id}</td>
      <td>${d.name}</td>
      <td>${d.area}</td>
      <td class="status-${d.status}">${d.status}</td>
      <td>${d.checked}</td>
    </tr>`).join('');
}

// ===== 5. 分頁 =====
function renderPager(rows) {
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  $('pageInfo').textContent = `第 ${state.page} / ${pages} 頁，共 ${rows.length} 筆`;
  $('prev').disabled = state.page <= 1;
  $('next').disabled = state.page >= pages;
}

function render() {
  const rows = filterDevices();
  renderStats(rows);
  renderTable(rows);
  renderPager(rows);
}

// ===== 6. 事件 =====
function bind(id, key) {
  $(id).addEventListener('input', (e) => {
    state[key] = e.target.value;
    state.page = 1;
    render();
  });
}
bind('keyword', 'keyword');
bind('area', 'area');
bind('status', 'status');

const clearButton = document.createElement('button');
clearButton.type = 'button';
clearButton.id = 'clear';
clearButton.textContent = '清除篩選';
$('status').insertAdjacentElement('afterend', clearButton);
clearButton.addEventListener('click', () => {
  state.keyword = '';
  state.area = '';
  state.status = '';
  state.page = 1;
  $('keyword').value = '';
  $('area').value = '';
  $('status').value = '';
  render();
});

$('prev').addEventListener('click', () => { state.page -= 1; render(); });
$('next').addEventListener('click', () => { state.page += 1; render(); });

render();
