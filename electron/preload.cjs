const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('prismKitDesktop', {
  platform: process.platform,
  isDesktop: true,
});
