const express = require("express");
const pool = require("../../db/pool");

const router = express.Router();

// ---------- Create FLIGHT_LEG ----------
router.post("/flight-legs", async (req, res, next) => {
  try {
    const {
      flight_number, leg_number,
      departure_airport_code, arrival_airport_code,
      scheduled_departure_time, scheduled_arrival_time
    } = req.body;

    const required = [
      flight_number, leg_number,
      departure_airport_code, arrival_airport_code,
      scheduled_departure_time, scheduled_arrival_time
    ];

    if (required.some(v => v === undefined || v === null || v === "")) {
      return res.status(400).json({ message: "Missing required fields for flight-legs" });
    }

    await pool.query(
      `INSERT INTO FLIGHT_LEG
       (flight_number, leg_number, departure_airport_code, arrival_airport_code, scheduled_departure_time, scheduled_arrival_time)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [flight_number, leg_number, departure_airport_code, arrival_airport_code, scheduled_departure_time, scheduled_arrival_time]
    );

    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

router.put("/flight-legs/:flightNumber/:legNumber", async (req, res, next) => {
  try {
    const flightNumber = req.params.flightNumber;
    const legNumber = Number(req.params.legNumber);
    if (!flightNumber || !Number.isFinite(legNumber)) {
      return res.status(400).json({ message: "Invalid flightNumber or legNumber" });
    }

    const {
      departure_airport_code,
      arrival_airport_code,
      scheduled_departure_time,
      scheduled_arrival_time
    } = req.body;

    // ən az 1 field göndərilsin
    const hasAny =
      departure_airport_code !== undefined ||
      arrival_airport_code !== undefined ||
      scheduled_departure_time !== undefined ||
      scheduled_arrival_time !== undefined;

    if (!hasAny) {
      return res.status(400).json({ message: "Provide at least one field to update" });
    }

    const [r] = await pool.query(
      `UPDATE FLIGHT_LEG
       SET departure_airport_code = COALESCE(?, departure_airport_code),
           arrival_airport_code   = COALESCE(?, arrival_airport_code),
           scheduled_departure_time = COALESCE(?, scheduled_departure_time),
           scheduled_arrival_time   = COALESCE(?, scheduled_arrival_time)
       WHERE flight_number = ? AND leg_number = ?`,
      [
        departure_airport_code ?? null,
        arrival_airport_code ?? null,
        scheduled_departure_time ?? null,
        scheduled_arrival_time ?? null,
        flightNumber,
        legNumber
      ]
    );

    res.json({ affectedRows: r.affectedRows });
  } catch (e) { next(e); }
});

// ---------- Delete FLIGHT_LEG ----------
/**
 * DELETE /api/admin/flight-legs/KE123/1
 */
router.delete("/flight-legs/:flightNumber/:legNumber", async (req, res, next) => {
  try {
    const flightNumber = req.params.flightNumber;
    const legNumber = Number(req.params.legNumber);
    if (!flightNumber || !Number.isFinite(legNumber)) {
      return res.status(400).json({ message: "Invalid flightNumber or legNumber" });
    }

    const [r] = await pool.query(
      `DELETE FROM FLIGHT_LEG WHERE flight_number = ? AND leg_number = ?`,
      [flightNumber, legNumber]
    );

    res.json({ affectedRows: r.affectedRows });
  } catch (e) { next(e); }
});

router.get("/flight-legs", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT
         flight_number,
         leg_number,
         departure_airport_code,
         arrival_airport_code,
         scheduled_departure_time,
         scheduled_arrival_time
       FROM FLIGHT_LEG
       ORDER BY flight_number, leg_number`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

// ---------- GET FLIGHT_LEGS by flight_number ----------
router.get("/flight-legs/:flightNumber", async (req, res, next) => {
  try {
    const { flightNumber } = req.params;

    const [rows] = await pool.query(
      `SELECT
         flight_number,
         leg_number,
         departure_airport_code,
         arrival_airport_code,
         scheduled_departure_time,
         scheduled_arrival_time
       FROM FLIGHT_LEG
       WHERE flight_number = ?
       ORDER BY leg_number`,
      [flightNumber]
    );

    res.json(rows);
  } catch (e) { next(e); }
});



module.exports = router;
