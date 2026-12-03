// CLASS X.7 — navigation, scroll reveal, organization connectors and gallery
document.addEventListener("DOMContentLoaded", () => {
  const panels = [...document.querySelectorAll(".panel")];
  const nav = document.querySelector(".navbar");
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const menuToggle = document.querySelector(".menu-toggle");
  const navMenu = document.querySelector(".nav-links");

  // Reveal each full-screen section as it enters the viewport.
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        nav.classList.toggle("scrolled", entry.target.id !== "home");
        navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`));
      }
    });
  }, { threshold: 0.52 });
  panels.forEach(panel => sectionObserver.observe(panel));

  navLinks.forEach(link => link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));
  menuToggle.addEventListener("click", () => {
    const open = navMenu.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  // Draw branching lines from advisor -> leader -> deputy -> member group.
  const map = document.querySelector(".org-map");
  const svg = document.querySelector(".connection-lines");
  const advisor = map.querySelector('[data-node="advisor"]');
  const leader = map.querySelector('[data-node="leader"]');
  const deputy = map.querySelector('[data-node="deputy"]');
  const members = map.querySelector('[data-node="members"]');

  function drawConnectors() {
    const mapRect = map.getBoundingClientRect();
    if (!mapRect.width || !mapRect.height) return;
    svg.setAttribute("viewBox", `0 0 ${map.clientWidth} ${map.clientHeight}`);
    svg.innerHTML = "";
    const centerBottom = el => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2 - mapRect.left, y: r.bottom - mapRect.top };
    };
    const centerTop = el => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2 - mapRect.left, y: r.top - mapRect.top };
    };
    const a = centerBottom(advisor), l = centerTop(leader), d = centerTop(deputy), m = centerTop(members);
    const points = [[a,l],[l,d],[d,m]];
    points.forEach(([start,end]) => {
      const mid = (start.y + end.y) / 2;
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", `M ${start.x} ${start.y} C ${start.x} ${mid}, ${end.x} ${mid}, ${end.x} ${end.y}`);
      svg.appendChild(path);
    });
  }
  const resizeObserver = new ResizeObserver(drawConnectors);
  [map, advisor, leader, deputy, members].forEach(el => resizeObserver.observe(el));
  window.addEventListener("resize", drawConnectors);
  setTimeout(drawConnectors, 150);

  // Add gallery images by placing foto-1.jpg, foto-2.jpg, ... in /gallery.
  const galleryTrack = document.getElementById("galleryTrack");
  const galleryFiles = Array.from({ length: 40 }, (_, i) => `gallery/foto-${i + 1}.jpg`);
  const loadedImages = [];
  let currentLightboxIndex = 0;

  galleryFiles.forEach((src, index) => {
    const figure = document.createElement("figure");
    figure.className = "gallery-card";
    const img = document.createElement("img");
    img.src = src;
    img.alt = `Memori kelas X.7 ${index + 1}`;
    img.loading = "lazy";
    img.addEventListener("load", () => {
      loadedImages.push({ src, index });
      figure.addEventListener("click", () => openLightbox(src, index));
    });
    img.addEventListener("error", () => figure.remove());
    const caption = document.createElement("figcaption");
    caption.textContent = `MEMORY ${String(index + 1).padStart(2, "0")}`;
    figure.append(img, caption);
    galleryTrack.appendChild(figure);
  });

  // If no gallery photos have been added yet, show a helpful note.
  setTimeout(() => {
    if (!galleryTrack.querySelector(".gallery-card img")) {
      const empty = document.createElement("div");
      empty.className = "gallery-empty";
      empty.innerHTML = "<div><strong>YOUR CLASS MEMORIES GO HERE</strong><br>Tambahkan foto dengan nama <b>foto-1.jpg</b>, <b>foto-2.jpg</b>, dan seterusnya<br>ke dalam folder <b>gallery/</b>.</div>";
      galleryTrack.appendChild(empty);
    }
  }, 900);

  document.querySelector(".gallery-arrow.prev").addEventListener("click", () => galleryTrack.scrollBy({ left: -320, behavior: "smooth" }));
  document.querySelector(".gallery-arrow.next").addEventListener("click", () => galleryTrack.scrollBy({ left: 320, behavior: "smooth" }));

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxCaption = document.getElementById("lightboxCaption");
  function openLightbox(src, index) {
    currentLightboxIndex = index;
    lightboxImage.src = src;
    lightboxCaption.textContent = `CLASS X.7 · MEMORY ${String(index + 1).padStart(2, "0")}`;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  function moveLightbox(direction) {
    const cards = [...galleryTrack.querySelectorAll(".gallery-card img")];
    const available = cards.filter(img => img.complete && img.naturalWidth > 0);
    if (!available.length) return;
    const currentSrc = lightboxImage.src;
    let idx = available.findIndex(img => img.src === currentSrc);
    idx = (idx + direction + available.length) % available.length;
    const img = available[idx];
    currentLightboxIndex = idx;
    lightboxImage.src = img.src;
    lightboxCaption.textContent = `CLASS X.7 · MEMORY ${String(idx + 1).padStart(2, "0")}`;
  }
  document.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
  document.querySelector(".lightbox-prev").addEventListener("click", () => moveLightbox(-1));
  document.querySelector(".lightbox-next").addEventListener("click", () => moveLightbox(1));
  lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", e => {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") moveLightbox(-1);
    if (e.key === "ArrowRight") moveLightbox(1);
  });
});
