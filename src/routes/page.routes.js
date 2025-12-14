const express = require("express");
const router = express.Router();

// USER PAGES
router.get("/", (req, res) => res.render("user/search"));
router.get("/reserve", (req, res) => res.render("user/reserve"));
router.get("/inquiry", (req, res) => res.render("user/inquiry"));

// ADMIN PAGES  ⬅️ MÜTLƏQ BURDA OLMALIDIR
router.get("/admin", (req, res) => res.redirect("/admin/airports"));
router.get("/admin/airports", (req, res) => res.render("admin/airports"));
router.get("/admin/airplanes", (req, res) => res.render("admin/airplanes"));
router.get("/admin/flights", (req, res) => res.render("admin/flights"));
router.get("/admin/flight-legs", (req, res) => res.render("admin/flight-legs"));
router.get("/admin/leg-instances", (req, res) => res.render("admin/leg-instances"));
router.get("/admin/fares", (req, res) => res.render("admin/fares"));
router.get("/admin/customers", (req, res) =>res.render("admin/customers"))
router.get("/admin/airplane-types", (req, res) => res.render("admin/airplane-types"));

module.exports = router;
