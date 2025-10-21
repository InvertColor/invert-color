import assert from 'node:assert/strict';
import test from 'node:test';

// Polyfill ImageData in Node if necessary
if (typeof globalThis.ImageData === 'undefined') {
  globalThis.ImageData = class ImageDataPolyfill {
    constructor(data, width, height) {
      if (!(data instanceof Uint8ClampedArray)) {
        throw new TypeError('Expected Uint8ClampedArray for pixel data');
      }
      if (data.length !== width * height * 4) {
        throw new RangeError('Pixel data length does not match dimensions');
      }
      this.data = data;
      this.width = width;
      this.height = height;
    }
  };
}

const { invertPixels, invertImageData } = await import('../dist/esm/index.js');

test('invertPixels returns a new buffer by default', () => {
  const source = Uint8ClampedArray.from([0, 64, 128, 255, 255, 128, 64, 128]);
  const inverted = invertPixels(source);

  assert.notStrictEqual(inverted, source, 'should not mutate original');
  assert.deepEqual(
    Array.from(inverted),
    [255, 191, 127, 255, 0, 127, 191, 128],
    'inversion should flip RGB channels'
  );
  assert.deepEqual(Array.from(source), [0, 64, 128, 255, 255, 128, 64, 128], 'source remains unchanged');
});

test('invertPixels can mutate in place', () => {
  const source = Uint8ClampedArray.from([10, 20, 30, 40]);
  const inverted = invertPixels(source, { mutate: true });

  assert.strictEqual(inverted, source, 'mutate option should return original reference');
  assert.deepEqual(Array.from(source), [245, 235, 225, 40], 'source should be inverted');
});

test('invertImageData creates new ImageData by default', () => {
  const pixels = Uint8ClampedArray.from([10, 50, 200, 255]);
  const imageData = new ImageData(pixels, 1, 1);

  const inverted = invertImageData(imageData);

  assert.notStrictEqual(inverted, imageData, 'expected new ImageData instance');
  assert.deepEqual(Array.from(inverted.data), [245, 205, 55, 255]);
  assert.deepEqual(Array.from(imageData.data), [10, 50, 200, 255], 'original should remain untouched');
});

test('invertImageData can mutate existing ImageData', () => {
  const pixels = Uint8ClampedArray.from([120, 140, 160, 180]);
  const imageData = new ImageData(pixels, 1, 1);

  const inverted = invertImageData(imageData, { mutate: true });

  assert.strictEqual(inverted, imageData, 'mutate option should return original instance');
  assert.deepEqual(Array.from(inverted.data), [135, 115, 95, 180]);
});
