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
  const [places, borders, regions] = await Promise.all([
    readAsset("ubicaciones.json"),
    readAsset("territorio.json"),
    readAsset("regiones.json").catch(()=>null),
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
    '<a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames CC BY 4.0</a> · <a href="https://github.com/caracena/chile-geojson" target="_blank" rel="noopener noreferrer">Límites regionales</a>'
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
  if(regions) L.geoJSON(regions,{interactive:false,style:{fill:false,color:"#e4ddc0",weight:0.8,opacity:0.65}}).addTo(map);
  const geoLabels = L.layerGroup().addTo(map);
  const regionalNames = [[-18.3,-69.5,"Arica y Parinacota"],[-20.2,-69.4,"Tarapacá"],[-23.5,-68.8,"Antofagasta"],[-27.2,-69.8,"Atacama"],[-30.5,-70.5,"Coquimbo"],[-32.6,-70.8,"Valparaíso"],[-33.5,-70.3,"Metropolitana"],[-34.5,-70.7,"O’Higgins"],[-35.5,-71,"Maule"],[-36.6,-71.5,"Ñuble"],[-37.5,-72,"Biobío"],[-38.7,-72,"La Araucanía"],[-39.9,-72.3,"Los Ríos"],[-42,-72.3,"Los Lagos"],[-46,-72.5,"Aysén"],[-52,-72,"Magallanes"]];
  function renderGeoLabels(){
    geoLabels.clearLayers();
    const zoom=map.getZoom(), size=map.getSize(), occupied=[];
    for(const group of groupSites(sites,map)){const p=map.latLngToContainerPoint(group.sites[0].point);occupied.push([p.x-19,p.y-19,p.x+19,p.y+19]);}
    const add=(point,name,local)=>{
      const p=map.latLngToContainerPoint(point),w=Math.min(180,Math.max(35,name.length*6.1)),h=15;
      for(const [dx,dy] of [[22,0],[-w-22,0],[-w/2,-28],[-w/2,22]]){
        const b=[p.x+dx,p.y+dy,p.x+dx+w,p.y+dy+h];
        if(b[0]<3||b[1]<3||b[2]>size.x-3||b[3]>size.y-3||occupied.some(a=>b[0]<a[2]&&b[2]>a[0]&&b[1]<a[3]&&b[3]>a[1]))continue;
        const span=document.createElement("span");span.textContent=name;
        L.marker(point,{interactive:false,keyboard:false,zIndexOffset:-1000,icon:L.divIcon({className:local?"calendar-local-label":"calendar-region-label",html:span,iconSize:[w,h],iconAnchor:[-dx,-dy]})}).addTo(geoLabels);
        occupied.push(b);break;
      }
    };
    if(zoom>=6) for(const site of sites){const name=site.events[0].localidad; if(name)add(site.point,name,true);}
    if(zoom<8) for(const [lat,lng,name] of regionalNames)add([lat,lng],name,false);
  }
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
    renderGeoLabels();
  }

  map.on("zoomend", () => {
    
    if (map.getZoom() <= 5) labels.addTo(map);
    else labels.remove();
    renderMarkers();
    renderGeoLabels();
  });
  map.on("moveend resize",renderGeoLabels);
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
