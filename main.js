const data = window.PORTFOLIO;
const byId = id => document.getElementById(id);
function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}
function setImage(node, item) {
  node.src = item.image;
  node.alt = item.alt ?? "";
}
document.title = data.brand + " · UX/UI Portfolio";
document.querySelectorAll("[data-brand], .intro span").forEach(node => node.textContent = data.brand);
byId("hero-title").append(...data.headline.map(line => element("span", line)));
byId("hero-description").textContent = data.subtitle;
setImage(byId("hero-image"), data.hero);
setImage(byId("focus-image"), { image: data.hero.image });
const profileIntro = byId("profile-intro");
const profileIntroText = element("span", "", "profile-intro-text");
profileIntroText.setAttribute("aria-hidden", "true");
const introCharacters = Array.from(data.profileIntro);
for (const [index, character] of introCharacters.entries()) {
  if (character === "\n") {
    profileIntroText.append(character);
    continue;
  }
  const glyph = element("span", character, "profile-intro-glyph");
  glyph.style.setProperty("--glyph-delay", `${25 * index / Math.max(1, introCharacters.length - 1)}%`);
  profileIntroText.append(glyph);
}
profileIntro.append(element("span", data.profileIntro, "profile-intro-accessible"), profileIntroText);
byId("bio").textContent = data.bio;
byId("profile-skills").append(...data.skills.map(skill => element("li", skill)));
for (const [id, key] of Object.entries({
  "profile-image": "profile", "experience-image": "experience"
})) {
  setImage(byId(id), data.media[key]);
}

const visual = byId("visual");
const focus = byId("focus");
const heroVideo = byId("hero-video");
const focusVideo = byId("focus-video");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const portrait = byId("profile-portrait");
portrait.addEventListener("pointermove", event => {
  if (event.pointerType !== "mouse" || motionPreference.matches) return;
  const { left, top, width, height } = portrait.getBoundingClientRect();
  const x = Math.max(0, Math.min(1, (event.clientX - left) / width));
  const y = Math.max(0, Math.min(1, (event.clientY - top) / height));
  portrait.style.setProperty("--portrait-tilt-x", `${(.5 - y) * 16}deg`);
  portrait.style.setProperty("--portrait-tilt-y", `${(x - .5) * 16}deg`);
  portrait.classList.add("is-tracking");
});
portrait.addEventListener("pointerleave", () => portrait.classList.remove("is-tracking"));
if (data.hero.video) {
  const context = focusVideo.getContext("2d");
  if (context) {
    let visible = true;
    let framePending = false;
    const requestFrame = heroVideo.requestVideoFrameCallback
      ? callback => heroVideo.requestVideoFrameCallback(callback)
      : callback => requestAnimationFrame(callback);
    function drawFrame() {
      framePending = false;
      if (!motionPreference.matches && heroVideo.readyState >= 2 && heroVideo.videoWidth) {
        if (focusVideo.width !== heroVideo.videoWidth || focusVideo.height !== heroVideo.videoHeight) {
          focusVideo.width = heroVideo.videoWidth;
          focusVideo.height = heroVideo.videoHeight;
        }
        context.drawImage(heroVideo, 0, 0);
        visual.classList.add("motion-ready");
      }
      if (!heroVideo.paused) queueFrame();
    }
    function queueFrame() {
      if (framePending) return;
      framePending = true;
      requestFrame(drawFrame);
    }
    function updatePlayback() {
      if (motionPreference.matches) visual.classList.remove("motion-ready");
      if (!visible || document.hidden || motionPreference.matches) {
        heroVideo.pause();
        return;
      }
      if (!heroVideo.src) heroVideo.src = data.hero.video;
      heroVideo.muted = true;
      heroVideo.play().catch(() => {});
    }
    heroVideo.addEventListener("playing", queueFrame);
    heroVideo.addEventListener("error", () => visual.classList.remove("motion-ready"));
    motionPreference.addEventListener("change", updatePlayback);
    document.addEventListener("visibilitychange", updatePlayback);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updatePlayback();
    });
    visibility.observe(visual);
  }
}
let x = 57;
let y = 33;
let drag;
let focusUpdate = 0;
let targetX = x;
let targetY = y;
function move(nextX, nextY) {
  const { clientWidth: width, clientHeight: height } = visual;
  const { offsetWidth: frameWidth, offsetHeight: frameHeight } = focus;
  if (!width || !height) return;
  const maxX = 100 - 100 * frameWidth / width;
  const maxY = 100 - 100 * frameHeight / height;
  x = Math.max(0, Math.min(nextX, maxX));
  y = Math.max(0, Math.min(nextY, maxY));
  visual.style.setProperty("--x", x + "%");
  visual.style.setProperty("--y", y + "%");
}
function queueMove(nextX, nextY) {
  targetX = nextX;
  targetY = nextY;
  if (focusUpdate) return;
  focusUpdate = requestAnimationFrame(() => {
    focusUpdate = 0;
    move(targetX, targetY);
  });
}
function cancelFocusUpdate() {
  cancelAnimationFrame(focusUpdate);
  focusUpdate = 0;
}
new ResizeObserver(() => move(x, y)).observe(visual);
focus.addEventListener("pointerdown", event => {
  if (event.button !== 0 || drag) return;
  cancelFocusUpdate();
  focus.setPointerCapture(event.pointerId);
  drag = { id: event.pointerId, clientX: event.clientX, clientY: event.clientY, x, y };
});
visual.addEventListener("pointermove", event => {
  if (drag && event.pointerId === drag.id) {
    queueMove(drag.x + 100 * (event.clientX - drag.clientX) / visual.clientWidth,
         drag.y + 100 * (event.clientY - drag.clientY) / visual.clientHeight);
  } else if (!drag && event.pointerType === "mouse") {
    const bounds = visual.getBoundingClientRect();
    queueMove(100 * (event.clientX - bounds.left - focus.offsetWidth / 2) / bounds.width,
         100 * (event.clientY - bounds.top - focus.offsetHeight / 2) / bounds.height);
  }
});
focus.addEventListener("lostpointercapture", event => {
  if (event.pointerId === drag?.id) drag = undefined;
});
focus.addEventListener("keydown", event => {
  const offsets = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] };
  if (!Object.hasOwn(offsets, event.key)) return;
  event.preventDefault();
  cancelFocusUpdate();
  const [dx, dy] = offsets[event.key];
  move(x + dx, y + dy);
});

