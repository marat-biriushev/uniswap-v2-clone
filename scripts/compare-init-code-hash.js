const { ethers, artifacts } = require("hardhat");
const PrebuiltPair = require("@uniswap/v2-core/build/UniswapV2Pair.json");

// Хеш, захардкоженный в UniswapV2Library внутри роутера (функция pairFor)
const HASH_IN_ROUTER = "0x96e8ac4277198ff8b6f785478aa9a39f403cb768dd02cbee326c3e7da348845f";

async function main() {
  const localPair = await artifacts.readArtifact("UniswapV2Pair");
  const localHash = ethers.keccak256(localPair.bytecode);
  const prebuiltHash = ethers.keccak256("0x" + PrebuiltPair.bytecode);

  console.log("Хеш в роутере (мейннет):      ", HASH_IN_ROUTER);
  console.log("Хеш готового артефакта (npm): ", prebuiltHash);
  console.log("Хеш нашей локальной сборки:   ", localHash);
  console.log();
  console.log("npm-артефакт совпадает с роутером:", prebuiltHash === HASH_IN_ROUTER);
  console.log("локальная сборка совпадает:       ", localHash === HASH_IN_ROUTER);
}

main().catch((e) => { console.error(e); process.exitCode = 1; });