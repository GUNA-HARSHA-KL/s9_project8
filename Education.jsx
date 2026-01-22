import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const Education = () => {
  const [city, setCity] = useState("");
  const [institutions, setInstitutions] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

const fetchInstitutions = async () => {
  if (!city.trim()) {
    setError("Please enter a city name");
    return;
  }

  setLoading(true);
  setError("");
  setInstitutions([]);

  const query = `
    [out:json][timeout:25];
    {{geocodeArea:${city}}}->.searchArea;
    (
      node["amenity"~"school|college|university"](area.searchArea);
      way["amenity"~"school|college|university"](area.searchArea);
    );
    out tags center;
  `;

  try {
    const url = "https://overpass-api.de/api/interpreter";
    const response = await axios.get(url, {
      params: { data: query },
    });

    const elements = response.data?.elements || [];

    if (elements.length === 0) {
      setError("No institutions found. Try a major city name.");
    } else {
      setInstitutions(elements);
    }
  } catch (err) {
    setError("Overpass API is overloaded. Please retry after a few seconds.");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="glass-container">
      <Link to="/">⬅ Back to Home</Link>

      <h1>Education Finder</h1>
      <p>Find schools, colleges, and universities in a city.</p>

      <input
        type="text"
        placeholder="Enter city name (e.g., Chennai)"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && fetchInstitutions()}
      />

      <button onClick={fetchInstitutions} disabled={loading}>
        {loading ? "Searching..." : "Search"}
      </button>

      {loading && <div className="loader"></div>}

      {error && <p className="error-message">{error}</p>}

      <ul>
        {institutions.map((item, index) => (
          <li key={index}>
            <strong>{item.tags?.name || "Unnamed Institution"}</strong>
            <p style={{ fontSize: "0.8rem", opacity: 0.7 }}>
              {item.tags?.amenity?.toUpperCase()}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Education;
