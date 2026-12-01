import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import Hero from '../components/Hero';
import PromoBanner from '../components/PromoBanner';
import ProductCard from '../components/ProductCard';
import LazyVideo from '../components/LazyVideo';
import featurePoster from '../assets/posters/feature.webp';
import aboutUsPoster from '../assets/posters/about1.webp';
import contactUsPoster from '../assets/posters/about2.webp';
import shippingPoster from '../assets/posters/about6.webp';
import supportCenterPoster from '../assets/posters/about5.webp';
import api from '../api';
import productsData from '../data/products'; // fallback + instant first paint
import { sortIphonesFirst } from '../utils/sortProducts';
import { withLocalProducts } from '../utils/catalog';
import { onlyCurrentPhones } from '../utils/phoneLineup';
import { motion, useScroll, useMotionValueEvent } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';

import heroImage from '../assets/Hero1/hero-iphone.webp';
import heroWoman from '../assets/Hero1/hero-woman.webp';
import featureVideo from '../assets/Hero2/The handcrafted wireless to daily mastery..mp4';
import aboutUsVideo from '../assets/AboutImage/About1.mp4';
import contactUsVideo from '../assets/AboutImage/About2.mp4';
import supportCenterVideo from '../assets/AboutImage/About5.mp4';
import shippingVideo from '../assets/AboutImage/About6.mp4';

const INITIAL_PRODUCTS = 8;
const STEP_SIZE = 8;
const HERO_SLIDES = 2;
const HERO_SLIDE_MS = 5000; // how long each hero slide stays on screen

const exploreCards = [
  { title: 'About Us', video: aboutUsVideo, poster: aboutUsPoster },
  { title: 'Contact Us', video: contactUsVideo, poster: contactUsPoster },
  { title: 'Shipping', video: shippingVideo, poster: shippingPoster },
  { title: 'Support Center', video: supportCenterVideo, poster: supportCenterPoster },
];

// One edge-to-edge row of photos under the feature video.
const stripPhotos = [
  { src: '/strip/iphone-pair.webp', alt: 'iPhone and foldable iPhone Duo', width: 676, height: 600 },
  { src: '/strip/duo.webp', alt: 'Hands holding an iPhone Duo', width: 779, height: 513 },
  { src: '/strip/iphone-watch.webp', alt: 'iPhone camera screen beside an Apple Watch', width: 521, height: 600 },
  { src: '/strip/iphone18.webp', alt: 'Burgundy iPhone close-up', width: 372, height: 395 },
  { src: '/strip/samsung.webp', alt: 'Samsung Galaxy phones in four colors', width: 1023, height: 600 },
  { src: '/strip/pixel.webp', alt: 'Google Pixel phone', width: 499, height: 600 },
  { src: '/strip/airpods.webp', alt: 'AirPods', width: 638, height: 426 },
  { src: '/strip/macbook.webp', alt: 'Hand holding a MacBook', width: 664, height: 600 },
  { src: '/strip/ipads.webp', alt: 'iPads in several colors', width: 513, height: 600 },
];

// Shown instantly while the live API loads, so the grid never sits empty.
const staticPhones = sortIphonesFirst(onlyCurrentPhones(productsData.filter((p) => p.category === 'phones')));

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
};
const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 },
};
const cardFromLeft  = { hidden: { opacity: 0, x: -60 }, visible: { opacity: 1, x: 0 } };
const cardFromRight = { hidden: { opacity: 0, x: 60 },  visible: { opacity: 1, x: 0 } };
const cardAngleLeft  = { hidden: { opacity: 0, y: 60 }, visible: { opacity: 1, y: 0 } };
const cardAngleRight = { hidden: { opacity: 0, y: 60 }, visible: { opacity: 1, y: 0 } };
const cardBounce = {
  whileHover: { y: -12, scale: 1.03 },
  transition: { type: 'spring', stiffness: 350, damping: 12 },
};

