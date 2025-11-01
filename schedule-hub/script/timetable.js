// timetable.js — connected with main.js + schedule.js

function renderTimetablePage() {
  const content = document.getElementById('content');
  const staffData = JSON.parse(localStorage.getItem('staffData')) || {};
  const staffNames = Object.keys(staffData);

  content.innerHTML = `
    <h2>Staff Timetable</h2>
    <div class="search-box" style="position:relative; max-width:400px;">
      <input type="text" id="staffSearch" placeholder="Search staff by name..." autocomplete="off" />
      <button id="searchBtn">Search</button>
      <ul id="suggestions" 
          style="list-style:none;position:absolute;top:40px;left:0;width:100%;background:white;border:1px solid #ccc;
          border-radius:6px;max-height:150px;overflow-y:auto;z-index:10;display:none;">
      </ul>
    </div>
    <div id="tableContainer" style="margin-top:20px;"></div>
  `;

  const input = document.getElementById('staffSearch');
  const suggestBox = document.getElementById('suggestions');
  const searchBtn = document.getElementById('searchBtn');

  // when typing or clicking, show suggestions
  input.addEventListener('input', showSuggestions);
  input.addEventListener('focus', showSuggestions);

  function showSuggestions() {
    const query = input.value.trim().toLowerCase();
    const filtered = staffNames.filter(n => n.toLowerCase().includes(query));
    if (filtered.length === 0) {
      suggestBox.style.display = 'none';
      return;
    }
    suggestBox.innerHTML = filtered
      .map(name => `<li class="suggest-item" style="padding:6px 10px;cursor:pointer;">${name}</li>`)
      .join('');
    suggestBox.style.display = 'block';

    // add click listeners
    suggestBox.querySelectorAll('.suggest-item').forEach(li => {
      li.addEventListener('click', () => {
        input.value = li.textContent;
        suggestBox.style.display = 'none';
        displayTimetable(li.textContent);
      });
    });
  }

  // Hide suggestion list when clicked outside
  document.addEventListener('click', e => {
    if (!e.target.closest('.search-box')) suggestBox.style.display = 'none';
  });

  // Manual search click
  searchBtn.onclick = () => {
    const name = input.value.trim();
    if (!name) { alert('Enter or select a staff name'); return; }
    displayTimetable(name);
  };
}

function displayTimetable(name) {
  const staffData = JSON.parse(localStorage.getItem('staffData')) || {};
  const data = staffData[name];
  const container = document.getElementById('tableContainer');

  if (!data) {
    container.innerHTML = `<p>No timetable found for <strong>${name}</strong>.</p>`;
    return;
  }

  const days = window.days || ['Monday','Tuesday','Wednesday','Thursday','Friday'];
  const timeSlots = window.timeSlots || [
    '9:00 - 9:50','9:50 - 10:40','11:00 - 11:50',
    '11:50 - 12:40','1:40 - 2:30','2:30 - 3:20','3:20 - 5:00'
  ];

  let table = '<table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;width:100%;max-width:900px;">';
  table += '<thead><tr><th>Time</th>';
  days.forEach(d => table += `<th>${d}</th>`);
  table += '</tr></thead><tbody>';

  timeSlots.forEach(slot => {
    table += `<tr><td><strong>${slot}</strong></td>`;
    days.forEach(day => {
      const entry = (data[day] || []).find(s => s.time === slot);
      table += entry
        ? `<td><div class="slot"><strong>${entry.subject}</strong><div class="room" style="font-size:0.85em;color:#555">${entry.room}</div></div></td>`
        : '<td></td>';
    });
    table += '</tr>';
  });
  table += '</tbody></table>';

  container.innerHTML = `<h3>${name}'s Timetable</h3>` + table;
}
