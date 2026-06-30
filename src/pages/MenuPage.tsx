import { motion } from 'framer-motion';
import { useEffect } from 'react';
import Footer from '../components/layout/Footer';
import OpenStatus from '../components/ui/OpenStatus';
import MenuViewer from '../components/ui/MenuViewer';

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
          <a
            href="https://holeebao.dully.io/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-lg font-bold text-bao-golden-dark transition-all duration-300 hover:scale-105 hover:shadow-xl"
          >
            Order Pickup
          </a>
          <a
            href="https://wolt.com/en/dnk/copenhagen/restaurant/ho-lee-bao"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border-2 border-white px-8 py-4 text-lg font-bold text-white transition-all duration-300 hover:scale-105 hover:bg-white hover:text-bao-golden-dark"
          >
            Order Delivery
          </a>
        </div>

        <Footer className="mt-12" />
      </div>
    </div>
  );
}
