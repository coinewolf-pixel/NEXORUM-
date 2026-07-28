import { IBlockchainPlugin, TransactionRequest, SimulationResult, NetworkStatus } from './IBlockchainPlugin';
import { ethers } from 'ethers';

export class EthereumPlugin implements IBlockchainPlugin {
  name = 'Ethereum';
  chainId = 1;
  symbol = 'ETH';
  rpcUrls: string[];
  isActive = true;
  private provider: ethers.JsonRpcProvider | null = null;

  constructor(rpcUrls?: string[]) {
    this.rpcUrls = rpcUrls || [
      'https://ethereum.publicnode.com',
      'https://rpc.ankr.com/eth',
      'https://eth.llamarpc.com',
    ];
    this.initProvider();
  }

  private initProvider() {
    try {
      this.provider = new ethers.JsonRpcProvider(this.rpcUrls[0]);
    } catch {
      this.provider = null;
    }
  }

  async getBalance(address: string): Promise<string> {
    if (!this.provider) return '0';
    const balance = await this.provider.getBalance(address);
    return ethers.formatEther(balance);
  }

  async getTransactionCount(address: string): Promise<number> {
    if (!this.provider) return 0;
    return await this.provider.getTransactionCount(address);
  }

  async simulateTransaction(tx: TransactionRequest): Promise<SimulationResult> {
    if (!this.provider) {
      return { success: false, gasUsed: '0', logs: [], error: 'Provider not initialized' };
    }
    try {
      const estimate = await this.provider.estimateGas({
        from: tx.from,
        to: tx.to,
        value: tx.value ? ethers.parseEther(tx.value) : 0n,
        data: tx.data || '0x',
      });
      return {
        success: true,
        gasUsed: estimate.toString(),
        logs: [`Gas estimation successful: ${estimate.toString()} gas units`],
      };
    } catch (err: any) {
      return {
        success: false,
        gasUsed: '0',
        logs: ['Simulation failed'],
        error: err.message || 'Unknown error',
      };
    }
  }

  async getTokenBalance(address: string, tokenAddress: string): Promise<string> {
    if (!this.provider) return '0';
    const abi = ['function balanceOf(address) view returns (uint256)', 'function decimals() view returns (uint8)'];
    const contract = new ethers.Contract(tokenAddress, abi, this.provider);
    const balance = await contract.balanceOf(address);
    const decimals = await contract.decimals();
    return ethers.formatUnits(balance, decimals);
  }

  async estimateGas(tx: TransactionRequest): Promise<string> {
    if (!this.provider) return '0';
    const estimate = await this.provider.estimateGas({
      from: tx.from,
      to: tx.to,
      value: tx.value ? ethers.parseEther(tx.value) : 0n,
      data: tx.data || '0x',
    });
    return estimate.toString();
  }

  async getStatus(): Promise<NetworkStatus> {
    const start = Date.now();
    try {
      const provider = new ethers.JsonRpcProvider(this.rpcUrls[0]);
      const blockNumber = await provider.getBlockNumber();
      return {
        name: this.name,
        chainId: this.chainId,
        rpcUrl: this.rpcUrls[0],
        latency: Date.now() - start,
        blockHeight: blockNumber,
        isHealthy: true,
      };
    } catch {
      return {
        name: this.name,
        chainId: this.chainId,
        rpcUrl: this.rpcUrls[0],
        latency: Date.now() - start,
        blockHeight: 0,
        isHealthy: false,
      };
    }
  }
}
