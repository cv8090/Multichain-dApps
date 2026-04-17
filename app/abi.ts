import { parseAbi } from "viem";

export const contractAbi = parseAbi([
  "function symbol() view returns (string)",
  "function name() view returns (string)",
  "function ownerOf(uint256 tokenId) view returns (address)",
]);
