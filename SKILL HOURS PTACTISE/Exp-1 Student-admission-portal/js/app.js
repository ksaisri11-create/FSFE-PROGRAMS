const PROGRAMMES = [
  { id: 1, title: "B.Tech Computer Science & Engineering", level: "ug", duration: "4 Years", seats: 240, fee: "₹2,40,000 / yr" },
  { id: 2, title: "B.Tech Artificial Intelligence & Data Science", level: "ug", duration: "4 Years", seats: 180, fee: "₹2,50,000 / yr" },
  { id: 3, title: "B.Tech Electronics & Communication", level: "ug", duration: "4 Years", seats: 120, fee: "₹2,10,000 / yr" },
  { id: 4, title: "M.Tech Cyber Security", level: "pg", duration: "2 Years", seats: 60, fee: "₹1,60,000 / yr" }
];

// Seed default sample application for testing
const DEFAULT_APPS = [
  { id: "APP-2026-101", fullName: "Rahul Verma", programme: "B.Tech CSE", percentage: "92.4", status: "Document Verification Complete", step: 2 }
];

const getApplications = () => JSON.parse(localStorage.getItem("kl_admissions")) || DEFAULT_APPS;
const saveApplications = (apps) => localStorage.setItem("kl_admissions", JSON.stringify(apps));

// 1. Theme Persistence across all pages
const themeBtn = document.getElementById("theme-toggle");
const savedTheme = localStorage.getItem("theme") || "light";
document.documentElement.setAttribute("data-theme", savedTheme);

themeBtn?.addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("theme", next);
});

// 2. Page 1: Programme Explorer with Event Delegation
const grid = document.getElementById("programme-grid");
const filterBar = document.querySelector(".filter-bar");

function renderProgrammes(filter = "all") {
  if (!grid) return;
  const list = filter === "all" ? PROGRAMMES : PROGRAMMES.filter(p => p.level === filter);
  grid.innerHTML = list.map(p => `
    <article class="card">
      <div>
        <span class="badge">${p.level.toUpperCase()}</span>
        <h3 style="margin-top:0.5rem;">${p.title}</h3>
        <p style="color:var(--muted); margin-top:0.4rem;">Duration: ${p.duration} • Intake: ${p.seats}</p>
        <p style="font-weight:700; margin-top:0.5rem;">Tuition: ${p.fee}</p>
      </div>
      <a href="apply.html?prog=${encodeURIComponent(p.title)}" class="btn-primary" style="text-align:center;text-decoration:none;">Apply Now</a>
    </article>
  `).join("");
}

if (grid) {
  renderProgrammes();
  filterBar.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    renderProgrammes(btn.dataset.filter);
  });
}

// 3. Page 2: Application Form Validation & Submission
const admissionForm = document.getElementById("admission-form");
if (admissionForm) {
  // Pre-select programme if passed in URL query string
  const params = new URLSearchParams(window.location.search);
  const preselect = params.get("prog");
  if (preselect) {
    const selectEl = document.getElementById("programme");
    [...selectEl.options].forEach(opt => {
      if (preselect.includes(opt.value) && opt.value !== "") selectEl.value = opt.value;
    });
  }

  admissionForm.addEventListener("submit", (e) => {
    e.preventDefault();
    let isValid = true;

    admissionForm.querySelectorAll("input, select").forEach(field => {
      const errorEl = field.parentElement.querySelector(".error-msg");
      if (!field.checkValidity()) {
        isValid = false;
        errorEl.textContent = field.validationMessage;
      } else {
        errorEl.textContent = "";
      }
    });

    if (!isValid) return;

    const apps = getApplications();
    const newId = `APP-2026-${101 + apps.length}`;
    const newRecord = {
      id: newId,
      fullName: admissionForm.fullName.value.trim(),
      programme: admissionForm.programme.value,
      percentage: admissionForm.percentage.value,
      status: "Application Submitted — Pending Review",
      step: 1
    };

    apps.push(newRecord);
    saveApplications(apps);

    const banner = document.getElementById("submission-banner");
    banner.textContent = `Application Submitted! Your Tracking ID is ${newId}. Save this ID to track status.`;
    banner.classList.remove("hidden");
    admissionForm.reset();
  });
}

// 4. Page 3: Status Dashboard Lookup
const lookupForm = document.getElementById("lookup-form");
const statusResult = document.getElementById("status-result");

function renderStatus(app) {
  if (!app) {
    statusResult.innerHTML = `<p style="color:var(--danger);font-weight:600;">No application found with that ID. Try <code>APP-2026-101</code>.</p>`;
    return;
  }
  statusResult.innerHTML = `
    <h2>Applicant: ${app.fullName} (${app.id})</h2>
    <p><strong>Programme:</strong> ${app.programme} | <strong>Qualifying Score:</strong> ${app.percentage}%</p>
    <p style="margin-top:0.5rem;"><strong>Current Stage:</strong> ${app.status}</p>
    <div class="stepper">
      <div class="step ${app.step >= 1 ? "done" : ""}">1. Form Submitted</div>
      <div class="step ${app.step >= 2 ? "done" : ""}">2. Document Verification</div>
      <div class="step ${app.step >= 3 ? "done" : ""}">3. Offer Letter Issued</div>
    </div>
  `;
}

if (lookupForm) {
  renderStatus(getApplications()[0]); // Show default record initially
  lookupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const query = document.getElementById("appIdInput").value.trim().toUpperCase();
    const match = getApplications().find(a => a.id === query);
    renderStatus(match);
  });
}