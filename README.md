# Howser Electron UI

Electron wrapper for Howser that integrates with Hydra (hyg) for memory visualization.

## Overview

This Electron application provides a native desktop interface for Howser, loading the Hydra visualization framework (hyg) and connecting it to the Haywire memory introspection backend.

## Architecture

```
┌──────────────┐     ┌─────────────┐     ┌──────────────┐
│   Haywire    │────▶│  Electron   │────▶│     hyg      │
│   Backend    │ IPC │   Bridge    │ HTTP│   (Hydra)    │
└──────────────┘     └─────────────┘     └──────────────┘
```

## Features

- Native desktop application using Electron
- Loads hyg (Hydra) visualization framework
- Secure IPC communication with Haywire backend
- Context isolation for security
- DevTools integration for debugging

## Prerequisites

- Node.js 18+ and npm
- hyg dev server running on `https://localhost:8000`
- Haywire backend (optional, for memory introspection)

## Installation

```bash
npm install
```

## Development

Run hyg dev server (in hydra/hyg directory):
```bash
npm run dev
```

Run Electron app in development mode:
```bash
npm run dev
```

## Building

To build the Electron app for distribution:
```bash
npm run build
```

## Scripts

- `npm start` - Run Electron in production mode
- `npm run dev` - Run Electron in development mode with DevTools
- `npm run build` - Build distributables with electron-builder
- `npm run dist` - Build without publishing

## API

The preload script exposes the following APIs to the renderer:

### haywireAPI
- `connect(options)` - Connect to Haywire backend
- `readMemory(address, size)` - Read memory from address
- `getProcessList()` - Get list of processes
- `attachToProcess(pid)` - Attach to specific process
- `scanBeacons()` - Scan for beacon pages
- `readBeacon(id)` - Read specific beacon

### electronAPI
- Platform and version information

## Security

- Context isolation enabled
- Node integration disabled
- Preload script for controlled API exposure
- Certificate validation bypassed only for localhost in dev mode

## Known Issues

- Fullscreen transitions may affect mouse events (fixed with focus restoration)
- Window dragging requires standard title bar

## License

MIT