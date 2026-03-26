import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import plugin from '@vitejs/plugin-react';
import  fs from 'fs';
import path from 'path';
import child_process from 'child_process';
import { env } from 'process';

const baseFolder =
  env.APPDATA !== undefined && env.APPDATA !== ''
    ? `${env.APPDATA}/ASP.NET/https`
    : `${env.HOME}/.aspnet/https`;

console.log('Base Folder is: ' + baseFolder);
console.log('Env VITE_API_URL: ' + env.VITE_API_URL);

const certificateName = "pawspals.client";
const certFilePath = path.join(baseFolder, `${certificateName}.pem`);
const keyFilePath = path.join(baseFolder, `${certificateName}.key`);

if (!fs.existsSync(baseFolder)) {
  fs.mkdirSync(baseFolder, { recursive: true });
}

//  TODO: Fix certificate creation/issue
// if (!fs.existsSync(certFilePath) || !fs.existsSync(keyFilePath)) {
//   if (0 !== child_process.spawnSync('aspire', [
//       'dev-certs',
//       'https',
//       '--export-path',
//       certFilePath,
//       '--format',
//       'Pem',
//       '--no-password',
//   ], { stdio: 'inherit', }).status) {
//         throw new Error("Could not create certificate.");
//   }
// }

const target = env.VITE_API_URL ?? env.services__apiservice__http__0 ?? 'http://localhost:7241';
console.log('Target is: ' + target);

// https://vite.dev/config/
export default defineConfig({
  plugins: [plugin()],
    resolve: {
        alias: {
            // This ensures '@' consistently maps to 'src' for both Vite and the Debugger
            '@': fileURLToPath(new URL('./src', import.meta.url))
        }
    },
    build: {
        sourcemap: true,
    },
    server: {
        proxy: {
            '/api': {
                target: target,
                changeOrigin: true, // VITAL: Makes the backend think the request came from its own port
                secure: false,      // Essential for self-signed certs
                // ARCHITECT'S ADDITION: Ensure the Authorization header is explicitly allowed
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                configure: (proxy, _options) => {
                    // eslint-disable-next-line @typescript-eslint/no-unused-vars
                    proxy.on('proxyReq', (proxyReq, req, _res) => {
                        // This ensures the Bearer token isn't dropped during the hop
                        if (req.headers.authorization) {
                            proxyReq.setHeader('Authorization', req.headers.authorization);
                        }
                    });
                },
                //withCredentials: true, // TODO: this is throwing an error
                // rewrite: (path) => path.replace(/^\/api/, ''),

            },
            '/hubs': {
                target: target,
                ws: true,
                changeOrigin: true,
                secure: false,
            }
        },
        fs: {
        // Allows Vite to serve files from the workspace root (needed for some source maps)
        allow: ['..']
        },
        // ARCHITECT'S FIX: Ensure HMR uses the correct port for the debugger
        hmr: {
            protocol: 'wss',
            host: 'localhost',
            port: 58480 // Match the port the browser is actually seeing
        },
        port: process.env.PORT ? parseInt(process.env.PORT) : 5173,
        // port: process.env.PORT ? parseInt(process.env.PORT) : 7241,
        strictPort: false,
        host: true,
        // // Ensure https is only used if you have the certs active
        https: (fs.existsSync(keyFilePath) && fs.existsSync(certFilePath)) ? {
            key: fs.readFileSync(keyFilePath),
            cert: fs.readFileSync(certFilePath),
        } : undefined
    }
})
