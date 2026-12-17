export type ImagePlaceholderTone = 'blush' | 'sand';
export type ImagePlaceholderShape = 'rect' | 'arch';

export interface ImagePlaceholderProps {
  label?: string;
  tone?: ImagePlaceholderTone;
  shape?: ImagePlaceholderShape;
  src?: string;
  alt?: string;
  className?: string;
}

const TONE_CLASSES: Record<ImagePlaceholderTone, string> = {
  blush: 'bg-blush',
  sand: 'bg-line/45',
};

const SHAPE_CLASSES: Record<ImagePlaceholderShape, string> = {
  rect: 'rounded-none',
  arch: 'rounded-t-full',
};

export function ImagePlaceholder({
  label = 'صورة المنتج',
  tone = 'sand',
  shape = 'rect',
  src,
  alt,
  className = '',
}: ImagePlaceholderProps) {
  const shapeClass = SHAPE_CLASSES[shape];

  if (src) {
    return (
      <img
        src={src}
        alt={alt ?? label}
        className={`w-full h-full object-cover ${shapeClass} ${className}`.trim()}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={alt ?? label}
      className={`w-full flex items-center justify-center p-6 ${TONE_CLASSES[tone]} ${shapeClass} ${className}`.trim()}
    >
      <span className="text-xs sm:text-sm text-muted text-center select-none">
        {label}
      </span>
    </div>
  );
}
