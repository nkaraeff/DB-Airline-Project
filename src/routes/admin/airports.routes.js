const express = require("express");
const pool = require("../../db/pool");

const router = express.Router();

router.post("/airports", async (req, res, next) => {
  try {
    const { airport_code, name, city, state } = req.body;
    if (!airport_code || !name || !city)
      return res.status(400).json({ message: "airport_code, name, city required" });

    await pool.query(
      `INSERT INTO AIRPORT (airport_code, name, city, state) VALUES (?, ?, ?, ?)`,
      [airport_code.trim().toUpperCase(), name.trim(), city.trim(), state?.trim() || null]
    );

    res.status(201).json({ ok: true });
  } catch (e) {
    // Duplicate key (MySQL)
    if (e && e.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "This airport_code already exists." });
    }
    next(e);
  }
});

router.put("/airports/:code", async (req, res, next) => {
  try {
    const code = req.params.code;
    const { name, city, state } = req.body;

    const [r] = await pool.query(
      `UPDATE AIRPORT
       SET name = COALESCE(?, name),
           city = COALESCE(?, city),
           state = COALESCE(?, state)
       WHERE airport_code = ?`,
      [name ?? null, city ?? null, state ?? null, code]
    );

    res.json({ affectedRows: r.affectedRows });
  } catch (e) { next(e); }
});

router.delete("/airports/:code", async (req, res, next) => {
  try {
    const code = req.params.code;
    const [r] = await pool.query(`DELETE FROM AIRPORT WHERE airport_code = ?`, [code]);
    res.json({ affectedRows: r.affectedRows });
  } catch (e) { next(e); }
});

router.get("/airports", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT airport_code, name, city, state
       FROM AIRPORT
       ORDER BY airport_code`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

module.exports = router;
