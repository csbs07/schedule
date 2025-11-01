function renderDashboard(role) {
  // Ensure content div exists
  const content = document.getElementById('content');
  if (!content) return;

  // Fallback for role
  if (!role) role = localStorage.getItem('currentRole') || 'User';

  const userName = localStorage.getItem('currentUserName') || role.charAt(0).toUpperCase() + role.slice(1);

  content.innerHTML = `
    <div class="dashboard-container">
      <div class="welcome-section">
        <h1>Welcome, ${userName} 👋</h1>
        <h3>Role: ${role.toUpperCase()}</h3>
      </div>

      <div class="college-banner">
        <img src="img1.png" 
             alt="College Campus" class="banner-img" />
      </div>

      <div class="about-section">
        <h2>About Our College</h2>
        <p>
          Our institution stands as a beacon of academic excellence, dedicated to nurturing innovation,
          leadership, and lifelong learning. With a strong commitment to research and holistic education,
          we empower students to thrive in a fast-changing world.
        </p>
      </div>

      <div class="about-department">
        <h2>About the Department of Computer Science</h2>
        <p>
          The Department of Computer Science offers programs that blend theory with practical application,
          encouraging students to explore emerging technologies in AI, Machine Learning, Data Science,
          and Software Engineering. Our faculty and infrastructure ensure students gain both 
          technical expertise and problem-solving skills essential for modern industries.
        </p>
      </div>
    </div>
  `;
}

// 🧩 Inject styles only once
if (!document.getElementById('dashboardStyles')) {
  const style = document.createElement('style');
  style.id = 'dashboardStyles';
  style.textContent = `
    .dashboard-container {
      padding: 20px;
      text-align: center;
      animation: fadeIn 0.5s ease-in-out;
    }
    .welcome-section h1 {
      color: var(--text-color, #2b2b52);
      margin-bottom: 10px;
      font-size: 2rem;
    }
    .welcome-section h3 {
      color: var(--text-muted, #555);
      margin-bottom: 20px;
    }
    .banner-img {
      width: 100%;
      max-height: 300px;
      object-fit: cover;
      border-radius: 12px;
      margin: 10px 0 30px 0;
      box-shadow: 0 4px 10px rgba(0,0,0,0.1);
    }
    .about-section, .about-department {
      text-align: left;
      max-width: 900px;
      margin: 0 auto 30px auto;
      background: var(--card-bg, #fff);
      padding: 20px;
      border-radius: 12px;
      box-shadow: 0 4px 8px rgba(0,0,0,0.05);
    }
    body.dark .about-section, body.dark .about-department {
      background: #222;
      color: #eee;
    }
    .about-section h2, .about-department h2 {
      color: #1b3c88;
      margin-bottom: 10px;
    }
    @keyframes fadeIn {
      from {opacity: 0; transform: translateY(10px);}
      to {opacity: 1; transform: translateY(0);}
    }
  `;
  document.head.appendChild(style);
}
