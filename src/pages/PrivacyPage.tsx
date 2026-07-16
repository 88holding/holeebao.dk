import { motion } from 'framer-motion';
import { useEffect, ReactNode } from 'react';
import Footer from '../components/layout/Footer';

interface SectionProps {
  title: string;
  delay?: number;
  children: ReactNode;
}

function Section({ title, delay = 0.2, children }: SectionProps) {
  return (
    <motion.section
      className="bg-white/10 backdrop-blur-sm rounded-3xl p-8 md:p-10 border border-white/20"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay }}
    >
      <h2 className="text-white font-display font-bold text-2xl md:text-3xl mb-4">
        {title}
      </h2>
      <div className="text-white/80 leading-relaxed space-y-4">
        {children}
      </div>
    </motion.section>
  );
}

export default function PrivacyPage() {
  // Force scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  return (
    <div className="min-h-screen bg-bao-golden px-6 pt-24 pb-8 w-full max-w-full overflow-x-hidden">
      <div className="max-w-3xl mx-auto w-full">
        {/* Header */}
        <motion.div
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-white font-display font-bold text-5xl sm:text-6xl md:text-7xl mb-4">
            Privacy Policy
          </h1>
          <p className="text-white/80 text-xl">
            How we handle your data. Short version: we keep it minimal.
          </p>
        </motion.div>

        {/* Sections */}
        <div className="space-y-6">
          <Section title="Data Controller" delay={0.15}>
            <p>
              Holeebao<br />
              Åboulevard 7, st tv<br />
              1635 København V, Denmark
            </p>
            <p>
              Email:{' '}
              <a
                href="mailto:info@holeebao.dk"
                className="text-white underline underline-offset-4 hover:text-white/90 transition-colors"
              >
                info@holeebao.dk
              </a>
            </p>
            <p>
              Holeebao is the data controller responsible for the processing of
              personal data described in this policy.
            </p>
          </Section>

          <Section title="What We Collect and Why">
            <p className="text-white font-bold">Website analytics</p>
            <p>
              We use Vercel Web Analytics to understand how our website is
              used. It is cookieless: it sets no cookies, uses no cross-site
              tracking, and does not identify individual visitors. We only see
              aggregated, anonymous data such as page views, approximate
              country, referrer, and device type. Legal basis: our legitimate
              interest in improving the website, Art. 6(1)(f) GDPR.
            </p>
            <p className="text-white font-bold">Server logs</p>
            <p>
              When you visit the website, our hosting provider automatically
              records technical information such as your IP address, browser
              type, and the time of your visit. This is used solely for
              security and to keep the website running reliably. Legal basis:
              legitimate interest, Art. 6(1)(f) GDPR.
            </p>
            <p className="text-white font-bold">When you contact us</p>
            <p>
              If you email us or send us information through the website, we
              process the details you provide (such as your name, email
              address, and message) to respond to you. Legal basis: taking
              steps at your request, Art. 6(1)(b) GDPR, and our legitimate
              interest in handling enquiries, Art. 6(1)(f) GDPR.
            </p>
            <p>
              We do not sell your data, and we do not use it for advertising.
            </p>
          </Section>

          <Section title="Processors and Third Parties">
            <p>We use the following service providers to run the website:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <span className="text-white font-bold">Vercel Inc.</span>{' '}
                hosts the website and provides the cookieless analytics
                described above.
              </li>
              <li>
                <span className="text-white font-bold">Supabase Inc.</span>{' '}
                provides database infrastructure for interactive website
                features.
              </li>
              <li>
                <span className="text-white font-bold">Dully.io</span> and{' '}
                <span className="text-white font-bold">Wolt</span> handle
                online ordering. When you order through them, you leave our
                website and their own privacy policies apply.
              </li>
            </ul>
          </Section>

          <Section title="International Transfers">
            <p>
              Vercel Inc. is based in the USA. Where personal data (such as
              server log data) is transferred outside the EU/EEA, the transfer
              is safeguarded by the EU-US Data Privacy Framework and/or the
              European Commission's Standard Contractual Clauses (SCCs).
            </p>
          </Section>

          <Section title="Retention">
            <p>
              We keep personal data only as long as necessary for the purposes
              described above. Server logs are retained for a short period by
              our hosting provider for security purposes. Emails and enquiries
              are kept only as long as needed to handle your request and any
              follow-up, after which they are deleted.
            </p>
          </Section>

          <Section title="Your Rights">
            <p>Under the GDPR you have the right to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Access the personal data we hold about you</li>
              <li>Have inaccurate data rectified</li>
              <li>Have your data erased</li>
              <li>Restrict the processing of your data</li>
              <li>Object to processing based on legitimate interest</li>
              <li>Receive your data in a portable format</li>
            </ul>
            <p>
              To exercise any of these rights, email us at{' '}
              <a
                href="mailto:info@holeebao.dk"
                className="text-white underline underline-offset-4 hover:text-white/90 transition-colors"
              >
                info@holeebao.dk
              </a>
              . You also have the right to lodge a complaint with the Danish
              Data Protection Agency (Datatilsynet),{' '}
              <a
                href="https://www.datatilsynet.dk"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline underline-offset-4 hover:text-white/90 transition-colors"
              >
                www.datatilsynet.dk
              </a>
              .
            </p>
          </Section>

          <Section title="Contact">
            <p>
              Questions about this policy or how we handle your data? Reach us
              at:
            </p>
            <p>
              Holeebao<br />
              Åboulevard 7, st tv<br />
              1635 København V, Denmark<br />
              <a
                href="mailto:info@holeebao.dk"
                className="text-white underline underline-offset-4 hover:text-white/90 transition-colors"
              >
                info@holeebao.dk
              </a>
            </p>
          </Section>
        </div>

        {/* Meta */}
        <motion.div
          className="text-center mt-10 space-y-3"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <p className="text-white/70 text-sm">Last updated: 16 July 2026</p>
          <p className="text-white/50 text-sm italic">
            This policy is provided for transparency and should be reviewed by
            a legal professional before final publication.
          </p>
        </motion.div>

        <Footer className="mt-8" />
      </div>
    </div>
  );
}
