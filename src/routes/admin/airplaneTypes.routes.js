const express = require("express");
const pool = require("../../db/pool");

const router = express.Router();

router.post("/airplane-types", async (req, res, next) => {
  try {
    const { airplane_type_name } = req.body;
    if (!airplane_type_name)
      return res.status(400).json({ message: "airplane_type_name required" });

    await pool.query(
      `INSERT INTO AIRPLANE_TYPE (airplane_type_name) VALUES (?)`,
      [String(airplane_type_name).trim()]
    );

    res.status(201).json({ ok: true });
  } catch (e) {
    if (e && e.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "This airplane_type_name already exists." });
    }
    next(e);
  }
});

router.put("/airplane-types/:name", async (req, res, next) => {
  try {
    const oldName = req.params.name;
    const { airplane_type_name } = req.body;

    if (!airplane_type_name)
      return res.status(400).json({ message: "airplane_type_name required" });

    const newName = String(airplane_type_name).trim();

    const [r] = await pool.query(
      `UPDATE AIRPLANE_TYPE
       SET airplane_type_name = ?
       WHERE airplane_type_name = ?`,
      [newName, oldName]
    );

    res.json({ affectedRows: r.affectedRows });
  } catch (e) { next(e); }
});

router.delete("/airplane-types/:name", async (req, res, next) => {
  try {
    const name = req.params.name;
    const [r] = await pool.query(
      `DELETE FROM AIRPLANE_TYPE WHERE airplane_type_name = ?`,
      [name]
    );
    res.json({ affectedRows: r.affectedRows });
  } catch (e) {
    if (e && (e.code === "ER_ROW_IS_REFERENCED_2" || e.errno === 1451)) {
      return res.status(409).json({
        message: "This airplane type is used by AIRPLANE records, cannot delete."
      });
    }
    next(e);
  }
});

router.get("/airplane-types", async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT airplane_type_name
       FROM AIRPLANE_TYPE
       ORDER BY airplane_type_name`
    );
    res.json(rows);
  } catch (e) { next(e); }
});

module.exports = router;
