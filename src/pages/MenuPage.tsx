import { motion } from 'framer-motion';
import { useEffect } from 'react';
import Footer from '../components/layout/Footer';
import OpenStatus from '../components/ui/OpenStatus';
import MenuViewer from '../components/ui/MenuViewer';
import OrderButton, { WoltFallbackNote } from '../components/ui/OrderModal';

const NOTES = [
  { en: 'Order at the bar', zh: '请在吧台点餐' },
  { en: 'Seating limit 1h 45m', zh: '座位限时1小时45分' },
  { en: 'No toilet', zh: '无厕所' },
];

export default function MenuPage() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-bao-golden px-6 pb-8 pt-24">
      <div className="mx-auto w-full max-w-5xl">
        {/* Hero */}
        <motion.div
          className="mb-8 text-center"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="font-display text-6xl font-bold text-white sm:text-7xl md:text-8xl">Menu</h1>
          <p className="mt-3 text-lg text-white/80">Hand-folded dim sum, baos & more</p>
          <div className="mt-5 flex justify-center">
            <OpenStatus tone="onGold" />
          </div>
        </motion.div>

        {/* House rules */}
        <div className="mb-10 flex flex-wrap items-center justify-center gap-2">
          {NOTES.map((note) => (
            <span
              key={note.en}
              className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm"
            >
              {note.en} <span className="text-white/55">{note.zh}</span>
            </span>
          ))}
        </div>

        {/* Menu — one at a time, tap to read full size */}
        <MenuViewer />

        {/* Order CTAs */}
        <div className="mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <div className="flex flex-col items-center gap-3">
            <OrderButton className="inline-flex items-center gap-3 rounded-full bg-white px-14 py-6 text-xl font-bold text-bao-golden-dark shadow-lg shadow-black/10 transition-all duration-300 hover:scale-105 hover:shadow-2xl sm:text-2xl">
              Order now
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </OrderButton>
            <WoltFallbackNote />
          </div>
        </div>

        <Footer className="mt-12" />
      </div>
    </div>
  );
}