const dialog = byId("project-dialog");
const detail = byId("project-detail");
function projectAsset(project, filename) {
  return `assets/projects/${project.slug}/${filename}`;
}
function openProject(project) {
  const heading = element("h2", project.title);
  heading.id = "dialog-title";
  const pdf = element("a", "在新标签页打开 PDF", "pill project-pdf-link");
  pdf.href = projectAsset(project, `${project.slug}.pdf`);
  pdf.target = "_blank";
  pdf.rel = "noopener";
  detail.replaceChildren(heading, pdf);

  const gallery = element("div", "", "project-pages");
  for (let page = project.firstPage; page <= project.lastPage; page++) {
    const img = element("img");
    img.width = 1920;
    img.height = 1080;
    img.loading = page === project.firstPage ? "eager" : "lazy";
    setImage(img, {
      image: projectAsset(project, `page-${String(page).padStart(2, "0")}.webp`),
      alt: `${project.title} · 第 ${page - project.firstPage + 1} 页`
    });
    gallery.append(img);
  }
  detail.append(gallery);
  const index = data.projects.indexOf(project);
  const following = data.projects[(index + 1) % data.projects.length];
  const nextProject = element("button", following.title, "next-project");
  nextProject.type = "button";
  nextProject.addEventListener("click", () => openProject(following));
  detail.append(element("p", "下一个项目", "eyebrow"), nextProject, element("h3", "全部项目"));
  const all = element("div", "", "all-projects");
  for (const item of data.projects) {
    const link = element("button", item.title, "pill");
    link.type = "button";
    link.addEventListener("click", () => openProject(item));
    all.append(link);
  }
  detail.append(all);
  if (!dialog.open) dialog.showModal();
  byId("close").focus({ preventScroll: true });
  dialog.scrollTop = 0;
}
byId("close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
dialog.addEventListener("close", () => {
  if (!dialog.open) detail.replaceChildren();
});

const folderStage = byId("folder-stage");
const folderCover = byId("folder-cover");
const folderCards = byId("folder-cards");
let folderPinned = false;
function setFolderOpen(open) {
  folderCover.setAttribute("aria-expanded", String(open));
  folderCover.setAttribute("aria-label", open ? "收起文件夹" : "展开项目文件夹");
  folderStage.classList.toggle("is-open", open);
  folderCards.inert = !open;
}
folderCover.addEventListener("pointerenter", event => {
  if (event.pointerType === "mouse") setFolderOpen(true);
});
folderStage.addEventListener("pointerleave", () => {
  if (!folderPinned && !folderCards.contains(document.activeElement)) setFolderOpen(false);
});
folderStage.addEventListener("focusout", event => {
  if (!folderPinned && !folderStage.contains(event.relatedTarget)) setFolderOpen(false);
});
folderCover.addEventListener("click", () => {
  folderPinned = !folderPinned;
  setFolderOpen(folderPinned);
});
byId("project-finale").addEventListener("click", event => {
  if (folderCover.contains(event.target) || folderCards.contains(event.target)) return;
  folderPinned = false;
  setFolderOpen(false);
});
folderStage.addEventListener("keydown", event => {
  if (event.key !== "Escape" || !folderStage.classList.contains("is-open")) return;
  event.preventDefault();
  folderPinned = false;
  folderCover.focus();
  setFolderOpen(false);
});
for (const [index, project] of data.projects.entries()) {
  const card = element("button", "", "folder-project");
  card.type = "button";
  card.setAttribute("data-project", project.slug);
  card.setAttribute("aria-haspopup", "dialog");
  card.setAttribute("aria-label", "打开项目：" + project.title);
  card.style.setProperty("--sequence", index);
  const cover = element("img", "", "folder-card-image");
  cover.width = 672;
  cover.height = 378;
  cover.loading = "lazy";
  setImage(cover, { image: projectAsset(project, "cover.webp") });
  card.append(element("span", String(index + 1).padStart(2, "0"), "folder-card-number"),
    element("strong", project.title), cover);
  card.addEventListener("click", () => {
    folderPinned = true;
    openProject(project);
  });
  folderCards.append(card);
}

data.experience.forEach((entry, index) => {
  const row = element("details");
  row.name = "experience";
  row.open = index === 0;
  const summary = element("summary");
  const order = element("span", String(index + 1).padStart(2, "0"), "experience-order");
  order.setAttribute("aria-hidden", "true");
  summary.append(order, element("span", entry.title, "experience-name"), element("small", entry.period));
  row.append(summary, element("p", entry.description));
  byId("experience").append(row);
});

if (!motionPreference.matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove("reveal-pending");
      observer.unobserve(entry.target);
    }
  }, { threshold: .1 });
  for (const section of document.querySelectorAll(".reveal")) {
    if (section.getBoundingClientRect().top < innerHeight) continue;
    section.classList.add("reveal-pending");
    section.addEventListener("focusin", () => section.classList.remove("reveal-pending"), { once: true });
    observer.observe(section);
  }
}
