function renderStaffPage() {
  const content = document.getElementById('content');
  const role = localStorage.getItem('currentRole');
  let staffData = JSON.parse(localStorage.getItem('staffList')) || [];

  if (role === 'staff') {
    renderStaffAdmin(content, staffData);
  } else {
    renderStudentStaffList(content, staffData);
  }
}

/* ---------------- STAFF ADMIN VIEW ---------------- */

function renderStaffAdmin(content, staffData) {
  content.innerHTML = `
    <h2>Staff Management</h2>
    <div class="btn-row">
      <button id="addStaffBtn">➕ Add Staff</button>
    </div>
    <div id="staffListContainer" class="staff-scroll"></div>
  `;
  renderStaffList(staffData);
  document.getElementById('addStaffBtn').onclick = () => openStaffForm();
}

function renderStaffList(staffData) {
  const container = document.getElementById('staffListContainer');
  container.innerHTML = '';

  if (staffData.length === 0) {
    container.innerHTML = `<p>No staff records yet.</p>`;
    return;
  }

  staffData.forEach((s, i) => {
    const div = document.createElement('div');
    div.className = 'staff-card';
    div.innerHTML = `
      <img src="${s.img || 'https://via.placeholder.com/120'}" alt="Staff photo" class="staff-photo">
      <h3>${s.name}</h3>
      <p><strong>Department:</strong> ${s.department}</p>
      <p><strong>Courses:</strong> ${s.courses?.join(', ') || '-'}</p>
      <p><strong>Email:</strong> ${s.email}</p>
      <div class="staff-actions">
        <button class="editBtn" data-index="${i}">✏️ Edit</button>
        <button class="delBtn" data-index="${i}">🗑️ Delete</button>
      </div>
    `;
    container.appendChild(div);
  });

  document.querySelectorAll('.editBtn').forEach(b =>
    b.onclick = e => openStaffForm(e.target.dataset.index)
  );
  document.querySelectorAll('.delBtn').forEach(b =>
    b.onclick = e => deleteStaff(e.target.dataset.index)
  );
}

function openStaffForm(index = null) {
  let staffData = JSON.parse(localStorage.getItem('staffList')) || [];
  const existing = index !== null
    ? staffData[index]
    : { name: '', department: '', courses: [], email: '', img: '' };

  const content = document.getElementById('content');
  content.innerHTML = `
    <h2>${index !== null ? 'Edit' : 'Add'} Staff</h2>
    <label>Upload Photo</label>
    <input id="staffImgFile" type="file" accept="image/*" />
    <div id="previewContainer">
      ${existing.img ? `<img src="${existing.img}" class="preview-img" />` : ''}
    </div>
    <label>Name</label>
    <input id="staffName" value="${existing.name}" />
    <label>Department</label>
    <input id="staffDept" value="${existing.department}" />
    <label>Courses (comma separated)</label>
    <input id="staffCourses" value="${existing.courses?.join(', ') || ''}" />
    <label>Email</label>
    <input id="staffEmail" type="email" value="${existing.email}" />
    <div class="btn-row">
      <button id="saveStaffBtn">${index !== null ? 'Update' : 'Save'}</button>
      <button id="cancelBtn">Cancel</button>
    </div>
  `;

  let imageBase64 = existing.img;

  // 🖼️ Preview uploaded image
  const fileInput = document.getElementById('staffImgFile');
  fileInput.onchange = e => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = evt => {
        imageBase64 = evt.target.result;
        document.getElementById('previewContainer').innerHTML =
          `<img src="${imageBase64}" class="preview-img" />`;
      };
      reader.readAsDataURL(file);
    }
  };

  document.getElementById('saveStaffBtn').onclick = () => {
    const name = document.getElementById('staffName').value.trim();
    const department = document.getElementById('staffDept').value.trim();
    const email = document.getElementById('staffEmail').value.trim();
    const courses = document.getElementById('staffCourses').value
      .split(',')
      .map(c => c.trim())
      .filter(c => c);

    if (!name || !department || !email) {
      alert('Please fill all required fields');
      return;
    }

    const staff = { img: imageBase64, name, department, courses, email };

    if (index !== null) {
      staffData[index] = staff;
      alert('Staff updated successfully!');
    } else {
      staffData.push(staff);
      alert('New staff added!');
    }

    localStorage.setItem('staffList', JSON.stringify(staffData));
    renderStaffPage();
  };

  document.getElementById('cancelBtn').onclick = () => renderStaffPage();
}

function deleteStaff(index) {
  let staffData = JSON.parse(localStorage.getItem('staffList')) || [];
  if (confirm(`Delete ${staffData[index].name}?`)) {
    staffData.splice(index, 1);
    localStorage.setItem('staffList', JSON.stringify(staffData));
    renderStaffPage();
  }
}

/* ---------------- STUDENT VIEW ---------------- */

function renderStudentStaffList(content, staffData) {
  content.innerHTML = `
    <h2>Our Faculty</h2>
    <div id="staffListContainer" class="staff-scroll"></div>
  `;

  const container = document.getElementById('staffListContainer');
  if (staffData.length === 0) {
    container.innerHTML = `<p>No staff details available.</p>`;
    return;
  }

  staffData.forEach(s => {
    const div = document.createElement('div');
    div.className = 'staff-card';
    div.innerHTML = `
      <img src="${s.img || 'https://via.placeholder.com/120'}" alt="Staff photo" class="staff-photo">
      <h3>${s.name}</h3>
      <p><strong>Department:</strong> ${s.department}</p>
      <p><strong>Courses:</strong> ${s.courses?.join(', ') || '-'}</p>
      <p><strong>Email:</strong> <a href="mailto:${s.email}" class="email-link">${s.email}</a></p>
    `;
    container.appendChild(div);
  });
}

/* ---------------- STYLES ---------------- */

const style = document.createElement('style');
style.textContent = `
.staff-scroll {
  max-height: 450px;
  overflow-y: auto;
  padding: 10px;
}
.staff-card {
  background: var(--card-bg, #fff);
  color: var(--text-color, #000);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  padding: 15px;
  margin-bottom: 15px;
  text-align: center;
}
.staff-photo {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 10px;
}
.preview-img {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  margin-top: 10px;
  object-fit: cover;
}
.staff-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 8px;
}
.staff-actions button {
  background: #0047ab;
  color: white;
  border: none;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
}
.staff-actions button:hover {
  background: #ffcc00;
  color: #0047ab;
}
.email-link {
  color: #0066cc;
  text-decoration: none;
}
.email-link:hover {
  text-decoration: underline;
}
@media(max-width:600px){
  .staff-card { font-size: 0.9rem; padding: 10px; }
}
`;
document.head.appendChild(style);
