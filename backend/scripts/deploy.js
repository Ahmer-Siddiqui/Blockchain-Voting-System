import 'dotenv/config';
import hre from 'hardhat';
import fs from 'fs';

async function main() {
  console.log(`🚀 Deploying Voting contract to: ${hre.network.name.toUpperCase()}...`);

  const [deployer] = await hre.ethers.getSigners();
  console.log(`Deployer Address: ${deployer.address}`);

  const Voting = await hre.ethers.getContractFactory('Voting');
  const voting = await Voting.deploy();

  await voting.waitForDeployment(); // ensures contract is mined
  const contractAddress = await voting.getAddress();

  console.log(`Deployment Successful!`);
  console.log(`Contract Address: ${contractAddress}`);
  console.log(`Network: ${hre.network.name}`);

  const data = {
    network: hre.network.name,
    contractAddress,
    updatedAt: new Date().toISOString()
  };

  if (process.env.NETWORK === 'local') {
    fs.writeFileSync('./deployed-address.json', JSON.stringify(data, null, 2));
    console.log('Contract address saved to deployed-address.json');
  } else {
    console.log('Deployed address:', data);
  }

  return contractAddress;
}

main().catch((error) => {
  console.error('❌ Deployment failed:', error);
  process.exit(1);
});
