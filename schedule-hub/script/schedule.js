// schedule.js — reliable schedule manager that reads/writes localStorage

// Prefer values exported by main.js, fallback to sensible defaults
const GLOBAL_DAYS = window.days || ['Monday','Tuesday','Wednesday','Thursday','Friday'];
const GLOBAL_SLOTS = window.timeSlots || [
  '9:00 - 9:50','9:50 - 10:40','11:00 - 11:50',
  '11:50 - 12:40','1:40 - 2:30','2:30 - 3:20','3:20 - 5:00'
];

// Helper to get DOM content area each time (keeps fresh)
function getContent() { return document.getElementById('content'); }

// Helper: read staffData (schedules) from localStorage
function readStaffData() {
  return JSON.parse(localStorage.getItem('staffData')) || {};
}

// Helper: save staffData to localStorage
function saveStaffData(data) {
  localStorage.setItem('staffData', JSON.stringify(data));
}

// Helper: read staff profiles (staffList) — used to pick staff names
function readStaffProfiles() {
  return JSON.parse(localStorage.getItem('staffList')) || [];
}

// MAIN: render schedule management page
function renderSchedulePage() {
  const currentRole = localStorage.getItem('currentRole');
  const content = getContent();
  if (currentRole !== 'staff') {
    content.innerHTML = '<h3>Access Denied — only staff can manage schedules.</h3>';
    return;
  }

  // load fresh data
  const staffData = readStaffData();

  content.innerHTML = `
    <h2>Manage Staff Schedules</h2>
    <div class="btn-row" style="margin-bottom:12px">
      <button id="addBtn">Add / Edit Schedule</button>
      <button id="removeBtn">Remove Staff Schedule</button>
    </div>
    <div id="scheduleList" class="staff-list"></div>
  `;

  renderScheduleList(); // populate list

  document.getElementById('addBtn').onclick = () => showAddEditForm();
  document.getElementById('removeBtn').onclick = () => showRemoveStaffForm();
}

// Show compact readable schedule list for all staff
function renderScheduleList() {
  const content = getContent();
  const container = document.getElementById('scheduleList');
  const staffData = readStaffData();

  container.innerHTML = '';
  const names = Object.keys(staffData);
  if (names.length === 0) {
    container.innerHTML = '<p>No schedules yet. Click "Add / Edit Schedule" to create one.</p>';
    return;
  }

  names.forEach(name => {
    const scheduleObj = staffData[name]; // { Monday: [..], Tuesday: [..] ... }
    // Build readable summary
    const rows = [];
    GLOBAL_DAYS.forEach(day => {
      const arr = scheduleObj[day] || [];
      if (arr.length) {
        const dayText = arr.map(e => `${e.time} — ${e.subject} (${e.room})`).join('<br>');
        rows.push(`<strong>${day}:</strong><br>${dayText}`);
      }
    });

    const div = document.createElement('div');
    div.className = 'staff-item';
    div.style.marginBottom = '12px';
    div.innerHTML = `
      <h4 style="margin-bottom:6px">${name}</h4>
      <div style="font-size:0.95rem; color:#333">${rows.join('<br><br>')}</div>
    `;
    container.appendChild(div);
  });
}

// Show form to add or edit schedule for a staff member
// If options.indexProvided true, we can pre-fill fields for quick editing (not per-entry edit now)
function showAddEditForm() {
  const content = getContent();
  const staffProfiles = readStaffProfiles();
  const staffNamesOptions = staffProfiles.length
    ? staffProfiles.map(s => `<option value="${s.name}">${s.name}</option>`).join('')
    : '';

  content.innerHTML = `
    <h3>Add / Edit Staff Schedule</h3>
    <label>Select Staff (or type new)</label>
    <div style="display:flex;gap:8px;flex-wrap:wrap">
      <select id="selStaff">${staffNamesOptions}<option value="">-- New name --</option></select>
      <input id="newStaffInput" placeholder="Or type staff name" style="flex:1" />
    </div>

    <label>Day</label>
    <select id="daySel">${GLOBAL_DAYS.map(d => `<option>${d}</option>`).join('')}</select>

    <label>Time Slot</label>
    <select id="timeSel">${GLOBAL_SLOTS.map(t => `<option>${t}</option>`).join('')}</select>

    <label>Subject</label>
    <input id="subj" placeholder="Subject name" />

    <label>Room</label>
    <input id="room" placeholder="Room/Lab number" />

    <div style="margin-top:12px" class="btn-row">
      <button id="saveBtn">Save / Update</button>
      <button id="backBtn">Back</button>
    </div>
  `;

  // autofill newStaffInput when select changes (make it convenient)
  const selStaff = document.getElementById('selStaff');
  const newStaffInput = document.getElementById('newStaffInput');
  selStaff.onchange = () => { newStaffInput.value = selStaff.value; };

  document.getElementById('saveBtn').onclick = saveScheduleFromForm;
  document.getElementById('backBtn').onclick = renderSchedulePage;
}

// Save schedule from Add/Edit form
function saveScheduleFromForm() {
  const nameInput = document.getElementById('newStaffInput').value.trim();
  const sel = document.getElementById('selStaff').value.trim();
  const name = nameInput || sel; // priority to typed name
  const day = document.getElementById('daySel').value;
  const time = document.getElementById('timeSel').value;
  const subject = document.getElementById('subj').value.trim();
  const room = document.getElementById('room').value.trim();

  if (!name) { alert('Please choose or type a staff name.'); return; }
  if (!subject || !room) { alert('Please fill subject and room.'); return; }

  const staffData = readStaffData();
  if (!staffData[name]) staffData[name] = {};
  if (!staffData[name][day]) staffData[name][day] = [];

  // prevent duplicate same-time entry for that staff/day; if exists, update it
  const idx = staffData[name][day].findIndex(e => e.time === time);
  const entry = { time, subject, room };
  if (idx >= 0) staffData[name][day][idx] = entry;
  else staffData[name][day].push(entry);

  saveStaffData(staffData);
  alert('Schedule saved.');
  renderSchedulePage();
}

// Remove staff schedule (delete staff entirely from staffData)
function showRemoveStaffForm() {
  const content = getContent();
  const staffData = readStaffData();
  const names = Object.keys(staffData);
  if (names.length === 0) {
    alert('No staff schedules to remove.');
    renderSchedulePage();
    return;
  }

  content.innerHTML = `
    <h3>Remove Staff Schedule</h3>
    <label>Select staff</label>
    <select id="rmSel">${names.map(n => `<option>${n}</option>`).join('')}</select>
    <div class="btn-row" style="margin-top:12px">
      <button id="doDelBtn">Delete</button>
      <button id="backBtn">Back</button>
    </div>
  `;

  document.getElementById('doDelBtn').onclick = () => {
    const name = document.getElementById('rmSel').value;
    if (!confirm(`Delete all schedules for ${name}?`)) return;
    const sd = readStaffData();
    delete sd[name];
    saveStaffData(sd);
    alert('Deleted.');
    renderSchedulePage();
  };
  document.getElementById('backBtn').onclick = renderSchedulePage;
}
