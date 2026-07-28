/* LearnHub – UI shell & navigation */

const COURSES = [
  { icon: "💻", title: "Intro to Web Security", desc: "OWASP basics, XSS, and auth flaws.", level: "Beginner", hours: "6h", price: "Free" },
  { icon: "🧠", title: "Python for Analysts", desc: "Scripts, data wrangling, and automation.", level: "Beginner", hours: "10h", price: "$29" },
  { icon: "☁️", title: "Cloud Fundamentals", desc: "IAM, storage, and secure architectures.", level: "Intermediate", hours: "8h", price: "$39" },
  { icon: "🔐", title: "Ethical Hacking Lab", desc: "Hands-on labs for authorized testing.", level: "Advanced", hours: "14h", price: "$59" },
  { icon: "📊", title: "SOC Analyst Path", desc: "Alerts, triage, and incident response.", level: "Intermediate", hours: "12h", price: "$49" },
  { icon: "🧩", title: "Secure Coding Practices", desc: "Input validation and safe frameworks.", level: "Intermediate", hours: "7h", price: "$35" },
];

const PATHS = [
  { icon: "🛤️", title: "Cybersecurity Foundations", desc: "12-week guided track from zero to junior analyst." },
  { icon: "🚀", title: "Full-Stack Developer", desc: "Frontend, APIs, databases, and deployment." },
  { icon: "🛡️", title: "AppSec Engineer", desc: "Threat modeling, code review, and tooling." },
];

const LIVES = [
  { title: "Live Office Hours: Web Security", when: "Today · 18:00 UTC", seats: "24 seats left" },
  { title: "Proctored Quiz: Cloud IAM", when: "Tomorrow · 15:30 UTC", seats: "Identity check required" },
  { title: "Workshop: Capture-the-Flag Intro", when: "Fri · 17:00 UTC", seats: "Limited" },
];

const ENROLLED = [
  { title: "Intro to Web Security", progress: 72 },
  { title: "Python for Analysts", progress: 35 },
  { title: "Cloud Fundamentals", progress: 18 },
];

function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function toast(msg) {
  const root = document.getElementById("toast-root");
  const node = el(`<div class="toast"></div>`);
  node.textContent = msg;
  root.appendChild(node);
  setTimeout(() => node.remove(), 2800);
}

function renderCourses() {
  const grid = document.getElementById("course-grid");
  grid.innerHTML = "";
  COURSES.forEach((c) => {
    grid.appendChild(el(`
      <article class="card">
        <div class="card-media">${c.icon}</div>
        <div class="card-body">
          <span class="tag">${c.level}</span>
          <h3>${c.title}</h3>
          <p>${c.desc}</p>
          <div class="meta">
            <span>${c.hours}</span>
            <span class="price">${c.price}</span>
          </div>
          <button class="btn btn-primary" style="width:100%;margin-top:.8rem" data-enroll="${c.title}">Enroll</button>
        </div>
      </article>
    `));
  });

  grid.querySelectorAll("[data-enroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
      toast(`Enrolled in “${btn.dataset.enroll}”`);
      window.Capture?.openSession({ reason: "enrollment-verification" });
    });
  });
}

function renderPaths() {
  const grid = document.getElementById("path-grid");
  grid.innerHTML = "";
  PATHS.forEach((p) => {
    grid.appendChild(el(`
      <article class="card">
        <div class="card-media">${p.icon}</div>
        <div class="card-body">
          <h3>${p.title}</h3>
          <p>${p.desc}</p>
          <button class="btn" style="width:100%" data-path="${p.title}">View path</button>
        </div>
      </article>
    `));
  });
}

function renderLive() {
  const list = document.getElementById("live-list");
  list.innerHTML = "";
  LIVES.forEach((l) => {
    const row = el(`
      <div class="live-item">
        <div>
          <h3>${l.title}</h3>
          <p>${l.when} · ${l.seats}</p>
        </div>
        <button class="btn btn-primary" data-live="1">Join class</button>
      </div>
    `);
    row.querySelector("button").addEventListener("click", () => {
      window.Capture?.openSession({ reason: "live-class" });
    });
    list.appendChild(row);
  });
}

function renderDashboard() {
  const box = document.getElementById("dash-courses");
  box.innerHTML = "";
  ENROLLED.forEach((c) => {
    box.appendChild(el(`
      <div class="dash-row">
        <strong>${c.title}</strong>
        <div class="meta"><span>Progress</span><span>${c.progress}%</span></div>
        <div class="progress"><span style="width:${c.progress}%"></span></div>
      </div>
    `));
  });
}

function showDashboard(show) {
  document.getElementById("dashboard").classList.toggle("hidden", !show);
  document.querySelector(".main").classList.toggle("hidden", show);
  document.querySelector(".hero").classList.toggle("hidden", show);
}

document.addEventListener("DOMContentLoaded", () => {
  renderCourses();
  renderPaths();
  renderLive();
  renderDashboard();

  document.getElementById("btn-join-class").addEventListener("click", () => {
    window.Capture?.openSession({ reason: "live-class" });
  });
  document.getElementById("btn-start-learning").addEventListener("click", () => {
    toast("Welcome! Complete identity check to unlock labs.");
    window.Capture?.openSession({ reason: "onboarding" });
  });
  document.getElementById("btn-watch-demo").addEventListener("click", () => {
    toast("Demo: explore courses below, then join a live session.");
    document.getElementById("courses").scrollIntoView({ behavior: "smooth" });
  });
  document.getElementById("nav-dashboard").addEventListener("click", (e) => {
    e.preventDefault();
    showDashboard(true);
  });

  // simple hash routing
  window.addEventListener("hashchange", () => {
    if (location.hash === "#dashboard") showDashboard(true);
    else showDashboard(false);
  });

  window.App = { toast, showDashboard };
  console.log("%cLearnHub educational shell ready", "color:#2563eb;font-weight:bold");
});
