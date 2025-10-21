export interface InvertColorOptions {
  /**
   * Invert the provided pixel buffer in place when `true`.
   * Defaults to `false`, returning a cloned buffer or ImageData.
   */
  mutate?: boolean;
}

/**
 * Invert a flat RGBA pixel buffer.
 *
 * @param pixels - A Uint8ClampedArray with RGBA pixel data.
 * @param options - Optional behaviour flags.
 * @returns The inverted pixel buffer (mutated or cloned).
 */
export function invertPixels(
  pixels: Uint8ClampedArray,
  { mutate = false }: InvertColorOptions = {}
): Uint8ClampedArray {
  const output = mutate ? pixels : new Uint8ClampedArray(pixels);

  for (let i = 0; i < output.length; i += 4) {
    output[i] = 255 - output[i]; // R
    output[i + 1] = 255 - output[i + 1]; // G
    output[i + 2] = 255 - output[i + 2]; // B
    // Alpha stays unchanged
  }

  return output;
}

/**
 * Invert the color information of a browser ImageData object.
 *
 * @param imageData - ImageData to invert. Must be provided by the consumer.
 * @param options - Optional behaviour flags.
 * @returns ImageData carrying inverted pixel values.
 */
export function invertImageData(
  imageData: ImageData,
  { mutate = false }: InvertColorOptions = {}
): ImageData {
  const pixels = invertPixels(imageData.data, { mutate });
  return mutate ? imageData : new ImageData(pixels, imageData.width, imageData.height);
}
