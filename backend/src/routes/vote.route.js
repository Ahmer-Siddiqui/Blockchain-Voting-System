const express = require("express");
const router = express.Router();
const voteController = require("../controllers/vote.controller");

router.post("/cast-vote", voteController.castVote);
router.get("/candidates", voteController.getCandidates);

module.exports = router;
