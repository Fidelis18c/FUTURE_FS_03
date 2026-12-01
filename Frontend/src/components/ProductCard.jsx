import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { getProductImage } from '../utils/catalog';

// Map color names to CSS colors for swatches
const COLOR_MAP = {
  'black': '#1a1a1a',
  'titanium black': '#1a1a1a',
  'obsidian': '#2C2C2C',
  'white': '#e8e8e8',
  'porcelain': '#F2EDE8',
  'silver': '#C0C0C0',
  'natural titanium': '#C2B280',
  'desert titanium': '#C4A882',
  'gold': '#D4AF37',
  'orange': '#FF6B00',
  'dark blue': '#1B3A6B',
  'blue': '#3B82F6',
  'lightblue': '#93C5FD',
  'light blue': '#93C5FD',
  'sage': '#8FAF8F',
  'burgundy': '#5C1F2E',
  'glacier': '#A9BED3',
  'white silver': '#DDDDE0',
  'hazel': '#A08060',
  'purple': '#9B59B6',
  'titanium violet': '#7B68EE',
  'violet': '#7B68EE',
  'pink': '#F472B6',
  'yellow': '#FBBF24',
  'titanium gray': '#8C8C8C',
  'gray': '#8C8C8C',
  'red': '#EF4444',
  'green': '#22C55E',
};

const getColorHex = (colorName) => {
  return COLOR_MAP[colorName.toLowerCase()] || '#cccccc';
};

const getPrice = (product, selectedColor, selectedStorage) => {
  if (product.variantData && selectedColor) {
    const key = Object.keys(product.variantData).find(
      k => k.toLowerCase() === selectedColor.toLowerCase()
    );
    if (key) {
      const prices = product.variantData[key].prices;
      if (selectedStorage && prices[selectedStorage]) {
        return prices[selectedStorage];
      }
      if (selectedStorage) {
        const storageKey = Object.keys(prices).find(
          sk => sk.toLowerCase() === selectedStorage.toLowerCase()
        );
        if (storageKey && prices[storageKey]) {
          return prices[storageKey];
        }
      }
      const firstKey = Object.keys(prices)[0];
      if (firstKey) return prices[firstKey];
    }
  }
  return product.price;
};

const toGB = (size) => parseFloat(size) * (/tb/i.test(size) ? 1024 : 1);

// Some names are stored in capitals, which are wide enough to wrap onto a
// second line and push that card out of step with the rest of its row.
const displayName = (name = '') =>
  name === name.toUpperCase()
    ? name.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase())
    : name;

// `eager` marks above-the-fold cards: their image skips lazy-loading and is
// fetched at high priority so the first row paints as soon as possible.
// `plain` drops the grey backgrounds and the color swatches;
// `hideStorage` drops the GB buttons.
const ProductCard = ({ product, eager = false, plain = false, hideStorage = false }) => {
  const navigate = useNavigate();
  const hasColors = product.colors && product.colors.length > 0;
  const hasStorage = product.storage && product.storage.length > 0;

  const [selectedColor, setSelectedColor] = useState(hasColors ? product.colors[0] : null);
  const [selectedStorage, setSelectedStorage] = useState(() => {
    if (!hasStorage) return null;
    // With the GB buttons hidden, always show the entry (smallest) price.
    return hideStorage ? [...product.storage].sort((a, b) => toGB(a) - toGB(b))[0] : product.storage[0];
  });

  const displayPrice = getPrice(product, selectedColor, selectedStorage);
  const displayImage = getProductImage(product, selectedColor);
  // Trimmed studio shots are shown whole; older photos fill the frame.
  const isCutout = displayImage.startsWith('/products2/');

  const getTargetUrl = () => {
    const parts = [];
    if (selectedColor) parts.push(`color=${encodeURIComponent(selectedColor)}`);
    if (selectedStorage) parts.push(`storage=${encodeURIComponent(selectedStorage)}`);
    const query = parts.length > 0 ? `?${parts.join('&')}` : '';
    return `/product/${product.slug}${query}`;
  };

  const handleCardClick = () => {
    navigate(getTargetUrl());
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      onClick={handleCardClick}
      className="group h-full overflow-hidden transition-all duration-300 rounded-2xl flex flex-col cursor-pointer"
      style={{ backgroundColor: plain ? '#fff' : '#f5f5f7' }}
    >
      {/* Image Area — #F2F2F2, the same background baked into the
          admin-uploaded product photos, so transparent catalog images match */}
      <div className={`relative w-full overflow-hidden flex-shrink-0 ${hideStorage ? 'h-52 md:h-64' : 'h-64 md:h-80'}`} style={{ backgroundColor: plain ? '#fff' : '#F2F2F2' }}>
        <img
          src={displayImage}
          alt={product.name}
          loading={eager ? 'eager' : 'lazy'}
          fetchPriority={eager ? 'high' : 'auto'}
          decoding="async"
          className={`w-full h-full group-hover:scale-105 transition-transform duration-500 ${isCutout ? 'object-contain p-2 mix-blend-multiply' : 'object-cover'}`}
          onError={(e) => { e.target.src = '/HSMOBILESTORElogo.webp'; }}
        />
      </div>

      {/* Info Area */}
      <div className="flex-1 px-3 md:px-5 pb-4 pt-3 flex flex-col gap-3">
        {/* Name */}
        <h3 className="title-sm text-brand-dark group-hover:text-gray-600 transition-colors">
          {displayName(product.name)}
        </h3>

        {/* Color Swatches */}
        {hasColors && !plain && (
          <div className="flex items-center gap-1.5 flex-wrap" onClick={(e) => e.stopPropagation()}>
            {product.colors.map((color) => (
              <button
                key={color}
                title={color}
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedColor(color);
                }}
                className="transition-transform hover:scale-110"
                style={{
                  width: '18px',
                  height: '18px',
                  borderRadius: '50%',
                  backgroundColor: getColorHex(color),
                  border: selectedColor === color
                    ? '2px solid #000'
                    : '2px solid transparent',
                  outline: selectedColor === color ? '1.5px solid #000' : '1.5px solid #ccc',
                  outlineOffset: '1.5px',
                  flexShrink: 0,
                }}
              />
            ))}
          </div>
        )}

        {/* Storage Pills */}
        {hasStorage && !hideStorage && (
          <div className="flex items-center gap-1.5 flex-wrap" onClick={(e) => e.stopPropagation()}>
            {product.storage.map((size) => (
              <button
                key={size}
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedStorage(size);
                }}
                className="text-[10px] font-medium px-2 py-0.5 rounded-full border transition-all"
                style={{
                  backgroundColor: selectedStorage === size ? '#000' : 'transparent',
                  color: selectedStorage === size ? '#fff' : '#555',
                  borderColor: selectedStorage === size ? '#000' : '#ccc',
                }}
              >
                {size}
              </button>
            ))}
          </div>
        )}

        {/* Price + Buy */}
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between mt-auto pt-1" onClick={(e) => e.stopPropagation()}>
          <span className="title-sm text-brand-dark whitespace-nowrap">
            Tshs {Number(displayPrice || 0).toLocaleString()}
          </span>
          <button
            className="button-text text-white px-4 py-2 rounded-full transition-opacity hover:opacity-80 whitespace-nowrap"
            style={{ backgroundColor: '#000000' }}
            onClick={() => {
              navigate(getTargetUrl());
            }}
          >
            Buy
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
