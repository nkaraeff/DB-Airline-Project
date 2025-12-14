const express = require("express")
const pool = require("../../db/pool")
const router = express.Router()

router.get("/customers", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM CUSTOMER ORDER BY customer_id DESC"
    )
    res.json(rows)
  } catch (e) { next(e) }
})

router.post("/customers", async (req, res, next) => {
  try {
    const { name, phone } = req.body
    if (!name || !phone) {
      return res.status(400).json({ message: "Missing fields" })
    }
    await pool.query(
      "INSERT INTO CUSTOMER (name, phone) VALUES (?, ?)",
      [name, phone]
    )
    res.status(201).json({ ok: true })
  } catch (e) { next(e) }
})

router.delete("/customers/:id", async (req, res, next) => {
  try {
    const [r] = await pool.query(
      "DELETE FROM CUSTOMER WHERE customer_id = ?",
      [req.params.id]
    )
    res.json({ affectedRows: r.affectedRows })
  } catch (e) { next(e) }
})

module.exports = router
