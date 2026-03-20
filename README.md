# Status Sepolia AI Skill Project

This project is a working reference implementation for an AI skill that teaches other AIs how to deploy a contract to Status Network Sepolia and how to interact with it using a gasless transaction.

The project has two outputs:

- A live onchain example on Status Sepolia.
- A markdown skill that another AI can follow without extra interpretation.

## What Was Built

- A `GaslessCounter` contract deployed to Status Sepolia.
- A deploy script that writes deployment metadata to disk.
- An agent script that reads contract state, makes a simple decision, and sends a zero-fee transaction.
- A reusable skill document stored in the Codex vault.

## Live Proof

- Contract address: `0xF50B43dfceC5b2c1D5BfCce139871f1730D5AB1c`
- Deployment tx: `0xe6e73c48b76b7a1ce3011baf6b97dcec037c3ae97c3157e2201607dd206033f7`
- Gasless tx: `0xc9eb552659a7da3b9716eecc8b4dfce22f1cc0a09841501872d7577b5cb53964`
- Network: Status Sepolia
- Chain ID: `1660990954`
- RPC used: `https://public.sepolia.rpc.status.network`

The gasless transaction completed with `effectiveGasPrice = 0`. Proof is stored in `proofs/gasless-tx.json`.

## Project Structure

- `contracts/GaslessCounter.sol`: minimal contract with a state-changing function.
- `scripts/deploy.js`: deploys the contract and saves `deployments/status-sepolia.json`.
- `scripts/agent-gasless.js`: chooses a step based on counter parity and sends the gasless call.
- `deployments/status-sepolia.json`: deployment proof artifact.
- `proofs/gasless-tx.json`: gasless execution proof artifact.

## How The AI Component Works

The AI behavior is intentionally simple and auditable. The agent reads the current counter value and applies a deterministic rule:

- If the counter is even, increment by `1`.
- If the counter is odd, increment by `2`.

That decision is executed onchain through a zero-fee transaction. The point of the project is not complex reasoning. The point is to show a real AI-directed onchain action and package that workflow into a reusable skill for other AIs.

## Run It

```bash
cp .env.example .env
# set PRIVATE_KEY and STATUS_SEPOLIA_RPC_URL
npm install
npm run build
npm run deploy:status
npm run agent:status
```

## Skill Output

The reusable markdown skill is stored in the vault at `/home/cacao/Desktop/codex-vault/notes/status-sepolia-deployer-skill.md`.

It tells another AI:

- what environment variables it needs
- how to deploy to Status Sepolia
- how to read the saved deployment artifact
- how to send a gasless interaction
- what proof to preserve for hackathon submission

## Submission Intent

This project is framed as a skill-producing project: it turns one successful deployment and one successful gasless interaction into a repeatable markdown playbook that other AIs can use to reproduce the same workflow on Status Sepolia.
