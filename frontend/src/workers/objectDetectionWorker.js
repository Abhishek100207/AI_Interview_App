import * as cocoSsd from '@tensorflow-models/coco-ssd';
import '@tensorflow/tfjs'; // Or specifically import the CPU/WebGL backend if needed

let model = null;
let isDetecting = false;

self.onmessage = async (e) => {
  const { type, image } = e.data;

  if (type === 'init') {
    try {
      // Load the model
      model = await cocoSsd.load();
      self.postMessage({ type: 'ready' });
    } catch (err) {
      console.error("Worker failed to load COCO-SSD model", err);
      self.postMessage({ type: 'error', error: err.message });
    }
  } else if (type === 'detect') {
    if (!model || isDetecting || !image) {
      // If image was provided but we can't process it, close it to free memory
      if (image && typeof image.close === 'function') {
        image.close();
      }
      return;
    }

    isDetecting = true;
    try {
      // Run inference
      const predictions = await model.detect(image);
      
      // Free the ImageBitmap memory immediately after detection
      if (typeof image.close === 'function') {
        image.close();
      }

      let phones = 0;
      let people = 0;
      
      predictions.forEach(p => {
        if (p.class === 'cell phone') phones++;
        if (p.class === 'person') people++;
      });

      self.postMessage({ type: 'predictions', phones, people });
    } catch (err) {
      console.error("Worker detection error:", err);
      if (typeof image.close === 'function') {
        image.close();
      }
    } finally {
      isDetecting = false;
    }
  }
};
