const express = require("express");
const pool = require("../../db/pool");
const { reserveSeatTx, cancelReservationTx } = require("../../services/reservation.service");

const router = express.Router();

/**
 * POST /api/reservations
 */
router.post("/reservations", async (req, res, next) => {
  try {
    const input = req.body;

    const required = ["flight_number","leg_number","flight_date","seat_number","customer_name","customer_phone"];
    for (const k of required) {
      if (input[k] === undefined || input[k] === null || input[k] === "") {
        return res.status(400).json({ message: `Missing field: ${k}` });
      }
    }

    const result = await reserveSeatTx(input);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/reservations/:id
 */
router.delete("/reservations/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const result = await cancelReservationTx(id);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/reservations?phone=...
 */
router.get("/reservations", async (req, res, next) => {
  try {
    const { phone } = req.query;
    if (!phone) return res.status(400).json({ message: "Required query: phone" });

    const [rows] = await pool.query(
      `SELECT
         r.reservation_id,
         r.flight_number, r.leg_number, r.flight_date, r.seat_number,
         r.created_at,
         c.name AS customer_name,
         c.phone AS customer_phone
       FROM SEAT_RESERVATION r
       JOIN CUSTOMER c ON c.customer_id = r.customer_id
       WHERE c.phone = ?
       ORDER BY r.created_at DESC`,
      [phone]
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
