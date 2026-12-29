import "./leaflet.js";

const $ = (id) => document.getElementById(id);
const compareName = (a, b) => a.nombre.localeCompare(b.nombre, "es");
const mapAssets = "/assets/mapa-calendario/";
const countryBounds = [[-56.1, -77], [-17.4, -66]];
const isRapaNui = ([, longitude]) => longitude < -100;

async function readAsset(file) {
  const response = await fetch(mapAssets + file);
  if (!response.ok) throw new Error("Cartografía no disponible");
  return response.json();
}

function loadStyles() {
  return new Promise((resolve, reject) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = mapAssets + "leaflet.css";
    link.onload = resolve;
    link.onerror = () => {
      link.remove();
      reject(new Error("Estilos del mapa no disponibles"));
    };
    document.head.append(link);
  });
}

function make(tag, text, parent) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

function externalLink(text, url, parent) {
  const link = make("a", text, parent);
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
}

function groupSites(sites, map) {
  const groups = [];
  for (const site of sites) {
    const pixel = map.latLngToLayerPoint(site.point);
    const island = isRapaNui(site.point);
    const nearby = groups.find(group => island === group.island && pixel.distanceTo(group.pixel) < 37);
    if (nearby) {
      nearby.sites.push(site);
    } else {
      groups.push({ pixel, island, sites: [site] });
    }
  }
  return groups;
}

