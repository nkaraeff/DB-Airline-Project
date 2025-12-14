const express = require("express");
const pool = require("../../db/pool");

const router = express.Router();

// ---------- FLIGHT CRUD ----------
router.post("/flights", async (req, res, next) => {
  try {
    const { flight_number, airline, weekdays } = req.body;
    if (!flight_number || !airline || !weekdays)
      return res.status(400).json({ message: "flight_number, airline, weekdays required" });

    await pool.query(
      `INSERT INTO FLIGHT (flight_number, airline, weekdays) VALUES (?, ?, ?)`,
      [flight_number, airline, weekdays]
    );

    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

router.put("/flights/:flightNumber", async (req, res, next) => {
  try {
    const flightNumber = req.params.flightNumber;
    const { airline, weekdays } = req.body;

    const [r] = await pool.query(
      `UPDATE FLIGHT
       SET airline = COALESCE(?, airline),
           weekdays = COALESCE(?, weekdays)
       WHERE flight_number = ?`,
      [airline ?? null, weekdays ?? null, flightNumber]
    );

    res.json({ affectedRows: r.affectedRows });
  } catch (e) { next(e); }
});

router.delete("/flights/:flightNumber", async (req, res, next) => {
  try {
    const flightNumber = req.params.flightNumber;
    const [r] = await pool.query(`DELETE FROM FLIGHT WHERE flight_number = ?`, [flightNumber]);
    res.json({ affectedRows: r.affectedRows });
  } catch (e) { next(e); }
});
router.get("/flights", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT flight_number, airline, weekdays FROM FLIGHT ORDER BY flight_number"
    );
    res.json(rows);
  } catch (e) { next(e); }
});

module.exports = router;
