const express = require("express");
const router = express.Router();

router.use("/", require("./flights.routes"));
router.use("/", require("./reservations.routes"));

module.exports = router;
