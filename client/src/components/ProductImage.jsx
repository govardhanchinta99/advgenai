import React, { useState, useEffect } from 'react';
import { Package } from 'lucide-react';

const ProductImage = ({ src, alt, className = '' }) => {
    const [hasError, setHasError] = useState(false);

    useEffect(() => {
        setHasError(false);
    }, [src]);

    if (!src || hasError) {
        return (
            <div
                className={`flex flex-col items-center justify-center bg-slate-100 text-slate-400 select-none ${className}`}
                role="img"
                aria-label={alt || 'Product image placeholder'}
            >
                <Package className="h-10 w-10 mb-1.5 opacity-60" />
                <span className="text-xs font-medium text-slate-400">No Image</span>
            </div>
        );
    }

    return (
        <img
            src={src}
            alt={alt}
            onError={() => setHasError(true)}
            className={className}
            loading="lazy"
        />
    );
};

export default ProductImage;
