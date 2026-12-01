import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import womanImage from '../assets/hero/banner-woman.webp';

// Black collection banner: words on the left, cut-out photo on the right.
// Same side edges as the three cards above it.
const PromoBanner = () => (
  <section className="px-6 md:px-12 lg:px-24 pt-8 pb-16 md:pt-12 md:pb-24 bg-white">
    <div className="max-w-7xl mx-auto grid md:grid-cols-[1.35fr_1fr] rounded-3xl bg-black overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="flex flex-col items-start justify-center px-6 py-10 md:px-14 md:py-16"
      >
        <span className="caption-uppercase text-white mb-4">iPhone Collection</span>
        <h2 className="display-sm lg:display-md text-white mb-4">
          Your Next iPhone<br />Is Right Here
        </h2>
        <p className="body-md text-white/70 max-w-md mb-8">
          Meet the iPhone 18 Pro, the foldable iPhone Duo and the iPhone 17
          family. Choose your colour, pick your storage and order in minutes
          on WhatsApp.
        </p>
        <Link
          to="/phones/iphone"
          className="button-text uppercase text-black bg-white px-7 py-3.5 rounded-full hover:bg-gray-200 transition-colors"
        >
          Shop Collection
        </Link>
      </motion.div>

      <div className="relative h-80 md:h-auto md:min-h-[440px]">
        <img
          src={womanImage}
          alt="Woman holding an iPhone in a clear case"
          width="730"
          height="977"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-contain object-bottom"
        />
      </div>
    </div>
  </section>
);

export default PromoBanner;
