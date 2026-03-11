// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Voting {

    // candidateId (Mongo _id) => vote count
    mapping(string => uint256) public candidateVotes;

    // voter CNIC => has voted
    mapping(string => bool) public hasVoted;

    event VoteCast(
        string indexed candidateId,
        string indexed cnicNumber,
        uint256 timestamp
    );

    function vote(
        string[] memory candidateIds,
        string memory cnicNumber
    ) public {
        require(!hasVoted[cnicNumber], "Voter has already voted");

        hasVoted[cnicNumber] = true;
        for (uint256 i = 0; i < candidateIds.length; i++) {
            candidateVotes[candidateIds[i]] += 1;
            emit VoteCast(candidateIds[i], cnicNumber, block.timestamp);
        }
    }

    function getVotes(string memory candidateId)
        public
        view
        returns (uint256)
    {
        return candidateVotes[candidateId];
    }

    function hasVoterVoted(string memory cnicNumber)
        public
        view
        returns (bool)
    {
        return hasVoted[cnicNumber];
    }
}
