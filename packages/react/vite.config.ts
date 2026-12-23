import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: 'index',
      cssFileName: 'ep-react',
    },
    rollupOptions: {
      external: (id) =>
        id === '@aartisr/ep-core' ||
        id === 'react' ||
        id === 'react/jsx-runtime' ||
        id === 'react-dom' ||
        id === 'lucide-react' ||
        id === 'three' ||
        id.startsWith('three/'),
    },
  },
})
