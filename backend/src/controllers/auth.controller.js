const Voter = require("../models/voter.model");

// Step 1: Register voter
exports.registerVoter = async (req, res) => {
    const { name, cnic, walletAddress } = req.body;

    if (!name || !cnic || !walletAddress) {
        return res.status(400).json({ error: "All fields required" });
    }

    try {
        const existing = await Voter.findOne({ $or: [{ cnic }, { walletAddress }] });
        if (existing) {
            return res.status(409).json({ error: "CNIC or wallet already registered" });
        }

        const voter = new Voter({ name, cnic, walletAddress });
        await voter.save();
        res.status(201).json({ message: "Voter registered", voterId: voter._id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to register voter" });
    }
};

// Step 2: Fingerprint verification (called from React Native)
exports.verifyFingerprint = async (req, res) => {
    const { walletAddress } = req.body;

    let voter = await Voter.findOne({ walletAddress });

    if (!voter) {
        voter = new Voter({ walletAddress });
    }

    voter.fingerprintVerified = true;
    await voter.save();

    res.json({ message: "Fingerprint verified" });
};

// (Will work later) Get all registered voters - for admin
exports.getAllVoters = async (req, res) => {
    const voters = await Voter.find({}, "-__v");
    res.json(voters);
};