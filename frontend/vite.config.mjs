import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const shimPath = path.resolve(__dirname, 'web-shims.js');

export default defineConfig({
  plugins: [react()],
  define: {
    __DEV__: JSON.stringify(process.env.NODE_ENV !== 'production'),
    global: 'globalThis',
  },
  resolve: {
    alias: [
      { find: /^react-native$/, replacement: shimPath },
      { find: 'react-native/Libraries/Utilities/codegenNativeComponent', replacement: shimPath },
      { find: 'react-native/Libraries/Utilities/codegenNativeCommands', replacement: shimPath },
      { find: 'react-native/Libraries/ReactNative/AppContainer', replacement: shimPath },
    ],
    extensions: ['.web.tsx', '.web.ts', '.web.jsx', '.web.js', '.tsx', '.ts', '.jsx', '.js'],
  },
  server: {
    port: 5173,
  },
});
