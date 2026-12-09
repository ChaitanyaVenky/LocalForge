const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('localForgeDesktop', {
  platform: process.platform,
  isDesktop: true,
});
