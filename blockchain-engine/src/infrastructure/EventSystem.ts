// Zero-dependency Event System
type EventListener = (data?: any) => void | Promise<void>;

export class EventSystem {
  private listeners = new Map<string, EventListener[]>();
  private history: Array<{event: string; data: any; timestamp: number}> = [];

  on(event: string, listener: EventListener): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(listener);
  }

  off(event: string, listener: EventListener): void {
    const listeners = this.listeners.get(event);
    if (!listeners) return;
    const index = listeners.indexOf(listener);
    if (index !== -1) listeners.splice(index, 1);
  }

  async emit(event: string, data?: any): Promise<void> {
    this.history.push({event, data, timestamp: Date.now()});
    if (this.history.length > 1000) this.history.shift();
    
    const listeners = this.listeners.get(event);
    if (!listeners) return;
    
    for (const listener of listeners) {
      await Promise.resolve(listener(data));
    }
  }

  getEventHistory(filter?: string) {
    if (!filter) return this.history;
    return this.history.filter(e => e.event === filter);
  }
}
