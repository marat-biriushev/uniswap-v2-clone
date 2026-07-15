const { ethers } = require("hardhat");
const RouterJson = require("@uniswap/v2-periphery/build/UniswapV2Router02.json");
const FactoryJson = require("@uniswap/v2-core/build/UniswapV2Factory.json");
const PairJson = require("@uniswap/v2-core/build/UniswapV2Pair.json");

const addresses = require("../ignition/deployments/chain-31337/deployed_addresses.json");

async function main() {
  const [signer] = await ethers.getSigners();

  const token = await ethers.getContractAt(
    "MyToken",
    addresses["UniswapV2#MyToken"]
  );
  const router = new ethers.Contract(
    addresses["UniswapV2#UniswapV2Router02"],
    RouterJson.abi,
    signer
  );
  const factory = new ethers.Contract(
    addresses["UniswapV2#UniswapV2Factory"],
    FactoryJson.abi,
    signer
  );

  // 1000 MYT + 10 ETH -> начальная цена: 1 ETH = 100 MYT
  const tokenAmount = ethers.parseEther("1000");
  const ethAmount = ethers.parseEther("10");

  // Разрешаем роутеру забрать наши токены
  await (await token.approve(router.target, tokenAmount)).wait();
  console.log("Approve выполнен");

  const deadline = Math.floor(Date.now() / 1000) + 600;

  // Создаёт пару WETH/MYT (если её нет) и вносит ликвидность
  await (
    await router.addLiquidityETH(
      token.target,
      tokenAmount,
      0,
      0,
      signer.address,
      deadline,
      { value: ethAmount }
    )
  ).wait();
  console.log("Ликвидность добавлена");

  const pairAddress = await factory.getPair(
    token.target,
    addresses["UniswapV2#WETH9"]
  );
  console.log("Адрес пула:", pairAddress);

  const pair = new ethers.Contract(pairAddress, PairJson.abi, signer);
  const lpBalance = await pair.balanceOf(signer.address);
  const [reserve0, reserve1] = await pair.getReserves();
  console.log("LP-токенов получено:", ethers.formatEther(lpBalance));
  console.log(
    "Резервы пула:",
    ethers.formatEther(reserve0),
    "/",
    ethers.formatEther(reserve1)
  );
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});