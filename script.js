// Renders content.js into the page. Logic only: no copy, no styling.
(function () {
  const P = window.PORTFOLIO;
  const $ = (sel) => document.querySelector(sel);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  };
  const link = (href, text, cls) => {
    const a = el("a", cls, text);
    a.href = href;
    if (/^https?:/.test(href)) {
      a.target = "_blank";
      a.rel = "noopener";
    }
    return a;
  };

  // Simple bindings
  const initials = P.name.split(" ").map((w) => w[0]).join("");
  document.querySelectorAll("[data-bind]").forEach((n) => {
    const key = n.dataset.bind;
    n.textContent = key === "initials" ? initials : P[key] || "";
  });

  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const ctaGithub = $("#cta-github");
  if (ctaGithub && P.links && P.links.github) ctaGithub.href = P.links.github;

  // About
  const aboutBody = $("#about-body");
  if (aboutBody && P.about) {
    aboutBody.innerHTML = "";
    P.about.forEach((p) => aboutBody.append(el("p", null, p)));
  }

  // Projects
  const projectGrid = $("#project-grid");
  if (projectGrid && P.projects) {
    projectGrid.innerHTML = "";
    P.projects.forEach((proj) => {
      const card = el("article", "card");
      const head = el("div", "card__head");
      head.append(el("h3", "card__title", proj.title));
      if (proj.status) head.append(el("span", "badge", proj.status));
      card.append(head, el("p", "card__summary", proj.summary));

      if (proj.highlights?.length) {
        const ul = el("ul", "card__list");
        proj.highlights.forEach((h) => ul.append(el("li", null, h)));
        card.append(ul);
      }

      const tags = el("ul", "tags mono");
      proj.tags.forEach((t) => tags.append(el("li", null, t)));
      card.append(tags);

      const links = el("div", "card__links");
      if (proj.repo) links.append(link(proj.repo, "Code ↗"));
      if (proj.live) links.append(link(proj.live, "Live ↗"));
      if (links.children.length) card.append(links);

      projectGrid.append(card);
    });
  }

  // Experience (section stays hidden until there's data)
  const expSection = $("#experience-section");
  const expList = $("#experience-list");
  if (P.experience?.length && expSection && expList) {
    expSection.hidden = false;
    expList.innerHTML = "";
    P.experience.forEach((job) => {
      const li = el("li", "timeline__item");
      li.append(
        el("p", "timeline__period mono", job.period),
        el("h3", null, `${job.title} · ${job.org}`)
      );
      const ul = el("ul", "card__list");
      (job.points || []).forEach((pt) => ul.append(el("li", null, pt)));
      li.append(ul);
      expList.append(li);
    });
  }

  // Skills
  const skillsGrid = $("#skills-grid");
  if (skillsGrid && P.skills) {
    skillsGrid.innerHTML = "";
    Object.entries(P.skills).forEach(([group, items]) => {
      const box = el("div", "skills__group");
      box.append(el("h3", "mono", group));
      const ul = el("ul", "tags");
      items.forEach((s) => ul.append(el("li", null, s)));
      box.append(ul);
      skillsGrid.append(box);
    });
  }

  // Education & certifications
  const eduList = $("#education-list");
  const certList = $("#cert-list");
  const eduSection = $("#education");
  if (P.education?.length && eduList) {
    eduList.innerHTML = "";
    P.education.forEach((ed) => {
      const li = el("li", "timeline__item");
      li.append(
        el("p", "timeline__period mono", ed.period),
        el("h3", null, ed.degree),
        el("p", "timeline__org", ed.school)
      );
      eduList.append(li);
    });
  }
  if (P.certifications?.length && certList) {
    certList.innerHTML = "";
    P.certifications.forEach((cert) => certList.append(el("li", null, cert)));
  }
  if (!P.education?.length && !P.certifications?.length && eduSection) {
    eduSection.hidden = true;
  }

  // Contact
  const contactDetails = $("#contact-details");
  if (contactDetails && P.contactLabels) {
    const L = P.contactLabels;
    const links = P.links || {};
    const rows = [
      [L.name, P.name],
      [L.phone, links.phone, links.phone && `tel:${links.phone.replace(/\s+/g, "")}`],
      [L.email, links.email, links.email && `mailto:${links.email}`],
      [L.location, P.location],
    ];
    contactDetails.innerHTML = "";
    rows.forEach(([label, value, href]) => {
      if (!label || !value) return;
      const item = el("div", "contact__detail-item");
      item.append(el("span", "contact__detail-label mono", label));
      item.append(
        href
          ? link(href, value, "contact__detail-value contact__detail-link mono")
          : el("span", "contact__detail-value", value)
      );
      contactDetails.append(item);
    });
  }

  const contactLinks = $("#contact-links");
  if (contactLinks && P.links) {
    contactLinks.innerHTML = "";
    if (P.links.email) contactLinks.append(link(`mailto:${P.links.email}`, "Send Email →", "btn btn--primary"));
    if (P.links.phone) contactLinks.append(link(`tel:${P.links.phone.replace(/\s+/g, '')}`, "Call Phone", "btn"));
    if (P.links.github) contactLinks.append(link(P.links.github, "GitHub ↗", "btn"));
    if (P.links.linkedin) contactLinks.append(link(P.links.linkedin, "LinkedIn ↗", "btn"));
    if (P.links.resume) contactLinks.append(link(P.links.resume, "Résumé ↗", "btn"));
  }

  // Theme toggle (remembered per browser)
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem("theme");
    if (saved) root.dataset.theme = saved;
  } catch {}
  const themeToggleBtn = $("#theme-toggle");
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const isDark =
        root.dataset.theme === "dark" ||
        (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
      root.dataset.theme = isDark ? "light" : "dark";
      try { localStorage.setItem("theme", root.dataset.theme); } catch {}
    });
  }

  // Fade sections in on scroll
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("is-visible")),
    { threshold: 0.1 }
  );
  document.querySelectorAll(".section").forEach((s) => io.observe(s));

  // Cursor glow spotlight tracking
  const glow = document.getElementById("cursor-glow");
  if (glow && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let mouseX = -1000, mouseY = -1000;
    let glowX = -1000, glowY = -1000;
    let isVisible = false;

    window.addEventListener("pointermove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isVisible) {
        isVisible = true;
        glow.style.opacity = "1";
      }
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      isVisible = false;
      glow.style.opacity = "0";
    });

    const updateGlow = () => {
      if (isVisible) {
        glowX += (mouseX - glowX) * 0.14;
        glowY += (mouseY - glowY) * 0.14;
        glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0) translate(-50%, -50%)`;
      }
      requestAnimationFrame(updateGlow);
    };
    requestAnimationFrame(updateGlow);
  }

  // Workstation camera and pegboard controls
  const stage = document.getElementById("workstation-stage");
  const btnPegboard = document.getElementById("btn-cam-pegboard");
  const btnDesk = document.getElementById("btn-cam-desk");
  const btnLamp = document.getElementById("btn-desk-lamp");
  const lampElement = document.getElementById("desk-lamp");

  if (stage) {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Start in overview, then smoothly glide into pegboard view
    stage.classList.add("state--overview");

    const setCamera = (targetState) => {
      stage.classList.remove("state--overview", "state--pegboard");
      stage.classList.add(`state--${targetState}`);

      if (btnPegboard && btnDesk) {
        btnPegboard.classList.toggle("is-active", targetState === "pegboard");
        btnDesk.classList.toggle("is-active", targetState === "desk" || targetState === "overview");
      }
    };

    if (!prefersReducedMotion) {
      setTimeout(() => {
        setCamera("pegboard");
      }, 1200);
    } else {
      setCamera("pegboard");
    }

    if (btnPegboard) {
      btnPegboard.addEventListener("click", () => setCamera("pegboard"));
    }
    if (btnDesk) {
      btnDesk.addEventListener("click", () => setCamera("overview"));
    }

    // Toggle lamp
    const toggleLamp = () => {
      stage.classList.toggle("lamp-is-off");
      if (btnLamp) {
        btnLamp.classList.toggle("is-active", !stage.classList.contains("lamp-is-off"));
      }
    };

    if (btnLamp) btnLamp.addEventListener("click", toggleLamp);
    if (lampElement) lampElement.addEventListener("click", toggleLamp);

    // Clicking peg-cards scrolls smoothly to sections
    document.querySelectorAll(".peg-card").forEach((card) => {
      card.addEventListener("click", (e) => {
        // If clicking a direct link inside the card, let link handle it
        if (e.target.tagName.toLowerCase() === "a") return;
        const link = card.querySelector(".peg-card__action");
        if (link && link.hash) {
          const targetElem = document.querySelector(link.hash);
          if (targetElem) {
            targetElem.scrollIntoView({ behavior: "smooth" });
          }
        }
      });
    });
  }
})();
