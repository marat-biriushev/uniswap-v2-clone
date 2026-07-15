const { ethers } = require("hardhat");
const RouterJson = require("@uniswap/v2-periphery/build/UniswapV2Router02.json");

const addresses = require("../ignition/deployments/chain-31337/deployed_addresses.json");

async function printBalances(label, signer, token) {
  const eth = await ethers.provider.getBalance(signer.address);
  const myt = await token.balanceOf(signer.address);
  console.log(
    `${label}: ${ethers.formatEther(eth)} ETH | ${ethers.formatEther(myt)} MYT`
  );
}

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
  const weth = addresses["UniswapV2#WETH9"];

  const deadline = () => Math.floor(Date.now() / 1000) + 600;

  await printBalances("До сделок     ", signer, token);

  // Сделка 1: покупаем MYT за 1 ETH
  await (
    await router.swapExactETHForTokens(
      0,
      [weth, token.target],
      signer.address,
      deadline(),
      { value: ethers.parseEther("1") }
    )
  ).wait();
  await printBalances("После покупки ", signer, token);

  // Сделка 2: продаём 50 MYT за ETH (сначала approve)
  const sellAmount = ethers.parseEther("50");
  await (await token.approve(router.target, sellAmount)).wait();
  await (
    await router.swapExactTokensForETH(
      sellAmount,
      0,
      [token.target, weth],
      signer.address,
      deadline()
    )
  ).wait();
  await printBalances("После продажи ", signer, token);

  // Сделка 3: ещё покупка на 2 ETH - курс будет хуже, чем в сделке 1
  await (
    await router.swapExactETHForTokens(
      0,
      [weth, token.target],
      signer.address,
      deadline(),
      { value: ethers.parseEther("2") }
    )
  ).wait();
  await printBalances("После покупки2", signer, token);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});