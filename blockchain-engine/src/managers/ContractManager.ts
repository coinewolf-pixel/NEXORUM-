import { Contract, ContractDeployment, ContractVerification, ABI } from '@types/contract';
import { Logger } from '@infrastructure/Logger';
import { CacheLayer } from '@infrastructure/CacheLayer';

export class ContractManager {
  private logger: Logger;
  private cache: CacheLayer;
  private contracts: Map<string, Contract> = new Map();
  private deployments: Map<string, ContractDeployment> = new Map();
  private verifications: Map<string, ContractVerification> = new Map();

  constructor() {
    this.logger = new Logger('ContractManager');
    this.cache = new CacheLayer('contracts');
  }

  async registerContract(chainId: number | string, address: string, contract: Contract): Promise<void> {
    const key = `${chainId}:${address}`;
    this.contracts.set(key, contract);
    await this.cache.set(`contract:${key}`, contract, 3600);
    this.logger.info(`Contract registered: ${address}`);
  }

  async getContract(chainId: number | string, address: string): Promise<Contract | null> {
    const key = `${chainId}:${address}`;
    const cached = await this.cache.get<Contract>(`contract:${key}`);
    if (cached) return cached;

    return this.contracts.get(key) || null;
  }

  async recordDeployment(deployment: ContractDeployment): Promise<void> {
    const key = deployment.address;
    this.deployments.set(key, deployment);
    this.logger.info(`Deployment recorded: ${deployment.address}`);
  }

  async getDeployment(address: string): Promise<ContractDeployment | null> {
    return this.deployments.get(address) || null;
  }

  async verifyContract(address: string, verification: ContractVerification): Promise<void> {
    this.verifications.set(address, verification);
    this.logger.info(`Contract verified: ${address}`);
  }

  async isVerified(address: string): Promise<boolean> {
    return this.verifications.has(address);
  }

  async getABI(chainId: number | string, address: string): Promise<ABI[] | null> {
    const contract = await this.getContract(chainId, address);
    return contract?.abi || null;
  }
}
