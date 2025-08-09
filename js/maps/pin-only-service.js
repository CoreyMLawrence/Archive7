// js/maps/pin-only-service.js

// Lightweight runtime fetcher for pin-only properties. This does not touch the build.
// It queries a local JSON generated at build time and overlays markers on the map.

function normalizeStatus(avail) {
  const a = (avail || '').toLowerCase();
  if (a.includes('completed') || a.includes('leased')) return 'completed';
  if (a.includes('available')) return 'available';
  return 'in development';
}

async function fetchFromLocalJson() {
  const paths = [
    './pin-only-properties.json',
    '../pin-only-properties.json',
    '/pin-only-properties.json',
    '/AshtonGray/pin-only-properties.json',
  ];
  for (const path of paths) {
    try {
      const res = await fetch(path, { cache: 'no-store' });
      if (!res.ok) continue;
      const data = await res.json();
      const arr = Array.isArray(data?.properties) ? data.properties : [];
      if (arr.length) return arr;
    } catch (_) {
      // try next
    }
  }
  return [];
}

export async function fetchPinOnlyProperties() {
  const docs = await fetchFromLocalJson();
  return docs
    .filter(
      (d) => (d?.lat ?? d?.coordinates?.lat) && (d?.lng ?? d?.coordinates?.lng)
    )
    .map((d) => ({
      id: d.id || d.slug?.current || d.name,
      name: d.name,
      address: d.address || '',
      status: normalizeStatus(d.availability),
      availability: d.availability || '',
      position: {
        lat: parseFloat(d.lat ?? d.coordinates?.lat),
        lng: parseFloat(d.lng ?? d.coordinates?.lng),
      },
    }));
}

export function addPinOnlyMarkersToMap(map, getStatusColor) {
  const state = { markers: [] };

  function applyFilter(statuses) {
    const active = Array.isArray(statuses) ? statuses : [statuses];
    state.markers.forEach(({ marker }) => {
      const s = marker.propertyStatus;
      const isCompleted = s === 'completed' || s === 'leased';
      const visible = active.some((st) => {
        if (st === 'development')
          return s === 'development' || s === 'in development';
        if (st === 'completed') return isCompleted;
        return st === s;
      });
      marker.setVisible(visible);
      // Keep pin-only non-clickable for default cursor
      // marker.setClickable(false);
    });
  }

  // Keep in sync with main legend filters
  const listener = (event) =>
    applyFilter(
      event.detail?.statuses || ['available', 'completed', 'development']
    );
  document.addEventListener('mapFilterChanged', listener);

  // Material-ish neutral gray for pin-only markers
  const PIN_ONLY_GRAY = '#9aa0a6';

  return fetchPinOnlyProperties().then((pins) => {
    pins.forEach((p) => {
      const marker = new google.maps.Marker({
        position: p.position,
        map,
        title: p.name,
        propertyStatus: p.status,
        clickable: false, // default cursor, no pointer
        cursor: 'default', // force default cursor on hover
        icon: {
          path: 'M12,2 C12,2 2,2 2,12 C2,18 12,22 12,30 C12,22 22,18 22,12 C22,2 12,2 12,2 Z',
          fillColor: PIN_ONLY_GRAY,
          fillOpacity: 0.85,
          strokeColor: '#FFFFFF',
          strokeWeight: 1,
          scale: 1.0,
          anchor: new google.maps.Point(12, 30),
        },
        zIndex: 500,
      });
      state.markers.push({ marker, property: p });
    });

    return state.markers;
  });
}
