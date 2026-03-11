import { ethers } from 'ethers';
import { createRequire } from 'module';
import path from 'path';
import env from '../../config/env.js';

const require = createRequire(import.meta.url);
const contractPath = path.resolve('./artifacts/contracts/Voting.sol/Voting.json');
const contractArtifact = require(contractPath);

const PRIVATE_KEY = env('ACCOUNT_PRIVATE_KEY');
const CONTRACT_ADDRESS = env('CONTRACT_ADDRESS');
const NETWORK = env('NETWORK');
const LOCAL_RPC = env('LOCAL_RPC');
const SEPOLIA_RPC = env('SEPOLIA_RPC');

// Select RPC based on environment (local or testnet)
const RPC_URL = NETWORK === 'local' ? LOCAL_RPC : SEPOLIA_RPC;
const provider = new ethers.JsonRpcProvider(RPC_URL);
const wallet = new ethers.Wallet(PRIVATE_KEY, provider);

// Loading contract
const contractAddress = CONTRACT_ADDRESS;
const contractAbi = contractArtifact.abi;
const contract = new ethers.Contract(contractAddress, contractAbi, wallet);

// Methods
export async function voteOnBlockchain(candidateIds, cnicNumber) {
  try {
    const tx = await contract.vote(candidateIds, cnicNumber);
    await tx.wait(); // Wait for confirmation
    console.log(`🟢 Vote Tx Hash: ${tx.hash}`);
    return { success: true, data: tx.hash };
  } catch (error) {
    console.error('❌ Blockchain Vote Error:', error);
    // Extract the reason from blockchain error
    const reason =
      error.reason || error.shortMessage || error.message || 'Blockchain transaction failed';
    return { success: false, message: `Blockchain Error: ${reason}` };
  }
}

export async function getCandidateVotes(candidateId) {
  const votes = await contract.getVotes(candidateId);
  return votes.toString();
}

export { contract };
