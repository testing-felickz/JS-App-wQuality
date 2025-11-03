// Simple Weather Station Web App (Node.js/Express/SQLite)
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// App setup
const app = express();
const PORT = process.env.PORT || 3000;

// Configure SQLite (change db path as needed)
const DB_PATH = path.join(__dirname, 'weather.db');
const db = new sqlite3.Database(DB_PATH);

// Middleware to serve static CSS (if needed)
app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

// Utility to escape HTML
function escape(html) {
    if (typeof html !== "string") return html;
    return html
    .replace(/&/g, "&amp;")
    .replace(/>/g, "&gt;")
    .replace(/</g, "&lt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Helpers for HTML fragments
function renderStationCard(station) {
    return `
    <div class="station-card">
        <h3>${escape(station.name || 'Unknown Station')}</h3>
        <p class="station-id">Station ID: ${escape(station.station || 'N/A')}</p>
        <div class="weather-info">
            <p><strong>Temperature:</strong> ${escape(station.temperature || 'N/A')}°C</p>
            <p><strong>Humidity:</strong> ${escape(station.humidity || 'N/A')}%</p>
            <p><strong>Pressure:</strong> ${escape(station.pressure || 'N/A')} hPa</p>
            <p><strong>Wind Speed:</strong> ${escape(station.wind_speed || 'N/A')} km/h</p>
        </div>
        <a href="/?station=${encodeURIComponent(station.station)}" class="btn">View Details</a>
    </div>
    `;
}

function renderStationDetail(station) {
    return `
        <h2>${escape(station.name || 'Unknown Station')}</h2>
        <div class="detail-grid">
            <div class="detail-item"><label>Station ID:</label><span>${escape(station.station || 'N/A')}</span></div>
            <div class="detail-item"><label>Location:</label><span>${escape(station.location || 'N/A')}</span></div>
            <div class="detail-item"><label>Temperature:</label><span>${escape(station.temperature || 'N/A')}°C</span></div>
            <div class="detail-item"><label>Humidity:</label><span>${escape(station.humidity || 'N/A')}%</span></div>
            <div class="detail-item"><label>Pressure:</label><span>${escape(station.pressure || 'N/A')} hPa</span></div>
            <div class="detail-item"><label>Wind Speed:</label><span>${escape(station.wind_speed || 'N/A')} km/h</span></div>
            <div class="detail-item"><label>Wind Direction:</label><span>${escape(station.wind_direction || 'N/A')}</span></div>
            <div class="detail-item"><label>Last Updated:</label><span>${escape(station.last_updated || 'N/A')}</span></div>
        </div>
        <a href="/" class="btn">← Back to All Stations</a>
    `;
}

// HTML Full Page Template
function renderPage(content) {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Weather Station Dashboard</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 10px;
            padding: 30px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
        }
        h1 {
            color: #333;
            margin-bottom: 30px;
            text-align: center;
            font-size: 2.5em;
        }
        .weather-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 20px;
            margin-top: 20px;
        }
        .station-card {
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            border-radius: 8px;
            padding: 20px;
            transition: transform 0.3s, box-shadow 0.3s;
        }
        .station-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 5px 20px rgba(0,0,0,0.15);
        }
        .station-card h3 {
            color: #333;
            margin-bottom: 10px;
            font-size: 1.5em;
        }
        .station-id {
            color: #666;
            font-size: 0.9em;
            margin-bottom: 15px;
        }
        .weather-info {
            margin: 15px 0;
        }
        .weather-info p {
            margin: 8px 0;
            color: #444;
        }
        .btn {
            display: inline-block;
            background: #667eea;
            color: white;
            padding: 10px 20px;
            text-decoration: none;
            border-radius: 5px;
            margin-top: 10px;
            transition: background 0.3s;
        }
        .btn:hover {
            background: #5568d3;
        }
        .station-detail {
            background: #f9f9f9;
            padding: 20px;
            border-radius: 8px;
        }
        .station-detail h2 {
            color: #333;
            margin-bottom: 20px;
            font-size: 2em;
        }
        .detail-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
            gap: 15px;
            margin: 20px 0;
        }
        .detail-item {
            background: white;
            padding: 15px;
            border-radius: 5px;
            border-left: 4px solid #667eea;
        }
        .detail-item label {
            font-weight: bold;
            color: #666;
            display: block;
            margin-bottom: 5px;
        }
        .detail-item span {
            color: #333;
            font-size: 1.1em;
        }
        .no-data, .error {
            text-align: center;
            padding: 40px;
            color: #666;
            font-size: 1.2em;
        }
        .error { color: #d9534f; }
        .refresh-btn {
            float: right;
            background: #28a745;
        }
        .refresh-btn:hover { background: #218838; }
    </style>
</head>
<body>
    <div class="container">
        <h1>🌤️ Weather Station Dashboard</h1>
        <a href="/" class="btn refresh-btn">Refresh</a>
        ${content}
    </div>
</body>
</html>`;
}

// Home route: all stations or detail
app.get('/', (req, res) => {
    const stationId = req.query.station && /^\d+$/.test(req.query.station) ? parseInt(req.query.station, 10) : null;

    if (stationId) {
        // Single station detail mode
        db.all('SELECT * FROM weather_stations WHERE station = ?', [stationId], (err, rows) => {
            if (err) {
                res.send(renderPage('<p class="error">Error loading station data.</p>'));
                return;
            }
            if (rows.length > 0) {
                const detailHtml = `<div class="station-detail">${renderStationDetail(rows[0])}</div>`;
                res.send(renderPage(detailHtml));
            } else {
                res.send(renderPage('<p class="error">Weather station not found.</p>'));
            }
        });
    } else {
        // Grid view: all stations
        db.all('SELECT * FROM weather_stations', [], (err, rows) => {
            if (err) {
                res.send(renderPage('<p class="error">Error loading stations.</p>'));
                return;
            }
            let grid;
            if (!rows || rows.length === 0) {
                grid = '<p class="no-data">No weather stations found.</p>';
            } else {
                grid = `<div class="weather-grid">\n${rows.map(renderStationCard).join('\n')}\n</div>`;
            }
            res.send(renderPage(grid));
        });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Weather Station Dashboard running at http://localhost:${PORT}/`);
});

/*
 * Database Table Schema Example (for reference, not included in NodeJS app):
 * 
 * CREATE TABLE weather_stations (
 *   station INTEGER PRIMARY KEY,
 *   name TEXT,
 *   location TEXT,
 *   temperature REAL,
 *   humidity REAL,
 *   pressure REAL,
 *   wind_speed REAL,
 *   wind_direction TEXT,
 *   last_updated TEXT
 * );
 */
