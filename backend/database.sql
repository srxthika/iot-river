-- SQL Script to initialize the River Monitor Database

-- 1. Create the database (Run this manually in MySQL Workbench or terminal)
-- CREATE DATABASE IF NOT EXISTS river_monitor;
-- USE river_monitor;

-- 2. Create the water_data table
CREATE TABLE IF NOT EXISTS water_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ph FLOAT NOT NULL,
    turbidity FLOAT NOT NULL,
    temperature FLOAT NOT NULL,
    conductivity FLOAT DEFAULT NULL,
    tds FLOAT DEFAULT NULL,
    dissolved_oxygen FLOAT DEFAULT NULL,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Insert some dummy data for initial testing
INSERT INTO water_data (ph, turbidity, temperature, conductivity, tds, dissolved_oxygen) 
VALUES (7.2, 15.3, 25.5, 450.5, 320.0, 8.5);
