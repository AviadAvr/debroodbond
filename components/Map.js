import { useState } from "react";

// Google Maps embed (no API key needed). The keyless embed shows its own place
// box (name, address, "Open in Maps") without directions, so our own card with
// a Directions button sits exactly on top of it.
// The embed is a cross-origin iframe we can't control, so "recenter" reloads
// it, which restores the original centre and zoom.
export default function Map({ lat, lng, address, label, recenterLabel = "Recenter map", directionsLabel = "Directions" }) {
  const [version, setVersion] = useState(0);
  const query = address || (lat != null && lng != null ? `${lat},${lng}` : "");
  if (!query) return null;

  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;

  return (
    <div className="map-wrap">
      <iframe
        key={version}
        className="map"
        src={src}
        title={label ? `Google Maps – ${label}` : "Google Maps"}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <div className="map-card">
        {label && <strong>{label}</strong>}
        {address && <span>{address}</span>}
        <a className="map-directions" href={directions} target="_blank" rel="noreferrer">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path fill="currentColor" d="M21.7 11.3l-9-9a1 1 0 0 0-1.4 0l-9 9a1 1 0 0 0 0 1.4l9 9a1 1 0 0 0 1.4 0l9-9a1 1 0 0 0 0-1.4zM14 14.5V12h-4v3H8v-4a1 1 0 0 1 1-1h5V7.5l3.5 3.5z" />
          </svg>
          {directionsLabel}
        </a>
      </div>
      <button type="button" className="map-recenter" onClick={() => setVersion((v) => v + 1)} title={recenterLabel} aria-label={recenterLabel}>
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <circle cx="12" cy="12" r="4" fill="currentColor" />
          <path
            d="M12 2v3M12 19v3M2 12h3M19 12h3M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}
