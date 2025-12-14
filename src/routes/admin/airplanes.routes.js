const express = require("express");
const pool = require("../../db/pool");

const router = express.Router();

router.post("/airplanes", async (req, res, next) => {
  try {
    const { airplane_id, airplane_type_name } = req.body;

    if (airplane_id === undefined || airplane_id === null || !airplane_type_name)
      return res.status(400).json({ message: "airplane_id, airplane_type_name required" });

    await pool.query(
      `INSERT INTO AIRPLANE (airplane_id, airplane_type_name) VALUES (?, ?)`,
      [Number(airplane_id), airplane_type_name.trim()]
    );

    res.status(201).json({ ok: true });
  } catch (e) {
    if (e.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "This airplane_id already exists." });
    if (e.code === "ER_NO_REFERENCED_ROW_2") return res.status(409).json({ message: "airplane_type_name does not exist in airplane_type." });
    next(e);
  }
});

router.put("/airplanes/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { airplane_type_name } = req.body;

    if (!airplane_type_name)
      return res.status(400).json({ message: "airplane_type_name required" });

    const [r] = await pool.query(
      `UPDATE AIRPLANE SET airplane_type_name = ? WHERE airplane_id = ?`,
      [airplane_type_name.trim(), id]
    );

    res.json({ affectedRows: r.affectedRows });
  } catch (e) {
    if (e.code === "ER_NO_REFERENCED_ROW_2") return res.status(409).json({ message: "airplane_type_name does not exist in airplane_type." });
    next(e);
  }
});

router.delete("/airplanes/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const [r] = await pool.query(`DELETE FROM AIRPLANE WHERE airplane_id = ?`, [id]);
    res.json({ affectedRows: r.affectedRows });
  } catch (e) {
    if (e.code === "ER_ROW_IS_REFERENCED_2" || e.errno === 1451) {
      return res.status(409).json({ message: "This airplane is referenced by other tables, cannot delete." });
    }
    next(e);
  }
});

router.get("/airplanes", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT airplane_id, airplane_type_name
       FROM AIRPLANE
       ORDER BY airplane_id`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

module.exports = router;
