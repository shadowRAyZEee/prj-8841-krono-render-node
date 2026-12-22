// Изображения лежат в assets/screenshots/. Для пустого места используйте null.
const projects = [
  { title: "Стоматология «Мята»", image: "myata.png" },
  { title: "Онлайн-школа «Сдвиг»", image: "school.jpg" },
  { title: "Агентство недвижимости «Берег»", image: "estate.jpg" },
  { title: "Организатор «Тёплый вечер»", image: "event.jpg" },
  { title: "Фитнес-клубы «Темп»", image: "sport.jpg" },
  { title: "Светильник «Тёплый круг»", image: "lamp.jpg" }
];
const disclaimer = "Пример · Не итоговый вариант";
const placeholder = "Скоро здесь появится проект";
const screenshot = project => "assets/screenshots/" + project.image;
const root = document.documentElement;
const gallery = document.querySelector("#gallery");
const origin = location.protocol === "file:" ? "*" : location.origin;

if (gallery) {
  function resize() {
    parent.postMessage({ height: Math.ceil(gallery.getBoundingClientRect().height) }, origin);
  }

  projects.forEach((project, index) => {
    const card = document.querySelector("template").content.firstElementChild.cloneNode(true);
    card.querySelector("small").textContent = String(index + 1).padStart(2, "0");
    if (project?.title) {
      const heading = document.createElement("strong");
      heading.textContent = project.title;
      card.querySelector("b").replaceWith(heading);
    }
    card.querySelector(".preview span").textContent = project?.title || placeholder;
    if (project?.image) {
      const img = new Image();
      img.alt = "";
      img.onload = () => {
        const shot = document.createElement("span");
        shot.className = "shot";
        shot.append(img);
        card.querySelector("svg").replaceWith(shot);
        card.classList.toggle("scrollable", img.naturalHeight * 16 > img.naturalWidth * 9);
        card.classList.add("loaded");
        card.querySelector(".preview span:last-child").textContent = disclaimer;
        card.setAttribute("aria-label", project.title + ". " + disclaimer + ". Увеличить");
        resize();
      };
      img.src = screenshot(project);
    }
    card.onclick = () => parent.postMessage({ preview: index }, origin);
    gallery.append(card);
  });

  window.addEventListener("message", event => {
    if (event.source !== parent || !event.data) return;
    root.classList.toggle("light", event.data.light === true);
    gallery.classList.toggle("list", event.data.view === "list");
    resize();
  });
  new ResizeObserver(resize).observe(gallery);
  window.addEventListener("load", resize);
} else {
  const frame = document.querySelector("iframe");
  const modal = document.querySelector("dialog");
  const buttons = document.querySelectorAll("[data-view]");
  let view = "grid";
  function sync() {
    frame.contentWindow.postMessage({ view, light: root.classList.contains("light") }, origin);
  }
  frame.onload = sync;
  new ResizeObserver(sync).observe(frame.parentElement);
  sync();
  document.querySelector("#theme").onclick = () => {
    root.classList.toggle("light");
    sync();
  };
  buttons.forEach(button => button.onclick = () => {
    view = button.dataset.view;
    buttons.forEach(item => item.setAttribute("aria-pressed", item === button));
    sync();
  });

  window.addEventListener("message", event => {
    if (event.source !== frame.contentWindow || !event.data) return;
    const { height, preview } = event.data;
    if (Number.isFinite(height) && height > 0) frame.style.height = height + "px";
    if (!Number.isInteger(preview) || !(preview in projects)) return;
    const project = projects[preview];
    const img = modal.querySelector("img");
    modal.querySelector("h2").textContent = project?.title || placeholder;
    modal.querySelector("p").textContent = project ? disclaimer : "Место для работы № " + (preview + 1);
    img.hidden = !project?.image;
    if (project?.image) img.src = screenshot(project);
    modal.showModal();
    modal.scrollTop = 0;
  });
  modal.onclick = event => {
    if (event.target === modal) modal.close();
  };
}
