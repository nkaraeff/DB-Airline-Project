const express = require("express");
const pool = require("../../db/pool");

const router = express.Router();

// ---------- Create LEG_INSTANCE ----------
router.post("/leg-instances", async (req, res, next) => {
  try {
    const {
      flight_number, leg_number, flight_date,
      airplane_id, number_of_available_seats,
      departure_airport_code, arrival_airport_code,
      departure_time, arrival_time // ✅ optional
    } = req.body;

    const required = [
      flight_number, leg_number, flight_date,
      airplane_id, number_of_available_seats,
      departure_airport_code, arrival_airport_code
    ];

    if (required.some(v => v === undefined || v === null || v === "")) {
      return res.status(400).json({ message: "Missing required fields for leg-instances" });
    }

    // ✅ scheduled saatları götür (əgər user göndərməyibsə)
    const [legs] = await pool.query(
      `SELECT scheduled_departure_time, scheduled_arrival_time
       FROM FLIGHT_LEG
       WHERE flight_number = ? AND leg_number = ?`,
      [flight_number, leg_number]
    );

    if (legs.length === 0) {
      return res.status(400).json({ message: "Flight leg not found. Create FLIGHT_LEG first." });
    }

    const schedDep = legs[0].scheduled_departure_time; // TIME
    const schedArr = legs[0].scheduled_arrival_time;   // TIME

    // ✅ default: flight_date + scheduled_time (DATETIME)
    const depDT = departure_time ?? `${flight_date} ${schedDep}`;
    const arrDT = arrival_time ?? `${flight_date} ${schedArr}`;

    await pool.query(
      `INSERT INTO LEG_INSTANCE
       (flight_number, leg_number, flight_date, airplane_id, number_of_available_seats,
        departure_airport_code, arrival_airport_code, departure_time, arrival_time)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        flight_number, leg_number, flight_date, airplane_id, number_of_available_seats,
        departure_airport_code, arrival_airport_code, depDT, arrDT
      ]
    );

    res.status(201).json({ ok: true, departure_time: depDT, arrival_time: arrDT });
  } catch (e) { next(e); }
});


router.put("/leg-instances/:flightNumber/:legNumber/:flightDate", async (req, res, next) => {
  try {
    const { flightNumber, legNumber, flightDate } = req.params;

    const {
      airplane_id,
      number_of_available_seats,
      departure_time,
      arrival_time
    } = req.body;

    const hasAny =
      airplane_id !== undefined ||
      number_of_available_seats !== undefined ||
      departure_time !== undefined ||
      arrival_time !== undefined;

    if (!hasAny) {
      return res.status(400).json({ message: "Provide at least one field to update" });
    }

    const [r] = await pool.query(
      `UPDATE LEG_INSTANCE
       SET airplane_id = COALESCE(?, airplane_id),
           number_of_available_seats = COALESCE(?, number_of_available_seats),
           departure_time = COALESCE(?, departure_time),
           arrival_time = COALESCE(?, arrival_time)
       WHERE flight_number = ?
         AND leg_number = ?
         AND flight_date = ?`,
      [
        airplane_id ?? null,
        number_of_available_seats ?? null,
        departure_time ?? null,
        arrival_time ?? null,
        flightNumber,
        legNumber,
        flightDate
      ]
    );

    res.json({ affectedRows: r.affectedRows });
  } catch (e) { next(e); }
});


router.delete("/leg-instances/:flightNumber/:legNumber/:flightDate", async (req, res, next) => {
  try {
    let { flightNumber, legNumber, flightDate } = req.params;

    const legNum = Number(legNumber);
    if (!Number.isFinite(legNum) || legNum <= 0) {
      return res.status(400).json({ message: "Invalid legNumber" });
    }

    // ✅ normalize
    flightNumber = flightNumber.toUpperCase();
    flightDate = flightDate.slice(0, 10); // YYYY-MM-DD

    const [r] = await pool.query(
      `DELETE FROM LEG_INSTANCE
       WHERE UPPER(flight_number) = ?
         AND leg_number = ?
         AND flight_date = ?`,
      [flightNumber, legNum, flightDate]
    );

    if (r.affectedRows === 0) {
      return res.status(404).json({ message: "Leg instance not found", flightNumber, legNum, flightDate });
    }

    res.json({ ok: true, affectedRows: r.affectedRows });
  } catch (e) { next(e); }
});


// ---------- GET all LEG_INSTANCES ----------
router.get("/leg-instances", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT
         flight_number,
         leg_number,
         flight_date,
         airplane_id,
         number_of_available_seats,
         departure_airport_code,
         arrival_airport_code,
         departure_time,
         arrival_time
       FROM LEG_INSTANCE
       ORDER BY flight_date DESC, flight_number, leg_number`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

router.get("/leg-instances/:flightNumber/:flightDate", async (req, res, next) => {
  try {
    const { flightNumber, flightDate } = req.params;

    const [rows] = await pool.query(
      `SELECT
         flight_number, leg_number, flight_date,
         airplane_id, number_of_available_seats,
         departure_airport_code, arrival_airport_code,
         departure_time, arrival_time
       FROM LEG_INSTANCE
       WHERE flight_number = ?
         AND flight_date = ?
       ORDER BY leg_number`,
      [flightNumber, flightDate]
    );

    res.json(rows);
  } catch (e) { next(e); }
});

module.exports = router;
