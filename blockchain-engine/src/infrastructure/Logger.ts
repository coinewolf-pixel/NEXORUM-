// Zero-dependency Logger
export class Logger {
  private context: string;
  private level: number = 1; // INFO
  private logs: Array<{timestamp: number; level: string; message: string}> = [];
  
  static readonly LEVELS = {
    DEBUG: 0,
    INFO: 1,
    WARN: 2,
    ERROR: 3,
    FATAL: 4
  };

  constructor(context: string) {
    this.context = context;
  }

  debug(message: string, data?: any) {
    this.log('DEBUG', message, data);
  }

  info(message: string, data?: any) {
    this.log('INFO', message, data);
  }

  warn(message: string, data?: any) {
    this.log('WARN', message, data);
  }

  error(message: string, data?: any) {
    this.log('ERROR', message, data);
  }

  fatal(message: string, data?: any) {
    this.log('FATAL', message, data);
  }

  private log(levelName: string, message: string, data?: any) {
    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] [${this.context}] ${levelName}: ${message}`;
    console.log(logMessage, data || '');
    this.logs.push({timestamp: Date.now(), level: levelName, message});
    if (this.logs.length > 1000) this.logs.shift();
  }
}
