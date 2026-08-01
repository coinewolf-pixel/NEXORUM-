interface QueueTask {
  id: string;
  fn: () => Promise<any>;
  priority: number;
  timestamp: number;
}

export class QueueSystem {
  private queue: QueueTask[] = [];
  private processing: boolean = false;
  private workers: number = 3;
  private activeWorkers: number = 0;
  private completedTasks: number = 0;
  private failedTasks: number = 0;

  enqueue(fn: () => Promise<any>, priority: number = 0): string {
    const id = `task-${Date.now()}-${Math.random()}`;
    this.queue.push({
      id,
      fn,
      priority,
      timestamp: Date.now()
    });

    this.queue.sort((a, b) => b.priority - a.priority || a.timestamp - b.timestamp);
    this.process();
    return id;
  }

  private async process(): Promise<void> {
    if (this.processing) return;
    this.processing = true;

    try {
      while (this.queue.length > 0 && this.activeWorkers < this.workers) {
        const task = this.queue.shift();
        if (!task) break;

        this.activeWorkers++;
        this.executeTask(task);
      }
    } finally {
      this.processing = false;
    }
  }

  private async executeTask(task: QueueTask): Promise<void> {
    try {
      await task.fn();
      this.completedTasks++;
    } catch (error) {
      this.failedTasks++;
    } finally {
      this.activeWorkers--;
      if (this.queue.length > 0) {
        await this.process();
      }
    }
  }

  getStatus(): { pending: number; active: number; completed: number; failed: number } {
    return {
      pending: this.queue.length,
      active: this.activeWorkers,
      completed: this.completedTasks,
      failed: this.failedTasks
    };
  }

  async drain(): Promise<void> {
    while (this.queue.length > 0 || this.activeWorkers > 0) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
}
