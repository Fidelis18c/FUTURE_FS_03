import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import iphoneLineup17 from '../assets/hero/IphoneHeroC.webp';
import samsungUltra from '../assets/hero/SamsungHero2.webp';
import jblHeadphones from '../assets/hero/JBL headphones.webp';
import speakers from '../assets/hero/FourSpeakers.webp';
import macBook from '../assets/hero/MacBookPro.webp';
import oraimoPods from '../assets/hero/OraimoPods.webp';
import pixel from '../assets/hero/PIxel.webp';
import iphoneFamily from '../assets/hero/iphone-family.webp';
import samsungFamily from '../assets/hero/samsung-family.webp';

// Each tile shows its first photo and swaps to the second on hover (mouse)
// or by itself every few seconds on phones, which have no hover.
// `size` places the tile in the mosaic; the first one is the large square.
const tiles = [
  {
    size: 'col-span-2 row-span-2 bg-[#f4f5f7]',
    photos: [
      { src: iphoneLineup17, alt: 'iPhone 17 lineup', path: '/phones/iphone' },
      { src: '/products2/iphone18-burgundy.webp', alt: 'iPhone 18 Pro', path: '/product/iphone-18-pro', fit: 'object-contain p-[9%] mix-blend-multiply' },
    ],
  },
  {
    photos: [
      { src: samsungUltra, alt: 'Samsung Galaxy Ultra', path: '/phones/samsung' },
      { src: pixel, alt: 'Google Pixel', path: '/phones' },
    ],
  },
  {
    photos: [
      { src: jblHeadphones, alt: 'JBL headphones', path: '/audio/jbl' },
      { src: oraimoPods, alt: 'Oraimo earbuds', path: '/audio/oraimo' },
    ],
  },
  {
    photos: [
      { src: speakers, alt: 'Portable speakers', path: '/audio/speakers' },
      { src: macBook, alt: 'MacBook Pro', path: '/' },
    ],
  },
  {
    // white-background shots: inset, and blended into the tile colour
    size: 'bg-[#f4f5f7]',
    photos: [
      { src: iphoneFamily, alt: 'iPhone lineup', path: '/phones/iphone', fit: 'object-contain p-[7%] mix-blend-multiply' },
      { src: samsungFamily, alt: 'Samsung Galaxy lineup', path: '/phones/samsung', fit: 'object-contain p-[7%] mix-blend-multiply' },
    ],
  },
];

// Phones and tablets: swap every SWAP_MS. Also follows window resizing, so a
// narrowed desktop window behaves like a phone.
const SWAP_MS = 2000;
const NO_HOVER = '(hover: none), (max-width: 767px)';

const useAutoSwap = () => {
  const [swapped, setSwapped] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(NO_HOVER);
    let timer;
    const sync = () => {
      clearInterval(timer);
      setSwapped(false);
      if (query.matches) timer = setInterval(() => setSwapped((v) => !v), SWAP_MS);
    };
    sync();
    query.addEventListener('change', sync);
    return () => {
      clearInterval(timer);
      query.removeEventListener('change', sync);
    };
  }, []);

  return swapped;
};

const Tile = ({ tile, swapped }) => {
  const [hovered, setHovered] = useState(false);
  const active = hovered || swapped ? 1 : 0;

  return (
    <Link
      to={tile.photos[active].path}
      aria-label={tile.photos[active].alt}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => e.target.matches(':focus-visible') && setHovered(true)}
      onBlur={() => setHovered(false)}
      className={`relative block overflow-hidden ${tile.size || ''}`}
    >
      {tile.photos.map((photo, i) => (
        <img
          key={photo.src}
          src={photo.src}
          alt=""
          loading="lazy"
          draggable="false"
          className={`absolute inset-0 w-full h-full ${photo.fit || 'object-cover'} transition-all duration-[1200ms] md:duration-500 ease-in-out ${i === active ? 'opacity-100' : 'opacity-0'} ${hovered ? 'scale-105' : ''}`}
        />
      ))}
    </Link>
  );
};

// Product mosaic with no gaps; same side edges as the three cards above it.
const Hero = () => {
  const swapped = useAutoSwap();

  return (
    <section className="px-6 md:px-12 lg:px-24 pb-12 bg-white">
      <div className="max-w-7xl mx-auto grid grid-cols-2 auto-rows-[150px] md:grid-cols-4 md:auto-rows-[260px] rounded-2xl overflow-hidden">
        {tiles.map((tile) => (
          <Tile key={tile.photos[0].src} tile={tile} swapped={swapped} />
        ))}
      </div>
    </section>
  );
};

export default Hero;
