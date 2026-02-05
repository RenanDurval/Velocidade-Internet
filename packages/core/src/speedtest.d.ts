export interface SpeedMeasurement {
    speedMbps: number;
    progress: number;
}
export type ProgressCallback = (data: SpeedMeasurement) => void;
export interface PingResult {
    avgPing: number;
    jitter: number;
    samples: number[];
}
export declare const measurePingAndJitter: (url?: string, count?: number) => Promise<PingResult>;
export declare const calculateGamingScore: (ping: number, jitter: number, down: number) => string;
export declare const measurePing: (url?: string) => Promise<number>;
export declare const measureDownloadSpeed: (onProgress?: ProgressCallback) => Promise<number>;
export declare const measureUploadSpeed: (onProgress?: ProgressCallback) => Promise<number>;
