const express = require("express");
const router = express.Router();

router.use("/", require("./airports.routes"));
router.use("/", require("./airplanes.routes"));
router.use("/", require("./flights.routes"));
router.use("/", require("./flightLegs.routes"));
router.use("/", require("./legInstances.routes"));
router.use("/", require("./airplanes.routes"));
router.use("/", require("./fares.routes"));
router.use("/", require("./customers.routes"));
router.use("/", require("./airplaneTypes.routes"));

module.exports = router;
