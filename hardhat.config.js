require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const PRIVATE_KEY = process.env.PRIVATE_KEY || "";
const STATUS_SEPOLIA_RPC_URL = process.env.STATUS_SEPOLIA_RPC_URL || "";

module.exports = {
  solidity: "0.8.24",
  networks: {
    statusSepolia: {
      url: STATUS_SEPOLIA_RPC_URL,
      chainId: 1660990954,
      accounts: PRIVATE_KEY ? [PRIVATE_KEY] : []
    }
  }
};
