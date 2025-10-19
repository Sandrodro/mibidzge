import { defineManifest } from '@crxjs/vite-plugin'
import pkg from './package.json'

export default defineManifest({
  manifest_version: 3,
  name: pkg.name,
  version: pkg.version,
  icons: {
    48: 'public/logo.png',
  },
  action: {
    default_icon: {
      48: 'public/logo.png',
    },
    default_popup: 'src/popup/index.html',
  },
  permissions: [
    'sidePanel',
    'contentSettings',
    'storage',
    'activeTab',
    'scripting',
  ],
  host_permissions: [
    'https://*/*',
  ],
  content_scripts: [{
    js: ['src/content/main.tsx'],
    matches: [
      'https://mail.google.com/*',
      'https://docs.google.com/*',
      'https://chat.google.com/*',
      'https://chat.openai.com/*',
      'https://chatgpt.com/*',
      'https://radiotavisupleba.ge/*',
      'https://*/*', // Allow all HTTPS sites for flexibility
    ],
    run_at: 'document_idle',
  }],
  background: {
    service_worker: 'src/background/service-worker.ts',
    type: 'module',
  },
  side_panel: {
    default_path: 'src/sidepanel/index.html',
  },
})
