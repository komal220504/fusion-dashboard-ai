import React, { useEffect, useState } from "react";
import axios from "axios";
import io from "socket.io-client";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix default marker icon issue
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom icons
const greenIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
  iconSize: [32, 32]
});

const yellowIcon = new L.Icon({
  iconUrl: "https://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
  iconSize: [32, 32]
});

// Connect socket
const socket = io("http://localhost:5000");

function App() {
  const [data, setData] = useState([]);

  useEffect(() => {
    // Load initial data
    axios
      .get("http://localhost:5000/data")
      .then(res => setData(res.data))
      .catch(err => console.log(err));

    // Real-time updates
    socket.on("newData", (point) => {
      setData(prev => [...prev, point]);
    });
  }, []);

  return (
    <>
      {/* TITLE */}
      <h2 style={{ textAlign: "center", margin: "10px" }}>
        Multi-Source Intelligence Fusion Dashboard
      </h2>

      {/* LEGEND */}
      <div
        style={{
          position: "absolute",
          top: 60,
          right: 10,
          background: "white",
          padding: "10px",
          borderRadius: "8px",
          zIndex: 1000,
          boxShadow: "0 0 5px rgba(0,0,0,0.3)"
        }}
      >
        <div>🟢 Verified Data</div>
        <div>🟡 AI Predicted</div>
      </div>

      {/* MAP */}
      <MapContainer
        center={[28.6, 77.2]}
        zoom={5}
        style={{ height: "90vh", width: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        {/* MARKERS */}
        {data.map((p, i) => (
          <Marker
            key={i}
            position={[p.lat, p.lng]}
            icon={p.type === "verified" ? greenIcon : yellowIcon}
          >
            <Popup>
              <div>
                <b>Status:</b> {p.type} <br />
                <b>Latitude:</b> {p.lat.toFixed(4)} <br />
                <b>Longitude:</b> {p.lng.toFixed(4)} <br />
                <br />
                {/* IMINT IMAGE */}
                <img
                  src="https://via.placeholder.com/100"
                  alt="intel"
                />
              </div>
            </Popup>
          </Marker>
        ))}

        {/* MOVEMENT PATH */}
        <Polyline positions={data.map(p => [p.lat, p.lng])} />
      </MapContainer>
    </>
  );
}

export default App;