export async function createCalendarMap(fmt) {
  const [places, borders] = await Promise.all([
    readAsset("ubicaciones.json"),
    readAsset("territorio.json"),
    loadStyles(),
  ]);

  const L = window.L;
  const container = $("calendar-map");
  const fitButton = $("calendar-map-fit");
  const islandButton = $("calendar-map-island");
  const map = L.map(container, {
    maxZoom: 11, minZoom: 2, zoomSnap: 0.25, zoomControl: false, scrollWheelZoom: false,
    keyboard: true, preferCanvas: false, attributionControl: false,
  });
  L.control.zoom({ zoomInTitle: "Acercar", zoomOutTitle: "Alejar" }).addTo(map);
  L.control.attribution({ prefix: false }).addAttribution(
    '<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener noreferrer">Natural Earth</a> · ' +
    '<a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames CC BY 4.0</a>'
  ).addTo(map);
  L.geoJSON(borders, {
    interactive: false,
    style: ({ properties }) => ({
      className: properties.name === "Chile" ? "calendar-map-chile" : "calendar-map-neighbor",
    }),
  }).addTo(map);
  L.control.scale({ imperial: false, maxWidth: 90 }).addTo(map);
  const labels = L.layerGroup([
    L.marker([-32.7, -78.1], { interactive: false, keyboard: false, icon: L.divIcon({
      className: "calendar-map-label", html: "Océano Pacífico", iconSize: [116, 18], iconAnchor: [58, 9],
    }) }),
    L.marker([-40.5, -64], { interactive: false, keyboard: false, icon: L.divIcon({
      className: "calendar-map-label calendar-map-land-label", html: "Argentina", iconSize: [72, 18], iconAnchor: [36, 9],
    }) }),
  ]).addTo(map);
  const cityLabels = L.layerGroup();
  const cities = [[-18.48,-70.31,"Arica"],[-20.21,-70.15,"Iquique"],[-23.65,-70.4,"Antofagasta"],[-27.37,-70.33,"Copiapó"],[-29.9,-71.25,"La Serena"],[-33.04,-71.63,"Valparaíso"],[-33.45,-70.65,"Santiago"],[-34.17,-70.74,"Rancagua"],[-35.43,-71.66,"Talca"],[-36.61,-72.1,"Chillán"],[-36.83,-73.05,"Concepción"],[-38.74,-72.6,"Temuco"],[-39.81,-73.25,"Valdivia"],[-41.47,-72.94,"Puerto Montt"],[-45.57,-72.07,"Coyhaique"],[-53.16,-70.91,"Punta Arenas"]];
  for (const [lat,lng,name] of cities) L.marker([lat,lng],{interactive:false,keyboard:false,icon:L.divIcon({className:"calendar-city-label",html:name,iconSize:[100,16],iconAnchor:[-19,8]})}).addTo(cityLabels);
  const zones = {norte:[[-32,-75],[-17.4,-66]],centro:[[-36.5,-74],[-31.8,-69]],sur:[[-44,-76],[-36,-70]],austral:[[-56.1,-77],[-43.5,-66]]};
  document.querySelectorAll("[data-map-zone]").forEach(button=>button.onclick=()=>{map.closePopup();map.fitBounds(zones[button.dataset.mapZone],{padding:[12,12],animate:false});});
  const markers = L.layerGroup().addTo(map);
  let sites = [];

  function showGroup(group, marker) {
    const content = document.createElement("div");
    const events = group.sites.flatMap(site => site.events).sort((a, b) =>
      a.fecha.inicio.localeCompare(b.fecha.inicio) || compareName(a, b));
    if (events.length > 1) make("strong", events.length + " competencias", content).className = "calendar-popup-count";
    for (const event of events) {
      const item = make("div", "", content);
      item.className = "calendar-popup-item";
      make("strong", event.nombre, item);
      make("p", [fmt(event.fecha.inicio), event.localidad].filter(Boolean).join(" · "), item);
      externalLink("Sitio del evento ↗", event.enlace, item);
    }
    if (group.sites.length === 1) {
      externalLink("Ubicación de referencia ↗", "https://www.geonames.org/" + group.sites[0].source + "/", content);
    }
    marker.bindPopup(content, { maxHeight: 210, maxWidth: 265, minWidth: 160 }).openPopup();
  }

  function renderMarkers() {
    markers.clearLayers();
    for (const group of groupSites(sites, map)) {
      const count = group.sites.reduce((total, site) => total + site.events.length, 0);
      const title = count === 1 ? group.sites[0].events[0].nombre : count + " competencias · " + group.sites[0].events[0].localidad;
      const marker = L.marker(group.sites[0].point, {
        icon: L.divIcon({ className: "calendar-pin", html: String(count), iconSize: [34, 34] }),
        title, alt: title, keyboard: true,
      }).addTo(markers);
      marker.getElement()?.setAttribute("aria-label", title);
      marker.on("click", () => {
        const bounds = L.latLngBounds(group.sites.map(site => site.point));
        const expandedZoom = Math.min(map.getBoundsZoom(bounds, false, [60, 60]), 10);
        if (group.sites.length > 1 && expandedZoom > map.getZoom() + 0.25) {
          map.fitBounds(bounds, { padding: [30, 30], maxZoom: 10, animate: false });
        } else {
          showGroup(group, marker);
        }
      });
    }
  }

  function fitSites(group = sites.filter(site => !isRapaNui(site.point))) {
    map.closePopup();
    const padding = { padding: [30, 29], maxZoom: 9, animate: false };
    if (!group.length) group = sites;
    map.fitBounds(group.length ? group.map(site => site.point) : countryBounds, padding);
    renderMarkers();
  }

  map.on("zoomend", () => {
    if (map.getZoom() >= 5) cityLabels.addTo(map); else cityLabels.remove();
    if (map.getZoom() <= 5) labels.addTo(map);
    else labels.remove();
    renderMarkers();
  });
  fitButton.onclick = () => fitSites();
  islandButton.onclick = () => fitSites(sites.filter(site => isRapaNui(site.point)));
  const sizeObserver = new ResizeObserver(() => {
    if (container.clientWidth && container.clientHeight) map.invalidateSize({ pan: false });
  });
  sizeObserver.observe(container);
  map.fitBounds(countryBounds, { padding: [28, 24], animate: false });

  return {
    update(events) {
      const indexed = new Map();
      for (const event of events) {
        const place = Object.hasOwn(places, event.localidad) ? places[event.localidad] : null;
        if (!place) continue;
        const [latitude, longitude, source] = place;
        const point = [latitude, longitude];
        const key = point.join(",");
        if (!indexed.has(key)) indexed.set(key, { point, source, events: [] });
        indexed.get(key).events.push(event);
      }
      sites = [...indexed.values()];
      fitButton.disabled = !sites.length;
      islandButton.hidden = !sites.some(site => isRapaNui(site.point));
      map.invalidateSize({ pan: false });
      fitSites();
      const located = sites.reduce((total, site) => total + site.events.length, 0);
      $("calendar-map-status").textContent = events.length
        ? located + " de " + events.length + " competencias en el mapa" +
          (located < events.length ? " · Las demás siguen en el listado." : ".")
        : "Sin competencias para esta selección.";
    },
  };
}
