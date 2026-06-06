const { getDB } = require("../config/db");

const calculateWQI = (data) => {
    const { ph, turbidity, temperature } = data;
    let quality = 100;

    // pH penalty (Range 6.5-8.5 is safe)
    const phDist = Math.abs(ph - 7.5);
    if (phDist > 1) quality -= (phDist - 1) * 20;

    // Turbidity penalty (Safe < 5NTU, Warning < 50NTU)
    if (turbidity > 5) quality -= (turbidity - 5) * 1.5;

    // Temperature penalty (Range 10-30 is safe)
    if (temperature > 30) quality -= (temperature - 30) * 3;
    if (temperature < 10) quality -= (10 - temperature) * 3;

    return Math.max(0, Math.min(100, Math.round(quality)));
};

exports.storeData = async (req, res) => {
    const { ph, turbidity, temperature, conductivity, tds, dissolved_oxygen } = req.body;

    if (ph === undefined || turbidity === undefined || temperature === undefined) {
        return res.status(400).json({ error: "Missing required parameters (ph, turbidity, temperature)" });
    }

    try {
        const { pool, type } = await getDB();

        if (type === "mysql") {
            const [result] = await pool.query(
                "INSERT INTO water_data (ph, turbidity, temperature, conductivity, tds, dissolved_oxygen) VALUES (?, ?, ?, ?, ?, ?)",
                [ph, turbidity, temperature, conductivity || null, tds || null, dissolved_oxygen || null]
            );
            res.json({ message: "Data stored successfully", id: result.insertId });
        } else {
            const sql = `INSERT INTO water_data (ph, turbidity, temperature, conductivity, tds, dissolved_oxygen) VALUES (?, ?, ?, ?, ?, ?)`;
            pool.run(sql, [ph, turbidity, temperature, conductivity || null, tds || null, dissolved_oxygen || null], function (err) {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ message: "Data stored successfully", id: this.lastID });
            });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getLatest = async (req, res) => {
    try {
        const { pool, type } = await getDB();
        let row;

        if (type === "mysql") {
            const [rows] = await pool.query("SELECT * FROM water_data ORDER BY timestamp DESC LIMIT 1");
            row = rows[0];
        } else {
            row = await new Promise((resolve, reject) => {
                pool.get("SELECT * FROM water_data ORDER BY timestamp DESC LIMIT 1", (err, row) => {
                    if (err) reject(err);
                    else resolve(row);
                });
            });
        }

        if (!row) return res.status(404).json({ message: "No data found" });

        const wqi = calculateWQI(row);
        res.json({ ...row, wqi });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getHistory = async (req, res) => {
    const hours = parseInt(req.query.hours) || 24;
    try {
        const { pool, type } = await getDB();
        let rows;

        if (type === "mysql") {
            const [results] = await pool.query(
                "SELECT * FROM water_data WHERE timestamp >= NOW() - INTERVAL ? HOUR ORDER BY timestamp ASC",
                [hours]
            );
            rows = results;
        } else {
            rows = await new Promise((resolve, reject) => {
                pool.all(
                    "SELECT * FROM water_data WHERE timestamp >= datetime('now', '-' || ? || ' hours') ORDER BY timestamp ASC",
                    [hours],
                    (err, rows) => {
                        if (err) reject(err);
                        else resolve(rows);
                    }
                );
            });
        }
        res.json(rows || []);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

