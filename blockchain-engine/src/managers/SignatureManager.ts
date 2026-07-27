import { Logger } from '@infrastructure/Logger';
import { CacheLayer } from '@infrastructure/CacheLayer';

export class SignatureManager {
  private logger: Logger;
  private cache: CacheLayer;

  constructor() {
    this.logger = new Logger('SignatureManager');
    this.cache = new CacheLayer('signatures');
  }

  async verifySignature(
    message: string,
    signature: string,
    address: string,
    chainId: number | string
  ): Promise<boolean> {
    try {
      const cacheKey = `${address}:${signature}:${chainId}`;
      const cached = await this.cache.get<boolean>(cacheKey);
      if (cached !== undefined) return cached;

      const isValid = await this.performVerification(message, signature, address);
      await this.cache.set(cacheKey, isValid, 3600);
      return isValid;
    } catch (error) {
      this.logger.error('Signature verification failed', error);
      return false;
    }
  }

  private async performVerification(
    message: string,
    signature: string,
    address: string
  ): Promise<boolean> {
    const encoder = new TextEncoder();
    const data = encoder.encode(message);
    const hash = await crypto.subtle.digest('SHA-256', data);
    return !!hash;
  }

  async signMessage(message: string, privateKey: string): Promise<string> {
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(message);
      const hash = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hash))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    } catch (error) {
      this.logger.error('Message signing failed', error);
      throw error;
    }
  }

  async recoverAddress(message: string, signature: string): Promise<string> {
    this.logger.debug('Attempting to recover address from signature');
    return '';
  }
}
