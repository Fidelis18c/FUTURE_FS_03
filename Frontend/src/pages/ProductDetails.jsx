import React, { useState, useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import productsData from '../data/products'; // fallback
import api from '../api';
import { useCart } from '../context/CartContext';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '../components/ProductCard';
import { openWhatsAppOrder } from '../utils/whatsapp';
import { findStatic, getProductImage, withLocalProducts } from '../utils/catalog';
import { onlyCurrentPhones } from '../utils/phoneLineup';

const ProductDetails = () => {
  const { slug } = useParams();
  const location = useLocation();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [selectedStorage, setSelectedStorage] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      setSelectedVariant(null); // don't carry a price over from the previous product
      try {
        const { data } = await api.get(`/products/${slug}`);
        if (data) {
          setProduct(data);
          // Set default variant (first one)
          if (data.variants && data.variants.length > 0) {
            // Open on the color/storage picked on the card, if any
            const params = new URLSearchParams(location.search);
            const first =
              data.variants.find(
                (v) =>
                  v.attributes?.color === params.get('color') &&
                  (!params.get('storage') || v.attributes?.storage === params.get('storage'))
              ) || data.variants[0];
            setSelectedVariant(first);
            setSelectedColor(first.attributes?.color || '');
            setSelectedStorage(first.attributes?.storage || '');
          }
          // Fetch related products
          const rel = await api.get('/products', { params: { category: data.category_name, limit: 100 } });
          const list = withLocalProducts(rel.data || [], String(data.category_name).toLowerCase());
          const shown = String(data.category_name).toLowerCase() === 'phones' ? onlyCurrentPhones(list) : list;
          setRelatedProducts(shown.filter((p) => p.id !== data.id).slice(0, 4));
        }
      } catch {
        // Fallback to static data
        const foundProduct = productsData.find((p) => p.slug === slug);
        if (foundProduct) {
          setProduct(foundProduct);
          const params = new URLSearchParams(location.search);
          setSelectedColor(
            params.get('color') ||
            foundProduct.colors?.[0] || ''
          );
          setSelectedStorage(
            params.get('storage') ||
            foundProduct.storage?.[0] || ''
          );
          const pool = foundProduct.category === 'phones' ? onlyCurrentPhones(productsData) : productsData;
          const related = pool
            .filter((p) => p.category === foundProduct.category && p.id !== foundProduct.id)
            .slice(0, 4);
          setRelatedProducts(related);
        }
      } finally {
        setLoading(false);
      }
    };
    fetch();
    window.scrollTo(0, 0);
  }, [slug, location.search]);

  // When user picks a color or storage, find matching variant
  const handleVariantSelect = (attr, value) => {
    if (attr === 'color') setSelectedColor(value);
    if (attr === 'storage') setSelectedStorage(value);
    if (!product?.variants) return;
    const newColor = attr === 'color' ? value : selectedColor;
    const newStorage = attr === 'storage' ? value : selectedStorage;
    const match = product.variants.find(
      (v) =>
        (v.attributes?.color === newColor || !v.attributes?.color) &&
        (v.attributes?.storage === newStorage || !v.attributes?.storage)
    );
    if (match) setSelectedVariant(match);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 md:px-12 lg:px-24 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div className="h-[500px] bg-gray-100 rounded-xl animate-pulse" />
          <div className="space-y-6">
            <div className="h-8 bg-gray-100 rounded animate-pulse w-2/3" />
            <div className="h-12 bg-gray-100 rounded animate-pulse" />
            <div className="h-6 bg-gray-100 rounded animate-pulse w-1/3" />
            <div className="h-24 bg-gray-100 rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) return <div className="py-20 text-center text-black">Product not found.</div>;

  const staticMatch = findStatic(product);

  // Resolve current price and image
  const currentPrice = selectedVariant?.price
    ? parseFloat(selectedVariant.price)
    : product.variantData?.[selectedColor]?.prices?.[selectedStorage] || staticMatch?.price || product.price || 0;

  const currentImage = getProductImage(
    { ...product, image: selectedVariant?.image_url || product.image },
    selectedColor
  );

  // Derive colors and storages from variants if available
  const variantColors = product.variants
    ? [...new Set(product.variants.map((v) => v.attributes?.color).filter(Boolean))]
    : product.colors || staticMatch?.colors || [];
  const variantStorages = product.variants
    ? [...new Set(product.variants.map((v) => v.attributes?.storage).filter(Boolean))]
    : product.storage || staticMatch?.storage || [];

  return (
    <div className="bg-white">
      <div className="max-w-[90rem] mx-auto px-6 md:px-10 lg:px-12 pt-20 pb-12 md:pt-32 md:pb-6">
        {/* Mobile-only: name above image */}
        <div className="block lg:hidden mb-1">
          <div className="caption-uppercase text-black mb-1">{product.brand || product.category_name}</div>
          <h1 className="display-sm text-brand-dark">{product.name}</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-4 lg:gap-12 items-center">
          {/* Left: Image */}
          <div className="space-y-3 w-full min-w-0">
            <div className="relative overflow-hidden h-[300px] md:h-[420px]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentImage}
                  src={currentImage}
                  alt={product.name}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: 'easeInOut' }}
                  className="w-full h-full object-contain"
                  onError={(e) => { e.target.src = '/HSMOBILESTORElogo.webp'; }}
                />
              </AnimatePresence>
            </div>
            {product.variantData && (
              <div className="flex justify-center gap-3">
                {Object.keys(product.variantData).map((color) => (
                  <div
                    key={color}
                    onClick={() => handleVariantSelect('color', color)}
                    className={`cursor-pointer transition-all overflow-hidden flex items-center justify-center ${selectedColor === color ? 'opacity-100 scale-105' : 'opacity-50 hover:opacity-80'}`}
                    style={{ height: '72px', width: '72px' }}
                  >
                    <img loading="lazy" decoding="async" src={getProductImage(product, color)} alt={color} className="w-full h-full object-contain" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right: Info */}
          <div className="flex flex-col leading-snug">
            <div className="hidden lg:block caption-uppercase text-black mb-1">
              {product.brand || product.category_name}
            </div>
            <h1 className="hidden lg:block display-sm text-brand-dark mb-1">
              {product.name}
            </h1>
            <div className="title-lg text-brand-dark mb-2">
              Tshs {Number(currentPrice || 0).toLocaleString()}
            </div>

            <p className="body-sm text-black mb-3">
              {product.description}
            </p>

            {/* Variant Selectors */}
            <div className="space-y-3 mb-4">
              {variantStorages.length > 0 && (
                <div>
                  <h4 className="caption-uppercase text-brand-dark mb-1.5">Storage</h4>
                  <div className="flex flex-wrap gap-2">
                    {variantStorages.map((s) => (
                      <button
                        key={s}
                        onClick={() => handleVariantSelect('storage', s)}
                        className={`px-3 py-1 text-xs border font-medium rounded-full transition-all ${selectedStorage === s ? 'border-brand-dark bg-brand-dark text-white' : 'border-gray-200 text-black hover:border-brand-dark'}`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {variantColors.length > 0 && (
                <div>
                  <h4 className="caption-uppercase text-brand-dark mb-1.5">Color</h4>
                  <div className="flex flex-wrap gap-2">
                    {variantColors.map((c) => (
                      <button
                        key={c}
                        onClick={() => handleVariantSelect('color', c)}
                        className={`px-3 py-1 text-xs border font-medium rounded-full transition-all ${selectedColor === c ? 'border-brand-dark bg-brand-dark text-white' : 'border-gray-200 text-black hover:border-brand-dark'}`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h4 className="caption-uppercase text-brand-dark mb-1.5">Quantity</h4>
                <div className="flex items-center border border-gray-200 w-fit">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-2 hover:bg-gray-50"><Minus size={16} /></button>
                  <span className="w-10 md:w-12 text-center title-sm">{quantity}</span>
                  <button onClick={() => setQuantity(quantity + 1)} className="p-2 hover:bg-gray-50"><Plus size={16} /></button>
                </div>
              </div>
            </div>

            {/* Buttons */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <button
                onClick={() => addToCart(
                  { ...product, price: currentPrice, variant_id: selectedVariant?.id, image: currentImage },
                  quantity,
                  selectedStorage,
                  selectedColor
                )}
                className="flex items-center justify-center rounded-full bg-brand-dark text-white py-3 px-4 caption-uppercase hover:bg-gray-800 transition-all"
              >
                <ShoppingCart className="mr-1 md:mr-2" size={15} /> Add To Cart
              </button>
              <button
                onClick={() => openWhatsAppOrder([{
                  name: product.name,
                  variant: selectedStorage,
                  color: selectedColor,
                  price: currentPrice,
                  quantity,
                }])}
                className="flex items-center justify-center rounded-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 caption-uppercase transition-all"
              >
                <FaWhatsapp className="mr-1 md:mr-2" size={15} /> Buy Now
              </button>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-20">
            <h2 className="title-lg text-brand-dark mb-10">Related Products</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-2 gap-y-6 md:gap-8">
              {relatedProducts.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  plain={String(product.category_name || product.category).toLowerCase() === 'phones'}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
