# Local Blockchain Voting App - Startup Instructions

## Prerequisites

- Node.js (v16 or higher)
- npm
- Hardhat

Install dependencies:

```bash
npm install
```

## Start the App (2 Terminals)
### Terminal 1: Start Local Blockchain (only for local Deployments)
```bash
npx hardhat node
```
> This starts a local blockchain and generates 20 test accounts. Use any account's private key and set it in environment variable named ACCOUNT_PRIVATE_KEY.

#### For Live Testnet
For live deployment use "0x8134a4052f2F19c2087c5A4E363c4b444d9588c1" as **CONTRACT_ADDRESS**.

### Terminal 2: Deploy the Smart Contract and Start Backend Server
```bash
npx hardhat run scripts/deploy.js --network localhost
```
> This deploys your Voting.sol contract to the local blockchain running on localhost, It will generate a contract address which will printed on console, set it in environment variable named CONTRACT_ADDRESS as well.

```bash
npm run dev
```
> This runs your Node.js server that interacts with the smart contract. 
