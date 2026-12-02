import { parseCodes } from './lib/codes.js';
import { STATUS_GROUP, STATUS_SHORT } from './lib/results.js';

const $ = (id) => document.getElementById(id);
const STATUS_TEXT = {
  idle: 'Sẵn sàng', running: 'Đang chạy', paused: 'Tạm dừng',
  stopped: 'Đã dừng', done: 'Hoàn tất', error: 'Lỗi',
};
const GROUP_TITLE = {
  all: 'tất cả', ok: 'thành công', used: 'đã đổi rồi', bad: 'hết lượt / không hợp lệ', other: 'khác', pending: 'đang chờ',
};
const REQUEST_MS = 1000; // ước lượng thời gian 1 lần đổi, dùng cho ETA

let state = { status: 'idle', items: [], index: 0, delayMs: 3000 };
let filter = 'all';
let lastUserScroll = 0;

// ---------- giao tiếp với background ----------
function send(msg) {
  return chrome.runtime.sendMessage(msg).then((r) => {
    if (r && r.state) render(r.state);
    if (r && r.error) toast(r.error);
  }).catch(() => {});
}

let toastTimer;
function toast(text) {
  $('toast').textContent = text;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 1800);
}

function fmtDuration(ms) {
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s} giây`;
  const m = Math.floor(s / 60);
  return m < 60 ? `${m} phút ${s % 60} giây` : `${Math.floor(m / 60)} giờ ${m % 60} phút`;
}

const groupOf = (it) => STATUS_GROUP[it.status] || 'other';

function visibleItems() {
  const q = $('search').value.trim().toLowerCase();
  return state.items
    .map((it, n) => ({ it, n }))
    .filter(({ it }) => (filter === 'all' || groupOf(it) === filter) && (!q || it.code.toLowerCase().includes(q)));
}

// ---------- vẽ giao diện ----------
function render(s) {
  state = s;
  const st = s.status;
  const items = s.items || [];
  const has = items.length > 0;

  $('status').textContent = STATUS_TEXT[st] || st;
  $('status').className = 'badge ' + st;

  $('inputCard').hidden = has;
  $('runCard').hidden = !has;
  $('resultsCard').hidden = !has;
  $('list').hidden = !has;
  if (!has) return;

  // Đếm theo nhóm
  const counts = { all: items.length, ok: 0, used: 0, bad: 0, other: 0, pending: 0 };
  for (const it of items) counts[groupOf(it)]++;
  const done = items.length - counts.pending;

  // Thẻ lượt chạy
  const cur = items[s.index];
  $('current').textContent = {
    running: cur && cur.status === 'pending' ? `⏳ Đang đổi: ${cur.code}` : '⏳ Đang chạy…',
    paused: `⏸ Tạm dừng ở code #${s.index + 1}`,
    error: '⚠ Đã dừng do lỗi',
    stopped: '■ Đã dừng',
    done: `✔ Đã xong ${items.length} code`,
  }[st] || '';
  $('progressNum').textContent = `${done}/${items.length}`;
  $('bar').replaceChildren(...['ok', 'used', 'bad', 'other'].map((g) => {
    const span = document.createElement('span');
    span.className = g;
    span.style.width = `${(counts[g] / items.length) * 100}%`;
    return span;
  }));
  $('eta').textContent = (st === 'running' || st === 'paused') && counts.pending
    ? `còn ~${fmtDuration(counts.pending * (s.delayMs + REQUEST_MS))} · trễ ${Math.round(s.delayMs / 1000)}s`
    : '';
  const show = (id, on) => { $(id).hidden = !on; };
  show('pause', st === 'running');
  show('resume', st === 'paused' || st === 'error');
  show('stop', st === 'running' || st === 'paused' || st === 'error');
  show('newList', st === 'done' || st === 'stopped');
  $('error').hidden = !s.error;
  $('error').textContent = s.error || '';

  // Chip lọc
  for (const chip of $('chips').children) {
    const g = chip.dataset.group;
    chip.querySelector('b').textContent = counts[g];
    chip.classList.toggle('active', g === filter);
    chip.classList.toggle('zero', !counts[g] && g !== 'all');
    chip.title = `Lọc: ${GROUP_TITLE[g]}`;
  }

  renderList();
}

