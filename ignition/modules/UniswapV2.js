const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

const FactoryJson = require("@uniswap/v2-core/build/UniswapV2Factory.json");
const RouterJson = require("@uniswap/v2-periphery/build/UniswapV2Router02.json");
const WETH9Json = require("@uniswap/v2-periphery/build/WETH9.json");

// Артефакты Uniswap сделаны waffle'ом: bytecode там без префикса 0x,
// поэтому оборачиваем их в формат, который понимает Ignition
function toArtifact(name, json) {
  const bytecode = json.bytecode.startsWith("0x")
    ? json.bytecode
    : "0x" + json.bytecode;
  return {
    contractName: name,
    sourceName: `${name}.sol`,
    abi: json.abi,
    bytecode,
    deployedBytecode: "0x",
    linkReferences: {},
    deployedLinkReferences: {},
  };
}

module.exports = buildModule("UniswapV2", (m) => {
  const deployer = m.getAccount(0);

  const factory = m.contract(
    "UniswapV2Factory",
    toArtifact("UniswapV2Factory", FactoryJson),
    [deployer]
  );

  const weth = m.contract("WETH9", toArtifact("WETH9", WETH9Json), []);

  const router = m.contract(
    "UniswapV2Router02",
    toArtifact("UniswapV2Router02", RouterJson),
    [factory, weth]
  );

  const token = m.contract("MyToken", [1_000_000n * 10n ** 18n]);

  return { factory, weth, router, token };
});