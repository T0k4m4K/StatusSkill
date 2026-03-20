const fs = require("fs");
const path = require("path");

function loadContractAddress() {
  if (process.env.CONTRACT_ADDRESS) return process.env.CONTRACT_ADDRESS;

  const deploymentFile = path.join(__dirname, "..", "deployments", "status-sepolia.json");
  if (!fs.existsSync(deploymentFile)) {
    throw new Error("No deployment file found. Set CONTRACT_ADDRESS or run deploy script first.");
  }

  const parsed = JSON.parse(fs.readFileSync(deploymentFile, "utf8"));
  if (!parsed.contractAddress) {
    throw new Error("Deployment file exists but contractAddress is missing.");
  }

  return parsed.contractAddress;
}

async function sendGaslessAttempt(contract, step) {
  const attempts = [
    {
      label: "legacy gasPrice=0",
      overrides: { gasPrice: 0n }
    },
    {
      label: "eip1559 max fees=0",
      overrides: { maxFeePerGas: 0n, maxPriorityFeePerGas: 0n }
    }
  ];

  let lastError;
  for (const attempt of attempts) {
    try {
      console.log(`Trying ${attempt.label} ...`);
      const tx = await contract.incrementBy(step, attempt.overrides);
      console.log("Tx sent:", tx.hash);
      const receipt = await tx.wait();
      return { tx, receipt, mode: attempt.label };
    } catch (err) {
      lastError = err;
      console.log(`${attempt.label} failed: ${err.message}`);
    }
  }

  throw lastError;
}

async function main() {
  const [agent] = await ethers.getSigners();
  const address = loadContractAddress();

  console.log("Agent wallet:", agent.address);
  console.log("Contract:", address);

  const contract = await ethers.getContractAt("GaslessCounter", address);
  const current = await contract.counter();

  // Minimal "agent decision": choose a different step based on parity.
  const step = current % 2n === 0n ? 1n : 2n;
  console.log("Current counter:", current.toString());
  console.log("Agent decided step:", step.toString());

  const result = await sendGaslessAttempt(contract, step);

  const updated = await contract.counter();
  const receipt = result.receipt;

  console.log("Success mode:", result.mode);
  console.log("Updated counter:", updated.toString());
  console.log("Tx hash:", result.tx.hash);

  // These fields are what you should capture as proof in README/submission.
  console.log("receipt.gasUsed:", receipt.gasUsed.toString());
  const effectiveGasPrice = receipt.effectiveGasPrice ?? receipt.gasPrice ?? 0n;
  console.log("receipt.effectiveGasPrice:", effectiveGasPrice.toString());

  const proof = {
    network: "statusSepolia",
    chainId: 1660990954,
    txHash: result.tx.hash,
    mode: result.mode,
    gasUsed: receipt.gasUsed.toString(),
    effectiveGasPrice: effectiveGasPrice.toString(),
    executedAt: new Date().toISOString()
  };

  const outDir = path.join(__dirname, "..", "proofs");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "gasless-tx.json"), JSON.stringify(proof, null, 2));
  console.log("Saved proof file: proofs/gasless-tx.json");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