function renderList() {
  const rows = visibleItems();
  const st = state.status;
  const frag = document.createDocumentFragment();
  let nowRow = null;

  for (const { it, n } of rows) {
    const isNow = st === 'running' && n === state.index && it.status === 'pending';
    const row = document.createElement('div');
    row.className = `row ${groupOf(it)}${isNow ? ' now' : ''}`;
    row.dataset.code = it.code;
    row.title = (it.label || STATUS_SHORT.pending) + (it.msg ? `\n${it.msg}` : '') + '\n(bấm để copy code)';
    const short = isNow ? 'Đang đổi…' : it.status === 'unknown' ? (it.msg || STATUS_SHORT.unknown) : STATUS_SHORT[it.status];
    for (const [cls, text] of [['idx', n + 1], ['code', it.code], ['st', short]]) {
      const span = document.createElement('span');
      span.className = cls;
      span.textContent = text;
      row.appendChild(span);
    }
    if (isNow) nowRow = row;
    frag.appendChild(row);
  }
  if (!rows.length) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = 'Không có code nào trong mục này.';
    frag.appendChild(empty);
  }
  $('list').replaceChildren(frag);
  $('copy').textContent = `Copy ${rows.length}`;
  $('copy').disabled = !rows.length;

  // Tự cuộn tới code đang đổi, trừ khi người dùng vừa tự cuộn
  if (nowRow && Date.now() - lastUserScroll > 4000) nowRow.scrollIntoView({ block: 'center' });
}

// ---------- sự kiện ----------
$('codes').addEventListener('input', () => {
  const n = parseCodes($('codes').value).length;
  $('count').textContent = `${n} code${n ? ' (đã bỏ trùng)' : ''}`;
});
$('start').onclick = () => {
  const seconds = Math.max(1, Number($('delay').value) || 3);
  filter = 'all';
  send({ type: 'start', text: $('codes').value, delayMs: seconds * 1000 });
};
$('pause').onclick = () => send({ type: 'pause' });
$('resume').onclick = () => send({ type: 'resume' });
$('stop').onclick = () => send({ type: 'stop' });

// "Danh sách mới" xoá kết quả → bấm 2 lần để chắc chắn
let confirmTimer = null;
$('newList').onclick = () => {
  if (!confirmTimer) {
    $('newList').textContent = 'Bấm lần nữa để xoá kết quả';
    confirmTimer = setTimeout(() => { confirmTimer = null; $('newList').textContent = 'Danh sách mới'; }, 3000);
    return;
  }
  clearTimeout(confirmTimer);
  confirmTimer = null;
  $('newList').textContent = 'Danh sách mới';
  send({ type: 'clear' });
};

$('chips').addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  filter = chip.dataset.group;
  render(state);
  $('list').scrollTop = 0;
});
$('search').addEventListener('input', renderList);

$('copy').onclick = async () => {
  const codes = visibleItems().map(({ it }) => it.code);
  await navigator.clipboard.writeText(codes.join('\n'));
  toast(`Đã copy ${codes.length} code (${GROUP_TITLE[filter]})`);
};
$('list').addEventListener('click', async (e) => {
  const row = e.target.closest('.row');
  if (!row) return;
  await navigator.clipboard.writeText(row.dataset.code);
  toast(`Đã copy ${row.dataset.code}`);
});
for (const ev of ['wheel', 'pointerdown', 'keydown']) {
  $('list').addEventListener(ev, () => { lastUserScroll = Date.now(); }, { passive: true });
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === 'state') render(msg.state);
});
send({ type: 'getState' });

// Nếu service worker bị Chrome tắt giữa chừng sẽ không có broadcast nào nữa:
// hỏi lại định kỳ khi đang chạy (việc này cũng đánh thức nó → nó khôi phục thành "Tạm dừng").
setInterval(() => { if (state.status === 'running') send({ type: 'getState' }); }, 5000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) send({ type: 'getState' }); });