const Home = () => {
  const [allProducts, setAllProducts] = useState([]);
  const [visibleCount, setVisibleCount] = useState(INITIAL_PRODUCTS);
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 768);
  const [exploreHidden, setExploreHidden] = useState(false);
  const lastScrollY = useRef(0);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const diff = latest - lastScrollY.current;
    if (Math.abs(diff) > 4) {
      setExploreHidden(diff < 0);
      lastScrollY.current = latest;
    }
  });

  // Live data comes from the API (so admin-portal edits show up here); the
  // card images themselves are resolved by ProductCard, which prefers the
  // hand-picked static images over whatever image_url the API row carries.
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get('/products', { params: { limit: 100, category: 'phones' } });
        if (data && data.length > 0) setAllProducts(data);
      } catch {
        // keep showing the static catalog
      }
    };
    fetchProducts();
  }, []);

  const trendingProducts = allProducts.length > 0 ? sortIphonesFirst(onlyCurrentPhones(withLocalProducts(allProducts, 'phones'))) : staticPhones;

  const [heroSlide, setHeroSlide] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setHeroSlide((s) => (s + 1) % HERO_SLIDES), HERO_SLIDE_MS);
    return () => clearTimeout(timer);
  }, [heroSlide]);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const visibleProducts = trendingProducts.slice(0, visibleCount);

  return (
    <div className="bg-white">

      {/* ══════════════════════════════════════════
          TOP HERO  —  two slides.
          1: words left, product photo right
          2: words left, woman photo right
      ══════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-[#ececec]">
        <div
          className="flex transition-transform duration-700 ease-in-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${heroSlide * 100}%)` }}
        >

          <div
            inert={heroSlide !== 0}
            className="w-full shrink-0 grid grid-cols-1 md:grid-cols-[1fr_auto] md:grid-rows-1 md:h-[88vh] md:min-h-[500px] overflow-hidden"
          >

              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="flex flex-col items-center justify-center text-center px-6 py-14 md:py-0"
              >
                <motion.h1 variants={itemVariants} className="display-md lg:display-lg xl:display-xl text-black mb-5">
                  Style it.<br />Snap it.<br />Own it.
                </motion.h1>
                <motion.p variants={itemVariants} className="body-md text-black max-w-md mb-8">
                  A phone that looks as good as you do. Genuine iPhone and Samsung
                  flagships, backed by our 1-year store warranty.
                </motion.p>
                <motion.div variants={itemVariants} className="flex flex-wrap items-center justify-center gap-6">
                  <Link
                    to="/phones/iphone"
                    className="button-text text-white bg-black px-8 py-3 rounded-full hover:bg-gray-800 transition-colors"
                  >
                    Shop iPhone
                  </Link>
                  <Link to="/phones/samsung" className="button-text text-black hover:underline underline-offset-4">
                    Shop Samsung &rarr;
                  </Link>
                </motion.div>
              </motion.div>

              {/* Product photo */}
              <img
                src={heroImage}
                alt="Woman posing with oversized iPhones in deep burgundy"
                width="736"
                height="1308"
                fetchPriority="high"
                draggable="false"
                className="w-full h-auto md:w-auto md:h-full md:min-h-0 md:max-w-[50vw] md:object-cover md:mr-36"
              />
          </div>

          <div
            inert={heroSlide !== 1}
            className="w-full shrink-0 grid grid-cols-1 grid-rows-[auto_1fr] md:grid-cols-[1.4fr_1fr] md:grid-rows-1 md:h-[88vh] md:min-h-[500px] overflow-hidden"
          >
            <div className="flex flex-col items-center justify-center text-center px-6 py-14 md:py-0">
              <h2 className="display-md lg:display-lg xl:display-xl text-black mb-5">
                Slip it in.<br />Stand out.
              </h2>
              <p className="body-md text-black max-w-md mb-8">
                Colour you can carry and design you will want to show off. Your
                next iPhone is waiting at HS Store.
              </p>
              <Link
                to="/phones/iphone"
                className="button-text text-white bg-black px-8 py-3 rounded-full hover:bg-gray-800 transition-colors"
              >
                Shop Now
              </Link>
            </div>

            <div className="relative min-h-0">
              <img
                src={heroWoman}
                alt="Woman holding an iPhone in a clear case"
                draggable="false"
                className="absolute inset-0 w-full h-full object-cover object-[center_30%]"
              />
            </div>
          </div>

        </div>
      </section>
      {/* ── END TOP HERO ── */}



      {/* ══════════════════════════════════════════
          FEATURE VIDEO SECTION
      ══════════════════════════════════════════ */}
      <section className="py-20 px-6 md:px-8 lg:px-12 bg-white">
        <div className="max-w-[90rem] mx-auto grid grid-cols-1 lg:grid-cols-4 gap-12 items-center">
          {/* Video (3/4 on large screens) */}
          <div className="lg:col-span-3 rounded-2xl overflow-hidden shadow-2xl">
            <LazyVideo
              src={featureVideo}
              poster={featurePoster}
              className="w-full min-h-[280px] h-auto object-cover"
            />
          </div>

          {/* Text Content (1/4 on large screens) */}
          <div className="lg:col-span-1 flex flex-col justify-center px-6 lg:px-0">
            <h2 className="display-sm lg:display-md text-brand-dark mb-4">
              The Feeling of Finding Exactly What You Need.
            </h2>
            <p className="body-sm text-black mb-6">
              A sharper camera, a battery that keeps up, sound that fills the room. Tell us what matters to you, and we’ll help you find the one that fits your day.
            </p>
            <ul className="body-sm text-black space-y-3 mb-8">
              <li><strong className="text-brand-dark">Phones:</strong> iPhone 17 and Galaxy S25 series.</li>
              <li><strong className="text-brand-dark">Audio:</strong> JBL sound for home and on the go.</li>
              <li><strong className="text-brand-dark">Tablets:</strong> iPad and Samsung Galaxy Tab.</li>
            </ul>
            <Link
              to="/phones"
              className="inline-flex items-center justify-center gap-2 caption-uppercase text-white bg-black px-6 py-4 hover:bg-gray-800 transition-colors rounded-full text-center"
            >
              Find Your Device &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          PHOTO STRIP  —  one row of uncropped photos
          that scrolls sideways on every screen size.
      ══════════════════════════════════════════ */}
      <section className="flex items-start gap-2 overflow-x-auto my-12 md:my-20">
        {stripPhotos.map((photo) => (
          <img
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading="lazy"
            className="block h-32 md:h-48 w-auto max-w-none shrink-0"
          />
        ))}
      </section>

      {/* ══════════════════════════════════════════
          TRENDING PRODUCTS
      ══════════════════════════════════════════ */}
      <section className="py-20 px-6 md:px-12 lg:px-24 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="display-sm md:display-md text-brand-dark mb-8 md:mb-10">
            Shop Our Phones
          </h2>
          <motion.div
            key={visibleCount}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-8"
          >
            {visibleProducts.map((product, i) => (
              <motion.div
                key={product.id}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.2 }}
                variants={
                  isMobile
                    ? (i % 2 === 0 ? cardAngleLeft : cardAngleRight)
                    : (i % 2 === 0 ? cardFromLeft  : cardFromRight)
                }
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: (i % 4) * 0.07 }}
                className={i >= 4 ? 'hidden sm:block' : ''}
              >
                <ProductCard product={product} eager={i < 4} plain hideStorage />
              </motion.div>
            ))}
          </motion.div>

          {/* More / Less toggle */}
          {trendingProducts.length > INITIAL_PRODUCTS && (
            <div className="flex justify-center mt-14 gap-12">
              {visibleCount < trendingProducts.length && (
                <button
                  onClick={() => setVisibleCount((c) => Math.min(c + STEP_SIZE, trendingProducts.length))}
                  className="group w-24 py-3 flex flex-col items-center gap-1 rounded-2xl bg-black/90 bg-linear-to-b from-white/30 via-white/5 to-transparent backdrop-blur-xl border border-white/30 shadow-xl shadow-black/30 ring-1 ring-black/80 hover:bg-black transition-colors"
                >
                  <span className="h-8 flex flex-col items-center justify-center">
                    <motion.span
                      animate={{ y: [0, 5, 0] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <ChevronDown size={14} className="text-white -mb-2.5" />
                    </motion.span>
                    <motion.span
                      animate={{ y: [0, 5, 0] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
                    >
                      <ChevronDown size={14} className="text-white" />
                    </motion.span>
                  </span>
                  <span className="caption-uppercase text-white">More</span>
                </button>
              )}
              {visibleCount > INITIAL_PRODUCTS && (
                <button
                  onClick={() => setVisibleCount(INITIAL_PRODUCTS)}
                  className="group w-24 py-3 flex flex-col items-center gap-1 rounded-2xl bg-black/90 bg-linear-to-b from-white/30 via-white/5 to-transparent backdrop-blur-xl border border-white/30 shadow-xl shadow-black/30 ring-1 ring-black/80 hover:bg-black transition-colors"
                >
                  <span className="h-8 flex flex-col items-center justify-center">
                    <motion.span
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <ChevronUp size={14} className="text-white" />
                    </motion.span>
                    <motion.span
                      animate={{ y: [0, -5, 0] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
                    >
                      <ChevronUp size={14} className="text-white -mt-2.5" />
                    </motion.span>
                  </span>
                  <span className="caption-uppercase text-white">Less</span>
                </button>
              )}
            </div>
          )}
        </div>
      </section>


      {/* ══════════════════════════════════════════
          WHY CHOOSE US  —  3 info cards
          No borders, no icons, no photo
      ══════════════════════════════════════════ */}
      <section className="pt-4 md:pt-8 pb-8 md:pb-12 px-6 md:px-12 lg:px-24 bg-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">

          {/* Fast Delivery */}
          <motion.div
            whileHover={cardBounce.whileHover}
            transition={cardBounce.transition}
            className="flex flex-col items-center text-center rounded-2xl p-8 bg-[#ececec] cursor-default"
          >
            <h3 className="title-md text-black mb-2">Fast Delivery</h3>
            <p className="body-sm text-black">
              Free shipping on all orders over Tshs&nbsp;1,000,000 across Tanzania.
            </p>
          </motion.div>

          {/* Secure Payments */}
          <motion.div
            whileHover={cardBounce.whileHover}
            transition={cardBounce.transition}
            className="flex flex-col items-center text-center rounded-2xl p-8 bg-[#ececec] cursor-default"
          >
            <h3 className="title-md text-black mb-2">Secure Payments</h3>
            <p className="body-sm text-black">
              Mobile money and bank transfers accepted — fully encrypted and safe.
            </p>
          </motion.div>

          {/* Quality Guarantee */}
          <motion.div
            whileHover={cardBounce.whileHover}
            transition={cardBounce.transition}
            className="flex flex-col items-center text-center rounded-2xl p-8 bg-[#ececec] cursor-default"
          >
            <h3 className="title-md text-black mb-2">Quality Guarantee</h3>
            <p className="body-sm text-black">
              Every product comes with a 1-year store warranty and genuine authenticity.
            </p>
          </motion.div>

        </div>
      </section>


      <PromoBanner />

      {/* ── PHONE SHOWCASE HERO (below products) ── */}
      <Hero />

      {/* ══════════════════════════════════════════
          WHY HS STORE — service words on the left, 4 portrait video cards
      ══════════════════════════════════════════ */}
      <section className="py-20 px-6 md:px-12 lg:px-24 bg-gray-50 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12 max-w-2xl text-left">
            <h2 className="display-md md:display-lg text-brand-dark mb-4">
              Why HS Store?
            </h2>
            <p className="title-md text-black mb-3">
              Good phones are only half of it. The service is the other half.
            </p>
            <p className="body-md text-black">
              Every device is genuine and carries our 1-year store warranty. Pay
              by mobile money or bank transfer, get free shipping on orders over
              Tshs&nbsp;1,000,000, and talk to a real person on WhatsApp before
              and after you buy.
            </p>
          </div>

          <motion.div
            animate={{ y: exploreHidden ? -60 : 0, opacity: exploreHidden ? 0 : 1 }}
            // Fade out much slower than fade in — a gentle disappearance on
            // scroll-up, but still snappy when the cards come back.
            transition={{ duration: exploreHidden ? 2.2 : 0.5, ease: 'easeInOut' }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {exploreCards.map((card) => (
              <div
                key={card.title}
                className="relative rounded-2xl overflow-hidden shadow-xl aspect-[9/16]"
              >
                <LazyVideo
                  src={card.video}
                  poster={card.poster}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              </div>
            ))}
          </motion.div>
        </div>
      </section>

    </div>
  );
};

export default Home;
