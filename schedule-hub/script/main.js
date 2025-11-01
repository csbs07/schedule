const loginForm = document.getElementById('loginForm');
const loginPage = document.getElementById('loginPage');
const homePage = document.getElementById('homePage');
const menu = document.getElementById('menu');
const content = document.getElementById('content');
const hamburger = document.getElementById('hamburger');
const sideMenu = document.getElementById('sideMenu');
const logoutBtn = document.getElementById('logoutBtn');
const themeToggle = document.getElementById('themeToggle');

const validPasswords = { student: 'std@as', staff: 'staff@as' };
const menus = {
  student: ['Dashboard', 'Timetable', 'Staff', 'Notice'],
  staff: ['Dashboard', 'Timetable', 'Schedule', 'Staff', 'Notice']
};

const timeSlots = [
  '9:00 - 9:50','9:50 - 10:40','11:00 - 11:50',
  '11:50 - 12:40','1:40 - 2:30','2:30 - 3:20','3:20 - 5:00'
];
const days = ['Monday','Tuesday','Wednesday','Thursday','Friday'];

/*let staffData = JSON.parse(localStorage.getItem('staffData')) || {
  "Meera": {
    "Monday":[{time:'9:00 - 9:50',subject:'Calculus I',room:'Room 301'}],
    "Tuesday":[{time:'11:00 - 11:50',subject:'Computer Science',room:'Auditorium'}],
    "Wednesday":[{time:'13:00 - 13:50',subject:'Physics Lab',room:'Lab 103'}],
    "Friday":[{time:'14:00 - 15:00',subject:'Data Structures',room:'Room 405'}]
  }
};*/

let role = null;

// 🌙 Theme toggle
if (localStorage.getItem('theme') === 'dark') {
  document.body.classList.add('dark');
  themeToggle.textContent = '🌙';
}
themeToggle.onclick = () => {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  themeToggle.textContent = isDark ? '🌙' : '🌞';
};

// 🔐 Login
loginForm.addEventListener('submit', e => {
  e.preventDefault();
  role = document.getElementById('role').value;
  const pass = document.getElementById('password').value.trim();
  if (!role || pass !== validPasswords[role]) {
    alert('Invalid login credentials');
    return;
  }
loginPage.style.display = 'none';
homePage.style.display = 'block';
logoutBtn.classList.remove('hidden');

// ✅ Save role so staff.js knows if you're admin or student
/*localStorage.setItem('currentRole', role);
localStorage.setItem('currentUserName', enteredName);*/

 localStorage.setItem('currentRole', role);
  localStorage.setItem('currentUserName', username);


buildMenu(role);

});

// 📜 Build menu inside sidebar
function buildMenu(role) {
  menu.innerHTML = '';
  menus[role].forEach((item, i) => {
    const d = document.createElement('div');
    d.textContent = item;
    if (i === 0) d.classList.add('active');
    d.onclick = () => {
      menu.querySelectorAll('div').forEach(x => x.classList.remove('active'));
      d.classList.add('active');
      sideMenu.classList.remove('show');
      content.classList.remove('shifted');
      loadContent(item.toLowerCase());
    };
    menu.appendChild(d);
  });
  loadContent('dashboard');
}

// 🍔 Hamburger toggle
hamburger.onclick = () => {
  sideMenu.classList.toggle('show');
  content.classList.toggle('shifted');
};

// 🚪 Logout
logoutBtn.onclick = () => {
  if (confirm('Logout from Schedule Hub?')) {
    role = null;
    homePage.style.display = 'none';
    loginPage.style.display = 'block';
    logoutBtn.classList.add('hidden');
    sideMenu.classList.remove('show');
    content.classList.remove('shifted');
  }
};
//localStorage.setItem('currentRole', role);


// 🧭 Page loader
function loadContent(page) {
  if (page === 'dashboard') renderDashboard(role);
  else if (page === 'timetable') renderTimetablePage();
  else if (page === 'schedule') renderSchedulePage();
  else if (page === 'notice') renderNotice();
  else if (page === 'staff') renderStaffPage();
}
