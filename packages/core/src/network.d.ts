export interface DeviceInfo {
    ip: string;
    mac?: string;
    name?: string;
    isRouter?: boolean;
}
/**
 * Gets the local IPv4 address of the machine.
 * NOTE: This function depends on Node.js 'os' module.
 * It will return null in a browser environment.
 */
export declare const getLocalIP: () => string | null;
/**
 * Scans the local subnet for devices using system Ping.
 * Note: This is a basic implementation. For production, consider using 'arp' command parsing.
 */
export declare const scanNetwork: () => Promise<DeviceInfo[]>;
