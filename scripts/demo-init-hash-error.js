const { ethers } = require("hardhat");
const RouterJson = require("@uniswap/v2-periphery/build/UniswapV2Router02.json");
const WETH9Json = require("@uniswap/v2-periphery/build/WETH9.json");

async function main() {
  const [signer] = await ethers.getSigners();

  const localFactory = await (await ethers.getContractFactory("LocalFactory")).deploy(signer.address);
  await localFactory.waitForDeployment();

  const weth = await new ethers.ContractFactory(WETH9Json.abi, "0x" + WETH9Json.bytecode, signer).deploy();
  await weth.waitForDeployment();

  const router = await new ethers.ContractFactory(RouterJson.abi, "0x" + RouterJson.bytecode, signer)
    .deploy(localFactory.target, weth.target);
  await router.waitForDeployment();

  const token = await (await ethers.getContractFactory("MyToken")).deploy(ethers.parseEther("1000000"));
  await token.waitForDeployment();

  await (await token.approve(router.target, ethers.parseEther("1000"))).wait();

  const deadline = Math.floor(Date.now() / 1000) + 600;
  console.log("Локальная фабрика + официальный роутер. Пробуем addLiquidityETH...");

  await (await router.addLiquidityETH(
    token.target, ethers.parseEther("1000"), 0, 0, signer.address, deadline,
    { value: ethers.parseEther("10") }
  )).wait();

  console.log("Если вы это видите - ошибки не случилось (не должно произойти)");
}

main().catch((e) => { console.error(e); process.exitCode = 1; });