// SPDX-License-Identifier: MIT
pragma solidity =0.5.16;

import "@uniswap/v2-core/contracts/UniswapV2Factory.sol";

// Обёртка нужна только чтобы Hardhat скомпилировал чужой контракт из node_modules.
// Вместе с фабрикой скомпилируется и UniswapV2Pair - его байткод фабрика
// "зашивает" в себя и использует при createPair.
contract LocalFactory is UniswapV2Factory {
    constructor(address _feeToSetter) public UniswapV2Factory(_feeToSetter) {}
}