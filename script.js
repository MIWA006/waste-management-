const API_URL = "http://localhost/waste-reporter/backend/api"; 

/* ==================== REGISTER ==================== */
const regForm = document.getElementById("registerForm");
if (regForm) {
  regForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("regUser").value;
    const matric = document.getElementById("regMatric").value;

    // Validate matric number format (e.g., CSC/2019/1234)
    const matricPattern = /^[A-Z]{3}\/\d{4}\/\d{4}$/;
    if (!matricPattern.test(matric)) {
      alert("Invalid Matric Number format. Example: CSC/2019/1234");
      return;
    }

    const res = await fetch(`${API_URL}/register.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password: matric })
    });

    const data = await res.json();
    alert(data.message);

    if (data.status === "success") {
      window.location.href = "login.html";
    }
  });
}

/* ==================== LOGIN ==================== */
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const username = document.getElementById("loginUser").value;
    const matric = document.getElementById("loginPass").value;

    const res = await fetch(`${API_URL}/login.php`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password: matric })
    });

    const data = await res.json();
    if (data.status === "success") {
      localStorage.setItem("user", JSON.stringify(data.user));
      alert("Login successful!");
      window.location.href = "dashboard.html";
    } else {
      alert(data.message);
    }
  });
}

/* ==================== LOGOUT ==================== */
function logoutUser() {
  localStorage.removeItem("user");
  alert("You have been logged out.");
  window.location.href = "index.html";
}

/* ==================== REPORT WASTE ==================== */
const reportForm = document.getElementById("reportForm");
if (reportForm) {
  reportForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) {
      alert("You must log in first.");
      window.location.href = "login.html";
      return;
    }

    const location = document.getElementById("location").value;
    const description = document.getElementById("description").value;
    const quantity = document.getElementById("quantity").value;
    const image = document.getElementById("image").files[0];

    const formData = new FormData();
    formData.append("user_id", user.id);
    formData.append("location", location);
    formData.append("description", description);
    formData.append("quantity", quantity);
    if (image) formData.append("image", image);

    const res = await fetch(`${API_URL}/submit_report.php`, {
      method: "POST",
      body: formData
    });

    const data = await res.json();
    alert(data.message);
    if (data.status === "success") {
      reportForm.reset();
      fetchReports(); // reload reports
    }
  });
}

/* ==================== FETCH ALL REPORTS ==================== */
async function fetchReports() {
  const reportList = document.getElementById("reportList");
  if (!reportList) return;

  const res = await fetch(`${API_URL}/get_reports.php`);
  const data = await res.json();

  reportList.innerHTML = "";
  if (data.length === 0) {
    reportList.innerHTML = "<p>No reports yet.</p>";
    return;
  }

  data.forEach(r => {
    const div = document.createElement("div");
    div.className = "report";
    div.innerHTML = `
      <p><strong>Location:</strong> ${r.location}</p>
      <p><strong>Description:</strong> ${r.description}</p>
      <p><strong>Quantity:</strong> ${r.quantity}</p>
      ${r.image ? `<img src="${API_URL}/uploads/${r.image}" alt="Waste Image">` : ""}
      <p><em>Reported by ${r.username} on ${r.date}</em></p>
    `;
    reportList.appendChild(div);
  });
}
fetchReports();

/* ==================== FETCH USER'S DASHBOARD REPORTS ==================== */
async function fetchUserReports() {
  const userReports = document.getElementById("userReports");
  if (!userReports) return;

  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) {
    alert("Login required.");
    window.location.href = "login.html";
    return;
  }

  const res = await fetch(`${API_URL}/get_user_reports.php?user_id=${user.id}`);
  const data = await res.json();

  userReports.innerHTML = "";
  if (data.length === 0) {
    userReports.innerHTML = "<p>You have not submitted any reports yet.</p>";
    return;
  }

  data.forEach(r => {
    const div = document.createElement("div");
    div.className = "report";
    div.innerHTML = `
      <p><strong>Location:</strong> ${r.location}</p>
      <p><strong>Description:</strong> ${r.description}</p>
      <p><strong>Quantity:</strong> ${r.quantity}</p>
      ${r.image ? `<img src="${API_URL}/uploads/${r.image}" alt="Waste Image">` : ""}
      <p><em>Status: ${r.status}</em></p>
    `;
    userReports.appendChild(div);
  });
}
fetchUserReports();