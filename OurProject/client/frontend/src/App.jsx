// import logo from './logo.svg';
// import './App.css';

// function App() {
//   return (
//     <div className="App">
//       <header className="App-header">
//         <img src={logo} className="App-logo" alt="logo" />
//         <p>
//           Edit <code>src/App.js</code> and save to reload.
//         </p>
//         <a
//           className="App-link"
//           href="https://reactjs.org"
//           target="_blank"
//           rel="noopener noreferrer"
//         >
//           Learn React
//         </a>
//       </header>
//     </div>
//   );
// }

// export default App;
import React, { useEffect, useState } from "react";

const API_BASE = "https://localhost:5000"; // Update if your Flask API runs elsewhere

function App() {
  const [airports, setAirports] = useState([]);
  const [selectedAirport, setSelectedAirport] = useState("");
  const [selectedDay, setSelectedDay] = useState("1");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const daysOfWeek = [
    { id: "1", name: "Monday" },
    { id: "2", name: "Tuesday" },
    { id: "3", name: "Wednesday" },
    { id: "4", name: "Thursday" },
    { id: "5", name: "Friday" },
    { id: "6", name: "Saturday" },
    { id: "7", name: "Sunday" },
  ];

  useEffect(() => {
    fetch(`${API_BASE}/airports`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => setAirports(data))
      .catch((error) => {
        console.error("Failed to fetch airports:", error);
        setAirports([]);
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    const response = await fetch(`${API_BASE}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        day_of_week: Number(selectedDay),
        airport_id: Number(selectedAirport),
      }),
    });
    const data = await response.json();
    setResult(data);
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 500, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h2>Flight Delay Predictor</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            Day of Week:
            <select
              value={selectedDay}
              onChange={(e) => setSelectedDay(e.target.value)}
              style={{ marginLeft: 8 }}
            >
              {daysOfWeek.map((day) => (
                <option key={day.id} value={day.id}>
                  {day.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div style={{ marginTop: 16 }}>
          <label>
            Airport:
            <select
              value={selectedAirport}
              onChange={(e) => setSelectedAirport(e.target.value)}
              style={{ marginLeft: 8 }}
              required
            >
              <option value="">Select airport</option>
              {airports.map((a) => (
                <option key={a.OriginAirportID} value={a.OriginAirportID}>
                  {a.OriginAirportName || a.ORIGIN_AIRPORT}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button type="submit" style={{ marginTop: 24 }} disabled={loading || !selectedAirport}>
          {loading ? "Predicting..." : "Predict Delay"}
        </button>
      </form>
      {result && (
        <div style={{ marginTop: 32, padding: 16, border: "1px solid #ccc" }}>
          <h3>Prediction Result</h3>
          <p>
            <strong>Chance Delayed:</strong> {(result.chance_delayed * 100).toFixed(2)}%
          </p>
          <p>
            <strong>Confidence:</strong> {(result.confidence * 100).toFixed(2)}%
          </p>
        </div>
      )}
    </div>
  );
}

export default App;
