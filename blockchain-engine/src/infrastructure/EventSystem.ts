type EventListener = (...args: any[]) => void | Promise<void>;

export class EventSystem {
  private listeners: Map<string, EventListener[]> = new Map();
  private eventHistory: Array<{ event: string; data: any; timestamp: number }> = [];
  private maxHistorySize: number = 1000;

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
    if (index !== -1) {
      listeners.splice(index, 1);
    }
  }

  async emit(event: string, data?: any): Promise<void> {
    this.recordEvent(event, data);
    const listeners = this.listeners.get(event);
    if (!listeners) return;

    await Promise.all(listeners.map(listener => Promise.resolve(listener(data))));
  }

  private recordEvent(event: string, data: any): void {
    this.eventHistory.push({
      event,
      data,
      timestamp: Date.now()
    });

    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift();
    }
  }

  getEventHistory(eventFilter?: string): typeof this.eventHistory {
    if (!eventFilter) return this.eventHistory;
    return this.eventHistory.filter(e => e.event === eventFilter);
  }

  clearHistory(): void {
    this.eventHistory = [];
  }

  getListenerCount(event: string): number {
    return this.listeners.get(event)?.length || 0;
  }
}
