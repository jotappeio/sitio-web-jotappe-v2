"use strict";

const $ = (selector) => document.querySelector(selector);
const months = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
const dateFormat = new Intl.DateTimeFormat("es-CL", { dateStyle: "long", timeZone: "UTC" });
const fmt = (date) => dateFormat.format(new Date(date + "T12:00:00Z"));
const iso = (year, month, day) => String(year) + "-" + String(month + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
const monthEnd = (year, month) => new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
const intersects = (event, start, end) => event.fecha.inicio <= end && event.fecha.fin >= start;

const mapPanel = $("#calendar-map-panel");
const sportSelect = $("#calendar-map-sport");
let year = 2027;
let month = 0;
let selected = null;
let events = [];
let mode = "year";
let calendarMap;
let mapRequest;

function node(tag, value, parent) {
  const element = document.createElement(tag);
  element.textContent = value;
  parent.append(element);
  return element;
}

function draw() {
  const start = iso(year, month, 1);
  const end = iso(year, month, monthEnd(year, month));
  const relevant = events.filter(event => intersects(event, start, end));
  $("#month").textContent = months[month] + " " + year;
  $("#prev").disabled = year === 2026 && month === 0;
  $("#next").disabled = year === 2027 && month === 11;
  document.querySelectorAll("[data-year]").forEach(button => {
    button.setAttribute("aria-pressed", String(Number(button.dataset.year) === year));
  });
  const days = $("#days");
  days.replaceChildren();
  const offset = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  for (let i = 0; i < offset; i++) node("span", "", days);
  for (let day = 1; day <= monthEnd(year, month); day++) {
    const date = iso(year, month, day);
    const count = relevant.filter(event => intersects(event, date, date)).length;
    const button = node("button", String(day), days);
    button.type = "button";
    button.setAttribute("aria-label", fmt(date) + (count ? " · " + count + " competencias" : ""));
    button.setAttribute("aria-pressed", String(selected === date));
    if (count) button.classList.add("has-event");
    button.onclick = () => {
      selected = selected === date ? null : date;
      mode = selected ? "day" : "month";
      draw();
      days.querySelectorAll("button")[day - 1]?.focus();
    };
  }
  $("#list-title").textContent = selected ? fmt(selected) : mode === "month" ? months[month] + " " + year : "Competencias " + year;
  $("#all").hidden = mode === "year";
  renderView();
}

function renderView() {
  const inYear = events.filter(event => intersects(event, iso(year, 0, 1), iso(year, 11, 31)));
  const scoped = selected ? inYear.filter(event => intersects(event, selected, selected))
    : mode === "month" ? inYear.filter(event => intersects(event, iso(year, month, 1), iso(year, month, monthEnd(year, month))))
    : inYear;
  const sports = [...new Set(scoped.map(event => event.tipo))].sort((a, b) => a.localeCompare(b, "es"));
  const selectedSport = sports.includes(sportSelect.value) ? sportSelect.value : "";
  if (JSON.stringify(sports) !== sportSelect.dataset.options) {
    sportSelect.replaceChildren(new Option("Todas", ""), ...sports.map(sport => new Option(sport, sport)));
    sportSelect.dataset.options = JSON.stringify(sports);
    sportSelect.value = selectedSport;
  }
  const shown = !mapPanel.hidden && selectedSport ? scoped.filter(event => event.tipo === selectedSport) : scoped;
  if (!mapPanel.hidden) calendarMap?.update(shown);

  const list = $("#events");
  list.replaceChildren();
  if (mode !== "year" || !mapPanel.hidden) {
    renderEntries(shown, list, "h3");
    return;
  }
  for (let index = 0; index < 12; index++) {
    const group = node("section", "", list);
    group.className = "month-group";
    group.id = "mes-" + (index + 1);
    node("h3", months[index], group);
    renderEntries(shown.filter(event => intersects(event, iso(year, index, 1), iso(year, index, monthEnd(year, index)))), group, "h4");
  }
}

function renderEntries(shown, list, headingTag) {
  for (const event of shown) {
    const article = node("article", "", list);
    article.className = "entry";
    if (event.imagen) {
      const image = node("img", "", article);
      image.src = event.imagen;
      image.alt = "Ilustración de la disciplina: " + event.tipo;
      image.loading = "lazy";
      image.onerror = () => image.remove();
    }
    const details = node("div", "", article);
    node("p", event.tipo, details);
    node(headingTag, event.nombre, details).className = "calendar-entry-title";
    const date = fmt(event.fecha.inicio) + (event.fecha.fin !== event.fecha.inicio ? " – " + fmt(event.fecha.fin) : "");
    node("p", date + (event.localidad ? " · " + event.localidad : ""), details);
    const link = node("a", "Sitio del evento ↗", details);
    link.href = event.enlace;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  if (!shown.length) node("p", "Sin competencias verificadas.", list);
}

function move(step) {
  const target = new Date(Date.UTC(year, month + step, 1));
  if (target.getUTCFullYear() < 2026 || target.getUTCFullYear() > 2027) return;
  year = target.getUTCFullYear();
  month = target.getUTCMonth();
  selected = null;
  mode = "month";
  draw();
}

function setView(showMap) {
  mapPanel.hidden = !showMap;
  $("#show-list").setAttribute("aria-pressed", String(!showMap));
  $("#show-map").setAttribute("aria-pressed", String(showMap));
  if (showMap && !calendarMap && !mapRequest) {
    $("#calendar-map-status").textContent = "Cargando mapa…";
    mapRequest = import("/assets/mapa-calendario/mapa.mjs")
      .then(module => module.createCalendarMap(fmt))
      .then(instance => {
        calendarMap = instance;
        renderView();
      })
      .catch(() => {
        $("#calendar-map-status").textContent = "No se pudo cargar el mapa. Puedes consultar las competencias en el listado.";
      })
      .finally(() => { mapRequest = undefined; });
  }
  renderView();
}

$("#prev").onclick = () => move(-1);
$("#next").onclick = () => move(1);
$("#all").onclick = () => { selected = null; mode = "year"; draw(); };
$("#month-only").onclick = () => { selected = null; mode = "month"; draw(); };
$("#show-list").onclick = () => setView(false);
$("#show-map").onclick = () => setView(true);
sportSelect.onchange = renderView;
document.querySelectorAll("[data-year]").forEach(button => {
  button.onclick = () => { year = Number(button.dataset.year); selected = null; mode = "year"; draw(); };
});

draw();
fetch("/calendario-eventos.json")
  .then(response => {
    if (!response.ok) throw new Error("Calendario no disponible");
    return response.json();
  })
  .then(rows => {
    events = rows.filter(event => {
      const date = event.fecha;
      return typeof event.nombre === "string" && typeof event.tipo === "string" &&
        /^https:\/\//.test(event.enlace) && /^202[67]-\d{2}-\d{2}$/.test(date?.inicio) &&
        /^202[67]-\d{2}-\d{2}$/.test(date?.fin) && date.inicio <= date.fin;
    }).sort((a, b) => a.fecha.inicio.localeCompare(b.fecha.inicio) || a.nombre.localeCompare(b.nombre));
    draw();
  })
  .catch(() => {
    $("#events").replaceChildren();
    $("#message").textContent = "No fue posible cargar el calendario. Intenta nuevamente.";
  });
