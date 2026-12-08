const DATA_URL = "data/portfolio.json";
const statusEl = document.getElementById("status");

/* Small helper to create an element */
function make(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

/* ---------- Fetch + error handling ---------- */
async function loadPortfolio() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) {
      throw new Error("Request failed with status " + response.status);
    }
    const data = await response.json();
    renderPortfolio(data);
    statusEl.hidden = true;
  } catch (error) {
    statusEl.textContent =
      "Sorry, the portfolio could not be loaded. Please refresh the page or try again later.";
    statusEl.classList.add("error");
  }
}

/* ---------- Rendering ---------- */
function renderPortfolio(data) {
  document.title = data.personalInfo.name + " | Portfolio";
  document.getElementById("site-name").textContent = data.personalInfo.name;

  renderHero(data.personalInfo);
  renderAbout(data.personalInfo);
  renderSkills(data.skills);
  renderProjects(data.projects);
  renderEducation(data.education);
  renderContact(data.personalInfo, data.socialLinks);
  renderFooter(data.personalInfo);
}

function renderHero(info) {
  const home = document.getElementById("home");
  const img = make("img", "", "avatar");
  img.src = info.profileImage;
  img.alt = info.profileAlt;
  img.width = 180;
  img.height = 180;

  const text = make("div");
  const cta = make("a", info.ctaText, "btn");
  cta.href = info.ctaLink;
  text.append(make("h1", info.name), make("p", info.role), make("p", info.tagline), cta);

  home.append(img, text);
}

function renderAbout(info) {
  const section = document.getElementById("about");
  section.append(make("h2", "About Me"), make("p", info.about));
}

function renderSkills(skills) {
  const section = document.getElementById("skills");
  const grid = make("div", "", "grid");

  skills.forEach((group) => {
    const card = make("article", "", "card");
    const list = make("ul", "", "tag-list");
    group.items.forEach((item) => list.append(make("li", item)));
    card.append(make("h3", group.category), list);
    grid.append(card);
  });

  section.append(make("h2", "Skills"), grid);
}

function renderProjects(projects) {
  const section = document.getElementById("projects");
  const filters = make("div", "", "filters");
  const grid = make("div", "", "grid");
  const techs = ["All", ...new Set(projects.flatMap((p) => p.technologies))];

  function showProjects(tech) {
    grid.replaceChildren();

    projects
      .filter((p) => tech === "All" || p.technologies.includes(tech))
      .forEach((p) => {
        const card = make("article", "", "card");

        const img = make("img");
        img.src = p.image;
        img.alt = p.imageAlt;
        img.loading = "lazy";

        const list = make("ul", "", "tag-list");
        p.technologies.forEach((t) => list.append(make("li", t)));

        card.append(img, make("h3", p.title), make("p", p.description), list);
        grid.append(card);
      });

    filters.querySelectorAll("button").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.textContent === tech);
    });
  }

  techs.forEach((tech) => {
    const btn = make("button", tech, "filter-btn");
    btn.type = "button";
    btn.addEventListener("click", () => showProjects(tech));
    filters.append(btn);
  });

  section.append(make("h2", "Projects"), filters, grid);
  showProjects("All");
}

function renderEducation(education) {
  const section = document.getElementById("education");
  const grid = make("div", "", "grid");

  education.forEach((edu) => {
    const card = make("article", "", "card");
    card.append(
      make("h3", edu.institution),
      make("p", edu.program),
      make("p", edu.years),
      make("p", edu.description)
    );
    grid.append(card);
  });

  section.append(make("h2", "Education"), grid);
}

function renderContact(info, socialLinks) {
  const section = document.getElementById("contact");
  const email = make("a", info.email);
  email.href = "mailto:" + info.email;
  const emailLine = make("p", "Email: ");
  emailLine.append(email);

  const list = make("ul", "", "contact-links");
  socialLinks.forEach((s) => {
    const item = make("li");
    const link = make("a", s.label);
    link.href = s.url;
    link.target = "_blank";
    link.rel = "noopener";
    item.append(link);
    list.append(item);
  });

  section.append(make("h2", "Contact"), emailLine, list);
}

function renderFooter(info) {
  const year = new Date().getFullYear();
  document
    .getElementById("site-footer")
    .append(make("p", "© " + year + " " + info.name + ". All rights reserved."));
}

/* ---------- 4 interactive features ---------- */
function setupInteractions() {
  /* 1. Mobile menu */
  const menuToggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  menuToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", open);
  });
  nav.addEventListener("click", (e) => {
    if (e.target.tagName === "A") {
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", false);
    }
  });

  /* 2. Dark / light mode */
  const themeToggle = document.getElementById("theme-toggle");
  themeToggle.addEventListener("click", () => {
    const root = document.documentElement;
    const goDark = root.dataset.theme !== "dark";
    root.dataset.theme = goDark ? "dark" : "light";
    themeToggle.textContent = goDark ? "Light mode" : "Dark mode";
  });

  /* 3. Back-to-top button */
  const topBtn = document.getElementById("back-to-top");
  window.addEventListener("scroll", () => {
    topBtn.hidden = window.scrollY < 300;
  });
  topBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* 4. Project filter -> built inside renderProjects() */
}

setupInteractions();
loadPortfolio();