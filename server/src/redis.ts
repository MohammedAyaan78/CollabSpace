import Redis from 'ioredis';
import { EventEmitter } from 'events';

class PubSubManager extends EventEmitter {
  private pubClient: Redis | null = null;
  private subClient: Redis | null = null;
  private isRedisConnected = false;

  constructor() {
    super();
    this.initRedis();
  }

  private initRedis() {
    const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
    try {
      this.pubClient = new Redis(redisUrl, {
        maxRetriesPerRequest: 1,
        retryStrategy: () => null, // don't retry if offline
        lazyConnect: true,
      });

      this.pubClient.on('error', () => {
        // Quietly swallow Redis connection errors when running in local offline mode
      });

      this.subClient = this.pubClient.duplicate();
      this.subClient.on('error', () => {});

      this.pubClient.connect().then(() => {
        this.isRedisConnected = true;
        console.log('⚡ Redis Publisher connected successfully');
      }).catch(() => {
        console.log('ℹ️ Redis not reachable, falling back to In-Memory PubSub (Standard single-instance mode)');
      });

      this.subClient.connect().then(() => {
        console.log('⚡ Redis Subscriber connected successfully');
        this.subClient?.on('message', (channel, message) => {
          this.emit(`channel:${channel}`, message);
        });
      }).catch(() => {});
    } catch {
      console.log('ℹ️ Redis initialization skipped, running in-memory event bus');
    }
  }

  async publish(channel: string, message: string): Promise<void> {
    if (this.isRedisConnected && this.pubClient) {
      try {
        await this.pubClient.publish(channel, message);
        return;
      } catch {
        // fallback
      }
    }
    // Local In-Memory delivery
    this.emit(`channel:${channel}`, message);
  }

  async subscribe(channel: string, listener: (message: string) => void): Promise<void> {
    if (this.isRedisConnected && this.subClient) {
      try {
        await this.subClient.subscribe(channel);
      } catch {
        // fallback
      }
    }
    this.on(`channel:${channel}`, listener);
  }

  async unsubscribe(channel: string, listener: (message: string) => void): Promise<void> {
    this.off(`channel:${channel}`, listener);
  }
}

export const pubsub = new PubSubManager();
export default pubsub;
