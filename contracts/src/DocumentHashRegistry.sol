// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title DocumentHashRegistry
 * @notice Anchors SHA-256 content hashes of encrypted IPFS documents on Base L2.
 *         No document content or PII is stored on-chain.
 */
contract DocumentHashRegistry {
    struct Anchor {
        uint256 timestamp;
        address submitter;
        bool exists;
    }

    mapping(bytes32 => Anchor) public anchors;
    mapping(bytes32 => bytes32[]) public batchHistory;

    event DocumentAnchored(bytes32 indexed contentHash, address indexed submitter, uint256 timestamp);
    event BatchAnchored(bytes32 indexed batchId, uint256 count, uint256 timestamp);

    function anchor(bytes32 contentHash) external {
        require(contentHash != bytes32(0), "Invalid hash");
        require(!anchors[contentHash].exists, "Already anchored");

        anchors[contentHash] = Anchor({
            timestamp: block.timestamp,
            submitter: msg.sender,
            exists: true
        });

        emit DocumentAnchored(contentHash, msg.sender, block.timestamp);
    }

    function anchorBatch(bytes32[] calldata contentHashes) external {
        require(contentHashes.length > 0, "Empty batch");
        require(contentHashes.length <= 100, "Batch too large");

        bytes32 batchId = keccak256(abi.encodePacked(contentHashes, block.timestamp));

        for (uint256 i = 0; i < contentHashes.length; i++) {
            bytes32 h = contentHashes[i];
            if (h != bytes32(0) && !anchors[h].exists) {
                anchors[h] = Anchor({
                    timestamp: block.timestamp,
                    submitter: msg.sender,
                    exists: true
                });
                batchHistory[batchId].push(h);
                emit DocumentAnchored(h, msg.sender, block.timestamp);
            }
        }

        emit BatchAnchored(batchId, contentHashes.length, block.timestamp);
    }

    function getAnchor(bytes32 contentHash) external view returns (uint256 timestamp, address submitter, bool exists) {
        Anchor memory a = anchors[contentHash];
        return (a.timestamp, a.submitter, a.exists);
    }
}
