const fs = require("fs");
const path = require("path");

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address);

  const contract = await ethers.deployContract("GaslessCounter");
  await contract.waitForDeployment();

  const deploymentTx = contract.deploymentTransaction();
  const txHash = deploymentTx ? deploymentTx.hash : "";
  const address = await contract.getAddress();

  console.log("Contract deployed:", address);
  console.log("Deployment tx:", txHash);

  const outDir = path.join(__dirname, "..", "deployments");
  fs.mkdirSync(outDir, { recursive: true });

  const payload = {
    chainId: 1660990954,
    network: "statusSepolia",
    contract: "GaslessCounter",
    contractAddress: address,
    deploymentTxHash: txHash,
    deployedAt: new Date().toISOString()
  };

  fs.writeFileSync(path.join(outDir, "status-sepolia.json"), JSON.stringify(payload, null, 2));

  console.log("Saved deployment file: deployments/status-sepolia.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
