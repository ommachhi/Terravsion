/* eslint-disable no-restricted-globals */
// Web Worker: receives an image bitmap (heatmap) and applies thresholding/color mapping
self.addEventListener('message', async (e) => {
  const msg = e.data;
  try {
    if (msg.type === 'process-heatmap') {
      const { imageBitmap, threshold = 0 } = msg;
      // Use OffscreenCanvas if available
      const width = imageBitmap.width;
      const height = imageBitmap.height;
      const useOffscreen = typeof OffscreenCanvas !== 'undefined';
      let canvas;
      if (useOffscreen) {
        canvas = new OffscreenCanvas(width, height);
      } else {
        // create a fallback canvas via OffscreenCanvas polyfill is not available
        canvas = new OffscreenCanvas(width, height);
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('2D canvas context unavailable');
      }
      ctx.drawImage(imageBitmap, 0, 0);
      const imgData = ctx.getImageData(0, 0, width, height);
      const data = imgData.data;

      // Compute stats and apply threshold -> generate RGBA overlay where alpha based on intensity
      let changedPixels = 0;
      let sumIntensity = 0;
      for (let i = 0; i < data.length; i += 4) {
        // intensity as average of RGB
        const r = data[i];
        const g = data[i+1];
        const b = data[i+2];
        const intensity = (r + g + b) / 3;
        sumIntensity += intensity;
        if (intensity >= threshold) {
          // colorize: red channel high
          data[i] = Math.min(255, Math.round(intensity * 1.2));
          data[i+1] = Math.max(0, 200 - Math.round(intensity * 0.6));
          data[i+2] = Math.max(0, 120 - Math.round(intensity * 0.4));
          data[i+3] = Math.min(220, Math.round((intensity / 255) * 220));
          changedPixels++;
        } else {
          // make transparent
          data[i+3] = 0;
        }
      }

      ctx.putImageData(imgData, 0, 0);
      // convert to blob
      const blob = await canvas.convertToBlob({ type: 'image/png', quality: 0.9 });
      const avgIntensity = sumIntensity / (width * height);
      self.postMessage({ type: 'processed', blob, stats: { changedPixels, avgIntensity, width, height } });
    }
  } catch (err) {
    self.postMessage({ type: 'error', error: err?.toString() || 'worker-error' });
  }
});

export {};
