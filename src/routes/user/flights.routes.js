const express = require("express");
const pool = require("../../db/pool");

const router = express.Router();

// GET /api/flights/search?from=ICN&to=CJU&date=2025-12-14
// GET /api/flights/search
router.get("/flights/search", async (req, res, next) => {
  try {
    const { from, to, date } = req.query;

    if (!from || !to || !date) {
      return res.status(400).json({ message: "from, to, date required" });
    }

    const [rows] = await pool.query(
      `
      SELECT
        li.flight_number,
        li.leg_number,
        li.flight_date,
        li.number_of_available_seats,
        f.class,
        f.price,
        f.currency
      FROM LEG_INSTANCE li
      JOIN FARE f
        ON f.flight_number = li.flight_number
       AND f.leg_number = li.leg_number
      WHERE li.departure_airport_code = ?
        AND li.arrival_airport_code = ?
        AND li.flight_date = ?
        AND li.number_of_available_seats > 0
      ORDER BY li.flight_number, li.leg_number
      `,
      [from, to, date]
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
});


module.exports = router;
