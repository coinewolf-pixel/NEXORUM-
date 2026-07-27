enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
  FATAL = 4
}

export class Logger {
  private context: string;
  private level: LogLevel = LogLevel.INFO;
  private logs: Array<{ timestamp: number; level: string; message: string; data?: any }> = [];
  private maxLogs: number = 1000;

  constructor(context: string) {
    this.context = context;
  }

  setLevel(level: 'debug' | 'info' | 'warn' | 'error' | 'fatal'): void {
    const levels: Record<string, LogLevel> = {
      debug: LogLevel.DEBUG,
      info: LogLevel.INFO,
      warn: LogLevel.WARN,
      error: LogLevel.ERROR,
      fatal: LogLevel.FATAL
    };
    this.level = levels[level] || LogLevel.INFO;
  }

  debug(message: string, data?: any): void {
    this.log(LogLevel.DEBUG, 'DEBUG', message, data);
  }

  info(message: string, data?: any): void {
    this.log(LogLevel.INFO, 'INFO', message, data);
  }

  warn(message: string, data?: any): void {
    this.log(LogLevel.WARN, 'WARN', message, data);
  }

  error(message: string, data?: any): void {
    this.log(LogLevel.ERROR, 'ERROR', message, data);
  }

  fatal(message: string, data?: any): void {
    this.log(LogLevel.FATAL, 'FATAL', message, data);
  }

  private log(level: LogLevel, levelName: string, message: string, data?: any): void {
    if (level < this.level) return;

    const timestamp = Date.now();
    const logEntry = { timestamp, level: levelName, message, data };
    this.logs.push(logEntry);

    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    const timestamp_str = new Date(timestamp).toISOString();
    console.log(`[${timestamp_str}] [${this.context}] ${levelName}: ${message}`, data || '');
  }

  getLogs(limit: number = 100): typeof this.logs {
    return this.logs.slice(-limit);
  }

  clearLogs(): void {
    this.logs = [];
  }
}
