import { Transaction, TransactionStatus, TransactionRequest, TransactionReceipt, GasEstimate } from '@types/transaction';
import { Logger } from '@infrastructure/Logger';
import { EventSystem } from '@infrastructure/EventSystem';
import { QueueSystem } from '@infrastructure/QueueSystem';
import { BlockchainError, ErrorCode, TransactionFailedError } from '@types/errors';
import { IBlockchainPlugin } from '@types/plugin';

export class TransactionManager {
  private logger: Logger;
  private eventSystem: EventSystem;
  private queue: QueueSystem;
  private transactions: Map<string, Transaction> = new Map();
  private confirmationTrackers: Map<string, number> = new Map();

  constructor(eventSystem: EventSystem) {
    this.logger = new Logger('TransactionManager');
    this.eventSystem = eventSystem;
    this.queue = new QueueSystem();
  }

  async sendTransaction(
    plugin: IBlockchainPlugin,
    request: TransactionRequest
  ): Promise<string> {
    try {
      this.logger.info(`Sending transaction from ${request.from} to ${request.to}`);

      const tx: Transaction = {
        hash: '',
        from: request.from,
        to: request.to,
        value: request.value || 0n,
        data: request.data,
        gasLimit: request.gasLimit || 21000n,
        gasPrice: request.gasPrice,
        maxFeePerGas: request.maxFeePerGas,
        maxPriorityFeePerGas: request.maxPriorityFeePerGas,
        nonce: request.nonce || 0,
        chainId: request.chainId || plugin.blockchain.chainId,
        status: TransactionStatus.PENDING
      };

      const hash = await plugin.sendTransaction(tx);
      tx.hash = hash;

      this.transactions.set(hash, tx);
      this.eventSystem.emit('transaction:created', { hash, from: request.from });
      this.logger.info(`Transaction created: ${hash}`);

      await this.trackConfirmations(plugin, hash);
      return hash;
    } catch (error) {
      this.logger.error('Failed to send transaction', error);
      throw new BlockchainError(
        'Failed to send transaction',
        ErrorCode.TRANSACTION_FAILED,
        error
      );
    }
  }

  private async trackConfirmations(plugin: IBlockchainPlugin, hash: string): Promise<void> {
    this.queue.enqueue(async () => {
      let confirmations = 0;
      const maxAttempts = 100;
      let attempts = 0;

      while (confirmations < 12 && attempts < maxAttempts) {
        try {
          const status = await plugin.getTransactionStatus(hash);
          
          if (status && status.blockNumber) {
            confirmations = status.confirmations || 1;
            this.eventSystem.emit('transaction:confirmed', { 
              hash, 
              confirmations,
              blockNumber: status.blockNumber
            });
          }

          if (confirmations >= 12) {
            const tx = this.transactions.get(hash);
            if (tx) {
              tx.status = TransactionStatus.CONFIRMED;
              this.logger.info(`Transaction confirmed: ${hash}`);
            }
            break;
          }

          await new Promise(r => setTimeout(r, 12000));
          attempts++;
        } catch (error) {
          this.logger.error(`Failed to track confirmations for ${hash}`, error);
          attempts++;
        }
      }
    });
  }

  async getTransactionStatus(hash: string): Promise<TransactionStatus | undefined> {
    return this.transactions.get(hash)?.status;
  }

  getTransaction(hash: string): Transaction | undefined {
    return this.transactions.get(hash);
  }

  getAllTransactions(): Transaction[] {
    return Array.from(this.transactions.values());
  }
}
