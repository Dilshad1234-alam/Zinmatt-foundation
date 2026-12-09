import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load local Backend/.env when present (production relies on host environment variables)
const backendEnvPath = path.join(__dirname, 'Backend', '.env');
if (fs.existsSync(backendEnvPath)) {
  const dotenvEntry = path.join(__dirname, 'Backend', 'node_modules', 'dotenv', 'lib', 'main.js');
  if (fs.existsSync(dotenvEntry)) {
    const dotenvMod = await import(pathToFileURL(dotenvEntry).href);
    const dotenv = dotenvMod.default || dotenvMod;
    dotenv.config({ path: backendEnvPath });
  } else if (typeof process.loadEnvFile === 'function') {
    process.loadEnvFile(backendEnvPath);
  }
}

await import('./Backend/server.js');
