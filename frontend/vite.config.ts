import { defineConfig, loadEnv, type ConfigEnv, type UserConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';

export default defineConfig(({ mode }: ConfigEnv): UserConfig => {
  const env = loadEnv(mode, process.cwd(), '');
  const isHttps = (env.VITE_HTTPS === 'true') as boolean;

  return {
    define: {
      'process.env': env
    },
    server: {
      host: env.APP_HOST,
      https: isHttps ? {} : undefined
    },
    plugins: [
      react(),
      svgr({
        svgrOptions: {
          icon: true,
          exportType: 'named',
          namedExport: 'ReactComponent'
        }
      })
    ],
    resolve: {
      alias: {
        '@comps': '/src/components',
        '@pages': '/src/pages',
        '@hooks': '/src/hooks',
        '@context': '/src/context',
        '@utils': '/src/utils',
        '@icons': '/src/icons'
      }
    }
  };
});
