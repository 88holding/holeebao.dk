import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

interface FooterProps {
  className?: string;
  delay?: number;
}

export default function Footer({ className = '', delay = 0 }: FooterProps) {
  const baseClassName = 'py-2 border-t border-white/10';
  const combinedClassName = `${baseClassName} ${className}`.trim();
  const emailUser = 'info';
  const emailDomain = ['holeebao', 'dk'].join('.');
  const emailAddress = `${emailUser}@${emailDomain}`;

  return (
    <motion.footer
      className={combinedClassName}
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay }}
    >
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <img
            src="/images/logos/001_Y_CMYK@4x.png"
            alt="HO LEE BAO"
            loading="lazy"
            decoding="async"
            className="w-20 h-20 object-contain"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4">
          <p className="text-white/50 text-sm">
            (c) 2025 Ho Lee Bao - Copenhagen, Denmark
          </p>
          <Link
            to="/privacy"
            className="text-white/60 hover:text-white transition-colors text-sm font-medium underline-offset-4 hover:underline"
          >
            Privacy Policy
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              window.location.href = `mailto:${emailAddress}`;
            }}
            className="text-white/60 hover:text-white transition-colors text-sm font-medium underline-offset-4 hover:underline"
            aria-label="Email Holee Bao"
          >
            {emailAddress}
          </button>
          <a
            href="https://www.findsmiley.dk/1514698"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center"
            aria-label="Inspection report"
          >
            <img
              src="/images/findsmiley.gif"
              alt="Inspection report"
              loading="lazy"
              decoding="async"
              className="h-10 w-auto"
            />
          </a>
          <a
            href="https://instagram.com/holeebao"
            target="_blank"
            rel="noopener noreferrer"
            className="text-white/60 hover:text-white transition-colors"
            aria-label="Instagram"
          >
            <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
          </a>
        </div>
      </div>
    </motion.footer>
  );
}
