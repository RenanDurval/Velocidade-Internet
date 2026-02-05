// packages/core/src/network.ts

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
export const getLocalIP = (): string | null => {
  try {
    // Dynamic require to avoid bundling issues in pure web if not handled
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const os = require('os');
    const nets = os.networkInterfaces();
    
    for (const name of Object.keys(nets)) {
       const interfaces = nets[name];
       if (interfaces) {
         for (const net of interfaces) {
            // Node 18+ uses family number 4 or string 'IPv4'
            if ((net.family === 'IPv4' || net.family === 4) && !net.internal) {
               return net.address;
            }
         }
       }
    }
  } catch (e) {
    console.warn("getLocalIP called in non-Node environment or failed", e);
    return null;
  }
  return null;
};

// network.ts
// This module should only be used in Node.js environments (Electron Main, scripts)
// In browser, imports to 'child_process' will fail at build time if not handled.

import { exec } from 'child_process';
import util from 'util';

const execPromise = util.promisify(exec);

/**
 * Scans the local subnet for devices using system Ping.
 * Note: This is a basic implementation. For production, consider using 'arp' command parsing.
 */
export const scanNetwork = async (): Promise<DeviceInfo[]> => {
  const localIP = getLocalIP();
  if (!localIP) return [];

  const subnet = localIP.split('.').slice(0, 3).join('.');
  const devices: DeviceInfo[] = [];
  const promises = [];

  // Scanning first 20 IPs for demonstration (Scanning 255 takes too long without batching)
  for (let i = 1; i < 20; i++) {
    const ip = `${subnet}.${i}`;
    if (ip === localIP) continue;

    const promise = (async () => {
       try {
         // Ping with count 1 and timeout 1s (Windows: -n 1 -w 1000, Linux/Mac: -c 1 -W 1)
         const isWin = process.platform === 'win32';
         const cmd = isWin ? `ping -n 1 -w 200 ${ip}` : `ping -c 1 -W 1 ${ip}`;
         await execPromise(cmd);
         devices.push({ ip, isRouter: i === 1 });
       } catch (e) {
         // Offline or reachable
       }
    })();
    promises.push(promise);
  }

  await Promise.all(promises);
  return devices;
};

