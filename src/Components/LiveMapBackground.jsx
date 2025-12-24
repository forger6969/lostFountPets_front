import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import { useEffect, useState } from "react";

// emoji-метка
const animalIcon = (emoji) =>
  L.divIcon({
    html: `<div style="font-size:26px; opacity:0.85">${emoji}</div>`,
    className: "",
  });

// стартовые животные
const initialAnimals = [
  { id: 1, emoji: "🐶", lat: 41.3111, lng: 69.2797 },
  { id: 2, emoji: "🐱", lat: 41.3124, lng: 69.281 },
  { id: 3, emoji: "🐕", lat: 41.3099, lng: 69.2778 },
];

const LiveMapBackground = () => {
  const [animals, setAnimals] = useState(initialAnimals);

  // плавное движение
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimals((prev) =>
        prev.map((a) => ({
          ...a,
          lat: a.lat + (Math.random() - 0.5) * 0.0002,
          lng: a.lng + (Math.random() - 0.5) * 0.0002,
        }))
      );
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="absolute inset-0 z-0">
      <MapContainer
        center={[41.3111, 69.2797]}
        zoom={14}
        zoomControl={false}
        scrollWheelZoom={false}
        dragging={false}
        className="w-full h-full grayscale"
      >
        {/* СЕРАЯ КАРТА */}
        <TileLayer
          url="https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png"
        />

        {/* Животные */}
        {animals.map((a) => (
          <Marker
            key={a.id}
            position={[a.lat, a.lng]}
            icon={animalIcon(a.emoji)}
          />
        ))}
      </MapContainer>

      {/* затемнение */}
      <div className="absolute inset-0 bg-white/60" />
    </div>
  );
};

export default LiveMapBackground;
