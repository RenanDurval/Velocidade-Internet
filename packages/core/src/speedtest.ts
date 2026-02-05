import axios, { AxiosProgressEvent } from 'axios';

export interface SpeedMeasurement {
  speedMbps: number;
  progress: number;
}

export type ProgressCallback = (data: SpeedMeasurement) => void;

// Using simplified endpoints for demonstration. 
// In production, use dedicated speedtest servers or dynamic endpoints.
const DL_URL = 'https://speed.cloudflare.com/__down?bytes=50000000'; // 50MB
const UL_URL = 'https://speed.cloudflare.com/__up';

// Ping/Jitter Implementation
export interface PingResult {
  avgPing: number;
  jitter: number;
  samples: number[];
}

export const measurePingAndJitter = async (url: string = 'https://1.1.1.1', count: number = 5): Promise<PingResult> => {
  const samples: number[] = [];
  
  for (let i = 0; i < count; i++) {
    const start = performance.now();
    try {
      await axios.head(url, { timeout: 2000 });
      samples.push(performance.now() - start);
    } catch (e) {
      // Packet loss or timeout
    }
    // Small delay between pings
    await new Promise(r => setTimeout(r, 100));
  }

  if (samples.length === 0) return { avgPing: -1, jitter: -1, samples: [] };

  const avgPing = samples.reduce((a, b) => a + b, 0) / samples.length;
  
  // Jitter = Average deviation from the mean
  const jitter = samples.reduce((acc, val) => acc + Math.abs(val - avgPing), 0) / samples.length;

  return { avgPing, jitter, samples };
};

export const calculateGamingScore = (ping: number, jitter: number, down: number): string => {
  if (ping < 0) return "OFFLINE";
  
  // Formula weights: Low ping is king, low jitter is queen.
  const score = 100 - (ping * 0.6) - (jitter * 1.5);
  
  if (score >= 90) return "S-TIER (Esports Ready)";
  if (score >= 80) return "A-TIER (Excellent)";
  if (score >= 60) return "B-TIER (Good)";
  if (score >= 40) return "C-TIER (Playable)";
  return "D-TIER (Laggy)";
};

// Legacy support if needed, or remove
export const measurePing = async (url?: string): Promise<number> => {
    const res = await measurePingAndJitter(url, 1);
    return res.avgPing;
}


export const measureDownloadSpeed = async (
  onProgress?: ProgressCallback
): Promise<number> => {
  const source = axios.CancelToken.source();
  const startTime = performance.now();
  let loadedBytes = 0;

  try {
    await axios.get(DL_URL, {
      responseType: 'arraybuffer',
      cancelToken: source.token,
      onDownloadProgress: (progressEvent: AxiosProgressEvent) => {
        const currentTime = performance.now();
        const durationSeconds = (currentTime - startTime) / 1000;
        loadedBytes = progressEvent.loaded;
        
        const speedBps = loadedBytes / durationSeconds;
        const speedMbps = (speedBps * 8) / (1024 * 1024);

        if (onProgress) {
          onProgress({
            speedMbps,
            progress: progressEvent.progress || 0
          });
        }
      }
    });
  } catch (error) {
     // Expected if we cancel, or network error
  }

  const durationSeconds = (performance.now() - startTime) / 1000;
  const speedBps = loadedBytes / durationSeconds;
  return (speedBps * 8) / (1024 * 1024);
};

export const measureUploadSpeed = async (
   onProgress?: ProgressCallback
): Promise<number> => {
  // Generate garbage data (approx 2MB)
  const data = new Uint8Array(2 * 1024 * 1024).fill(Math.random() * 255);
  const startTime = performance.now();
  
  try {
     await axios.post(UL_URL, data, {
        onUploadProgress: (progressEvent: AxiosProgressEvent) => {
           const currentTime = performance.now();
           const durationSeconds = (currentTime - startTime) / 1000;
           const loaded = progressEvent.loaded;
           
           const speedBps = loaded / durationSeconds;
           const speedMbps = (speedBps * 8) / (1024 * 1024);
           
           if (onProgress) {
             onProgress({
               speedMbps,
               progress: progressEvent.progress || 0
             });
           }
        }
     });
  } catch (e) {
      // Ignore upload errors for simple test
  }
  
  const durationSeconds = (performance.now() - startTime) / 1000;
  const speedBps = data.byteLength / durationSeconds;
  return (speedBps * 8) / (1024 * 1024);
}
