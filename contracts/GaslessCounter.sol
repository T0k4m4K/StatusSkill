// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract GaslessCounter {
    uint256 public counter;
    address public lastUpdater;

    event CounterUpdated(uint256 newValue, address updater);

    function incrementBy(uint256 step) external {
        require(step > 0, "step must be > 0");
        counter += step;
        lastUpdater = msg.sender;
        emit CounterUpdated(counter, msg.sender);
    }
}
