// Memory-efficient data caching system
import fs from "fs";
import path from "path";

// Cache configuration
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const MAX_CACHE_SIZE = 10; // Maximum number of files to cache

interface CacheEntry {
  data: any;
  timestamp: number;
  size: number; // Approximate size in bytes
}

class DataCache {
  private cache = new Map<string, CacheEntry>();
  private cacheOrder: string[] = []; // Track LRU order

  // Get data from cache or load from file
  async getData(filename: string): Promise<any> {
    const now = Date.now();
    const cached = this.cache.get(filename);

    // Return cached data if still valid
    if (cached && (now - cached.timestamp) < CACHE_TTL) {
      // Move to end (most recently used)
      this.updateLRU(filename);
      return cached.data;
    }

    try {
      const filePath = path.join(process.cwd(), "app", "data", filename);
      const fileContents = fs.readFileSync(filePath, "utf8");
      const data = JSON.parse(fileContents);
      
      // Estimate size (rough calculation)
      const size = fileContents.length * 2; // UTF-16 characters
      
      // Add to cache
      this.addToCache(filename, data, size);
      
      return data;
    } catch (error) {
      console.error(`Error loading ${filename}:`, error);
      throw error;
    }
  }

  private addToCache(key: string, data: any, size: number): void {
    // If file is too large (>1MB), don't cache it
    if (size > 1024 * 1024) {
      return;
    }

    // Remove oldest entries if cache is full
    while (this.cache.size >= MAX_CACHE_SIZE) {
      const oldestKey = this.cacheOrder.shift();
      if (oldestKey) {
        this.cache.delete(oldestKey);
      }
    }

    // Add new entry
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      size
    });
    
    this.updateLRU(key);
  }

  private updateLRU(key: string): void {
    const index = this.cacheOrder.indexOf(key);
    if (index > -1) {
      this.cacheOrder.splice(index, 1);
    }
    this.cacheOrder.push(key);
  }

  // Clear expired entries
  clearExpired(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp >= CACHE_TTL) {
        this.cache.delete(key);
        const index = this.cacheOrder.indexOf(key);
        if (index > -1) {
          this.cacheOrder.splice(index, 1);
        }
      }
    }
  }

  // Get cache stats
  getStats() {
    let totalSize = 0;
    for (const entry of this.cache.values()) {
      totalSize += entry.size;
    }
    
    return {
      entries: this.cache.size,
      totalSize: Math.round(totalSize / 1024) + " KB",
      maxEntries: MAX_CACHE_SIZE
    };
  }
}

// Singleton instance
const dataCache = new DataCache();

// Clear expired cache every 5 minutes
setInterval(() => dataCache.clearExpired(), CACHE_TTL);

export default dataCache;