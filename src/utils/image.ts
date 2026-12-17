export function getImagePlaceholderProps(
  image: string | undefined,
  fallbackLabel: string
): { src?: string; label: string; alt: string } {
  if (image && (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('/'))) {
    return { src: image, label: fallbackLabel, alt: fallbackLabel };
  }
  const label = image?.trim() || fallbackLabel;
  return { label, alt: label };
}
