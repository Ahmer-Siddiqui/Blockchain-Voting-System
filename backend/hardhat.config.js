import 'dotenv/config';
import '@nomicfoundation/hardhat-toolbox';

const SEPOLIA_RPC = process.env.SEPOLIA_RPC ?? '';
const PRIVATE_KEY = process.env.PRIVATE_KEY ?? '';
const ACCOUNTS = PRIVATE_KEY ? [PRIVATE_KEY] : [];

const config = {
  solidity: '0.8.20',
  networks: {
    hardhat: {},
    localhost: {
      url: 'http://127.0.0.1:8545'
    },
    sepolia: {
      url: SEPOLIA_RPC,
      accounts: ACCOUNTS
    }
  }
};

export default config;
