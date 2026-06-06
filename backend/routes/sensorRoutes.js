const express = require("express");
const router = express.Router();
const sensorController = require("../controllers/sensorController");

// POST /api/sensors - Store new data
router.post("/sensors", sensorController.storeData);

// GET /api/latest - Get latest reading
router.get("/latest", sensorController.getLatest);

// GET /api/sensors - Get historical readings
router.get("/sensors", sensorController.getHistory);

module.exports = router;
