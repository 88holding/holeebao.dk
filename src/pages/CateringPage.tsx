import { motion } from 'framer-motion';
import { useEffect } from 'react';
import Footer from '../components/layout/Footer';

const CATERING_EMAIL = 'info@holeebao.dk';
const MAIL_HREF = `mailto:${CATERING_EMAIL}?subject=${encodeURIComponent(
  'Catering request - Ho Lee Bao'
)}&body=${encodeURIComponent(
  'Hi Ho Lee Bao,\n\nWe would love baos at our event.\n\nDate:\nNumber of people:\nLocation:\nAnything else:\n'
)}`;

const OFFERINGS = [
  {
    title: 'Private Parties',
    zh: '私人派对',
    description:
      'Birthdays, dinners, celebrations. Fresh steamed baos that disappear faster than the speeches.',
  },
  {
    title: 'Corporate & Office',
    zh: '公司活动',
    description:
      'Feed the whole team without the sad sandwich platter. Easy to serve, easy to love.',
  },
  {
    title: 'Events & Festivals',
    zh: '活动餐饮',
    description:
      'Pop-ups, markets, openings. We bring the steam, the baos, and the good vibes.',
  },
];

export default function CateringPage() {
  // Force scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  return (
    <div className="min-h-screen bg-bao-golden px-6 pt-24 pb-8 w-full max-w-full overflow-x-hidden">
      <div className="max-w-4xl mx-auto w-full">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-white font-display font-bold text-5xl sm:text-6xl md:text-7xl mb-4">
            Catering
          </h1>
          <p className="text-white/80 text-xl">
            Baos for your party, office, or event. Yes, we do that.
          </p>
        </motion.div>

        {/* Intro card */}
        <motion.div
          className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-white/20 mb-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <h2 className="text-white font-display font-bold text-3xl mb-6 text-center">
            Fresh Steamed, Wherever You Are
          </h2>
          <p className="text-white/80 text-lg leading-relaxed text-center">
            The same baos we serve on{' '}
            <span className="font-bold text-white">Åboulevard</span>, made for
            your crowd. From a cozy dinner to a full-on event, we scale the
            steam. Tell us the date and the headcount, and we handle the rest.
          </p>
        </motion.div>

        {/* Offerings */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {OFFERINGS.map((item, i) => (
            <motion.div
              key={item.title}
              className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 + i * 0.1 }}
            >
              <h3 className="text-white font-display font-bold text-2xl mb-1">
                {item.title}
              </h3>
              <p className="text-white/55 text-sm font-medium mb-4">{item.zh}</p>
              <p className="text-white/80 leading-relaxed">{item.description}</p>
            </motion.div>
          ))}
        </div>

        {/* Booking CTA */}
        <motion.div
          className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 md:p-12 border border-white/20 text-center mb-8"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <h2 className="text-white font-display font-bold text-3xl mb-4">
            Let's Talk Baos
          </h2>
          <p className="text-white/80 text-lg leading-relaxed mb-8 max-w-2xl mx-auto">
            Send us a few lines about your event: the date, how many people,
            and where. We'll get back to you with a plan and a price.
          </p>
          <a
            href={MAIL_HREF}
            className="inline-flex items-center gap-3 rounded-full bg-white px-10 py-5 text-lg font-bold text-bao-golden-dark shadow-lg shadow-black/10 transition-all duration-300 hover:scale-105 hover:shadow-2xl sm:px-14 sm:py-6 sm:text-xl"
          >
            Request Catering
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </a>
          <p className="mt-5 text-sm text-white/60">
            Or write us directly at{' '}
            <a
              href={`mailto:${CATERING_EMAIL}`}
              className="font-medium text-white/75 underline underline-offset-2 transition-colors hover:text-white"
            >
              {CATERING_EMAIL}
            </a>
          </p>
        </motion.div>

        <Footer className="mt-12" />
      </div>
    </div>
  );
}
