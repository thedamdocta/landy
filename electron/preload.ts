import { contextBridge, ipcRenderer } from 'electron'

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electron', {
  // System info
  platform: process.platform,

  // IPC communication
  invoke: (channel: string, ...args: unknown[]) => {
    // Whitelist of allowed channels
    const validChannels = [
      'get-app-version',
      'get-system-info',
      // Recording channels will be added here
      // 'start-recording',
      // 'stop-recording',
      // 'pause-recording',
      // etc.
    ]

    if (validChannels.includes(channel)) {
      return ipcRenderer.invoke(channel, ...args)
    }

    throw new Error(`Invalid IPC channel: ${channel}`)
  },

  on: (channel: string, callback: (...args: unknown[]) => void) => {
    // Whitelist of allowed channels for listening
    const validChannels = [
      'recording-status-changed',
      'upload-progress',
      // More event channels will be added here
    ]

    if (validChannels.includes(channel)) {
      const subscription = (_event: unknown, ...args: unknown[]) => callback(...args)
      ipcRenderer.on(channel, subscription)

      // Return unsubscribe function
      return () => {
        ipcRenderer.removeListener(channel, subscription)
      }
    }

    throw new Error(`Invalid IPC channel: ${channel}`)
  },
})

// TypeScript type definitions for the exposed API
export interface ElectronAPI {
  platform: NodeJS.Platform
  invoke: (channel: string, ...args: unknown[]) => Promise<unknown>
  on: (channel: string, callback: (...args: unknown[]) => void) => () => void
}

declare global {
  interface Window {
    electron: ElectronAPI
  }
}
