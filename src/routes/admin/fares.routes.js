const express = require("express");
const pool = require("../../db/pool");
const router = express.Router();

// GET all fares
router.get("/fares", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM FARE ORDER BY flight_number, leg_number`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

// POST add fare
router.post("/fares", async (req, res, next) => {
  try {
    const { flight_number, leg_number, class: cls, price, currency } = req.body;

    if (!flight_number || !leg_number || !cls || !price) {
      return res.status(400).json({ message: "Missing fare fields" });
    }

    await pool.query(
      `INSERT INTO FARE (flight_number, leg_number, class, price, currency)
       VALUES (?, ?, ?, ?, ?)`,
      [flight_number, leg_number, cls, price, currency || "AZN"]
    );

    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

// DELETE fare
router.delete("/fares/:id", async (req, res, next) => {
  try {
    const [r] = await pool.query(
      `DELETE FROM FARE WHERE fare_id = ?`,
      [req.params.id]
    );
    res.json({ affectedRows: r.affectedRows });
  } catch (e) { next(e); }
});

module.exports = router;
