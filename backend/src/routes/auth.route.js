const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");

router.post("/register", authController.registerVoter);
router.post("/verify-fingerprint", authController.verifyFingerprint);
router.get("/all-voters", authController.getAllVoters); // focus-later admin route

module.exports = router;