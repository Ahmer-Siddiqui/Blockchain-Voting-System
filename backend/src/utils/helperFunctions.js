// Model
import Admin from '../models/AdminModel.js';
import ElectionCommission from '../models/ElectionCommissionModel.js';
import PollingOfficer from '../models/PollingOfficerModel.js';
import Candidate from '../models/CandidateModel.js';
import ElectionAgent from '../models/ElectionAgentModel.js';
import User from '../models/UserModel.js';
import { ethers } from 'ethers';
import mongoose from 'mongoose';
import env from '../config/env.js';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

// const ACCOUNT_PRIVATE_KEY = env('ACCOUNT_PRIVATE_KEY') ?? '';
// const CONTRACT_ADDRESS = env('CONTRACT_ADDRESS') ?? '';

// const contractABI = require('../../artifacts/contracts/Voting.sol/Voting.json'); /// ABI output after compiling contract

const generatePassword = (length) => {
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';
  const special = '!@#$%^&*()_+=-{}][:;\'"<>,.?/~`';

  // Ensure the required characters are included
  const requiredChars = [
    lower[Math.floor(Math.random() * lower.length)],
    upper[Math.floor(Math.random() * upper.length)],
    numbers[Math.floor(Math.random() * numbers.length)],
    special[Math.floor(Math.random() * special.length)]
  ];

  // Generate remaining characters
  const allChars = lower + upper + numbers + special;
  for (let i = requiredChars.length; i < length; i++) {
    requiredChars.push(allChars[Math.floor(Math.random() * allChars.length)]);
  }

  // Shuffle the characters
  const password = requiredChars.sort(() => Math.random() - 0.5).join('');

  return password;
};

const validateRequiredFields = (fieldsObj, requiredFieldsArr, formWhich = 'body') => {
  // const missingFields = requiredFieldsArr.filter(f => !fieldsObj[f]);
  const missingFields = requiredFieldsArr.filter(
    (f) => fieldsObj[f] === undefined || fieldsObj[f] === null
  );

  let errorMessage = '';
  if (missingFields.length > 0) {
    if (formWhich == 'query') {
      errorMessage = `Please provide required query params: ${missingFields.join(', ')}.`;
    } else {
      errorMessage = `Please provide required fields: ${missingFields.join(', ')}.`;
    }
    return errorMessage;
  }

  return null;
};

const isExistingObjectId = async (Model, id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) return false;
  const exists = await Model.exists({ _id: id });
  return !!exists;
};

const documentExists = async (model, query) => {
  try {
    const modelObj = {
      ElectionCommission: ElectionCommission,
      PollingOfficer: PollingOfficer,
      Candidate: Candidate,
      ElectionAgent: ElectionAgent,
      User: User
    };
    const exists = await modelObj[model]?.exists(query);
    return !!exists;
  } catch (error) {
    console.error('Error checking existence:', error);
    throw error;
  }
};

/*
For 'ACCOUNT_PRIVATE_KEY'
- use any locally generate Blockchain account private key, which is generated when you start local blockchain.
For 'CONTRACT_ADDRESS'
- use the contract address printed in terminal when you deploy the contract using `npx hardhat run scripts/deploy.js --network localhost`
*/
// const getContract = () => {
//   const YOUR_PRIVATE_KEY = ACCOUNT_PRIVATE_KEY ?? '';
//   const CONTRACT_ADDRESS = CONTRACT_ADDRESS ?? '';
//   const provider = new ethers.JsonRpcProvider('http://127.0.0.1:8545');
//   const wallet = new ethers.Wallet(YOUR_PRIVATE_KEY, provider);
//   return new ethers.Contract(CONTRACT_ADDRESS, contractABI.abi, wallet);
// };

const userInitialize = async ({ userData, adminData }) => {
  try {
    console.info('init', 'Initializing app...');

    // Check if already initialized
    const [adminExists, userExists] = await Promise.all([Admin.exists({}), User.exists({})]);

    if (adminExists && userExists) {
      console.info('init', 'App is already initialized!', 400);
      return true;
    }

    // Prepare admin document
    const admin = new Admin(adminData);

    // Prepare multiple user documents
    const users = userData.map((data) => new User(data));

    // Save all
    await Promise.all([admin.save(), ...users.map((user) => user.save())]);

    console.info('init', 'App initialization complete!');
    return true;
  } catch (error) {
    console.error('init error:', error);
    return false;
  }
};

export {
  generatePassword,
  validateRequiredFields,
  isExistingObjectId,
  documentExists,
  // getContract,
  userInitialize
};
