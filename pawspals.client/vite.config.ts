import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import plugin from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import child_process from 'child_process';
import { env } from 'process';

const baseFolder =
  env.APPDATA !== undefined && env.APPDATA !== ''
    ? `${env.APPDATA}/ASP.NET/https`
    : `${env.HOME}/.aspnet/https`;

console.log('Base Folder is: ' + baseFolder);

const certificateName = "pawspals.client";
const certFilePath = path.join(baseFolder, `${certificateName}.pem`);
const keyFilePath = path.join(baseFolder, `${certificateName}.key`);

if (!fs.existsSync(baseFolder)) {
  fs.mkdirSync(baseFolder, { recursive: true });
}

// ARCHITECT'S FIX: Use the 'dotnet' CLI, not 'aspire', to generate the dev certs
if (!fs.existsSync(certFilePath) || !fs.existsSync(keyFilePath)) {
  console.log('Generating local HTTPS certs with dotnet dev-certs...');
  const result = child_process.spawnSync('dotnet',[
      'dev-certs',
      'https',
      '--export-path',
      certFilePath,
      '--format',
      'Pem',
      '--no-password',
  ], { stdio: 'inherit' });

  if (result.status !== 0) {
        throw new Error("Could not create certificate. Ensure 'dotnet' is in your PATH.");
  }
}

// ASPIRE RESOLUTION:
// Aspire passes the backend URL via environment variables.
// Change 'pawspalsserver' to whatever you named the backend project in your AppHost.
const target = env.VITE_API_URL
    ?? env.services__pawspalsserver__https__0
    ?? env.services__pawspalsserver__http__0
    ?? 'http://localhost:7241';

console.log('Target is: ' + target);

export default defineConfig({
  plugins: [plugin()],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    build: {
        sourcemap: true,
    },
    server: {
        proxy: {
            // Forward any API calls directly to the .NET backend
            '/api': {
                target: target,
                changeOrigin: true,
                secure: false, // Bypass cert validation for local dev
                configure: (proxy) => {
                    proxy.on('proxyReq', (proxyReq, req) => {
                        // Ensures Bearer token isn't dropped during the proxy hop
                        if (req.headers.authorization) {
                            proxyReq.setHeader('Authorization', req.headers.authorization);
                        }
                    });
                }
            },
            // Forward SignalR WebSocket connections
            '/hubs': {
                target: target,
                ws: true,
                changeOrigin: true,
                secure: false,
            }
        },
        fs: {
            allow: ['..']
        },
        // ARCHITECT'S FIX: Ensure HMR uses the correct port for the debugger
        // hmr: {
        //     protocol: 'wss',
        //     host: 'localhost',
        //     port: 62410, // Match the port the browser is actually seeing
        //     // port: 58480 // Match the port the browser is actually seeing
        // },
        port: process.env.PORT ? parseInt(process.env.PORT) : 5173,
        strictPort: false,
        host: true,
        // Bind the generated PEM certs to the Vite dev server
        https: (fs.existsSync(keyFilePath) && fs.existsSync(certFilePath)) ? {
            key: fs.readFileSync(keyFilePath),
            cert: fs.readFileSync(certFilePath),
        } : undefined
    }
});
