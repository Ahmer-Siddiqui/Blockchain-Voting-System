const Voter = require("../models/voter.model");
const { vote, getCandidates } = require("../services/blockchain.service");

exports.castVote = async (req, res) => {
    const { walletAddress, candidateIndex } = req.body;

    const voter = await Voter.findOne({ walletAddress });
    if (!voter) return res.status(404).json({ error: "Voter not registered" });

    if (!voter.fingerprintVerified)
        return res.status(403).json({ error: "Fingerprint not verified" });

    if (voter.hasVoted)
        return res.status(400).json({ error: "You have already voted" });

    try {
        const txHash = await vote(candidateIndex);
        voter.hasVoted = true;
        await voter.save();
        res.json({ message: "Vote cast", txHash });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Blockchain error" });
    }
};

exports.getCandidates = async (req, res) => {
    try {
        const candidates = await getCandidates();
        res.json(candidates);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch candidates" });
    }
};