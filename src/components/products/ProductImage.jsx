import { useState } from 'react';
import './ProductImage.css';

function ProductImage({ src, alt, className = '', loading = 'lazy' }) {
  const [failedSource, setFailedSource] = useState('');
  const hasImage = Boolean(src) && failedSource !== src;

  if (!hasImage) {
    return (
      <span className={`product-photo-fallback ${className}`} role="img" aria-label={`Image unavailable for ${alt}`}>
        <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
          <path d="M13 23.5 32 13l19 10.5v23L32 57 13 46.5v-23Z" />
          <path d="m13.5 24 18.5 10 18.5-10M32 34v22M23 18l19 11" />
        </svg>
        <span>Product image unavailable</span>
      </span>
    );
  }

  return <img className={className} src={src} alt={alt} loading={loading} onError={() => setFailedSource(src)} />;
}

export default ProductImage;
