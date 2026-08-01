export enum WalletType {
  METAMASK = 'metamask',
  WALLETCONNECT = 'walletconnect',
  PHANTOM = 'phantom',
  TRUST_WALLET = 'trust_wallet',
  COINBASE = 'coinbase',
  OKX = 'okx',
  RABBY = 'rabby',
  TON_WALLET = 'ton_wallet',
  TONKEEPER = 'tonkeeper',
  TELEGRAM = 'telegram'
}

export interface WalletConfig {
  type: WalletType;
  chainId: number | string;
  name: string;
  icon?: string;
  enabled: boolean;
}

export interface WalletAccount {
  address: string;
  chainId: number | string;
  balance?: bigint;
  balanceFormatted?: string;
  isConnected: boolean;
  isVerified: boolean;
}

export interface WalletPortfolio {
  address: string;
  totalValue: bigint;
  totalValueFormatted: string;
  tokens: PortfolioToken[];
  nfts: PortfolioNFT[];
  allocation: AllocationData[];
}

export interface PortfolioToken {
  address: string;
  symbol: string;
  decimals: number;
  balance: bigint;
  value: bigint;
  percentage: number;
}

export interface PortfolioNFT {
  contractAddress: string;
  tokenId: string;
  name: string;
  imageUrl?: string;
  value?: bigint;
}

export interface AllocationData {
  token: string;
  percentage: number;
  value: bigint;
}
