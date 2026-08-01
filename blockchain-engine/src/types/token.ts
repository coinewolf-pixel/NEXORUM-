export enum TokenStandard {
  ERC20 = 'erc20',
  BEP20 = 'bep20',
  SPL = 'spl',
  JETTON = 'jetton'
}

export interface Token {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  totalSupply: bigint;
  owner?: string;
  chainId: number | string;
  standard: TokenStandard;
  logo?: string;
  verified: boolean;
}

export interface TokenMetadata {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  totalSupply: bigint;
  owner?: string;
  description?: string;
  website?: string;
  twitter?: string;
  discord?: string;
  telegram?: string;
  logo?: string;
  bannerImage?: string;
}

export interface TokenBalance {
  address: string;
  symbol: string;
  decimals: number;
  balance: bigint;
  balanceFormatted: string;
  value?: bigint;
  chainId: number | string;
}

export interface TokenPrice {
  address: string;
  symbol: string;
  price: number;
  change24h?: number;
  change7d?: number;
  marketCap?: bigint;
  volume24h?: bigint;
  lastUpdate: number;
}

export interface TokenCreationParams {
  name: string;
  symbol: string;
  decimals: number;
  initialSupply: bigint;
  owner: string;
  isMintable: boolean;
  isBurnable: boolean;
  isFreezable: boolean;
  description?: string;
  logo?: string;
}
