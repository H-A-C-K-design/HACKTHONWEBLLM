import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  UserPlus,
  Users,
  Cpu,
  UploadCloud,
  Sparkles,
  ArrowRight,
  LogIn,
  LayoutDashboard,
  Plus,
  Minus,
  MapPin,
  Mail,
  Phone,
  Globe,
  UserCheck,
} from 'lucide-react';
import Logo from '../../../components/Logo';
import { RevealSection, SectionHeading } from './MotionPrimitives';

const CURRENT_YEAR = new Date().getFullYear();

const REGISTRATION_STEPS = [
  {
    step: '01',
    icon: UserPlus,
    title: 'Create Participant Account',
    desc: 'Register with your college details using Email and Password on the secure portal and verify your email address.',
  },
  {
    step: '02',
    icon: Users,
    title: 'Form or Join a Squad',
    desc: 'Launch a new squad to generate a unique 6-character invite code, or enter a teammate’s code to join an existing roster.',
  },
  {
    step: '03',
    icon: Cpu,
    title: 'Select Track & Architect',
    desc: 'Pick your LLM track, design your system architecture and prompts, and collaborate with faculty mentors during office hours.',
  },
  {
    step: '04',
    icon: UploadCloud,
    title: 'Submit Round Deliverables',
    desc: 'Upload your PPT/PDF presentation deck along with optional GitHub repository and demo video links before each deadline.',
  },
];

const FAQ_ITEMS = [
  {
    category: 'teams',
    q: 'Who can participate in HEXONA-LLM?',
    a: 'Any enrolled student from any recognized college or university can participate. Teams must have 2 to 4 members.',
  },
  {
    category: 'teams',
    q: 'Can I participate solo?',
    a: 'Solo participation is not permitted. Every squad must have at least 2 members (up to 4 members max). Create a team or join one using a 6-character squad code in your dashboard.',
  },
  {
    category: 'teams',
    q: 'Is there a registration fee?',
    a: 'Please check the Announcements section inside your participant dashboard after registering for the latest official updates on event fees and logistics.',
  },
  {
    category: 'rules',
    q: 'What should our squad build?',
    a: 'You should build an original project that meaningfully integrates at least one Large Language Model API or framework. Pre-existing codebases are not permitted.',
  },
  {
    category: 'rules',
    q: 'What do we need to submit for evaluation?',
    a: 'Teams must submit a presentation deck (.ppt, .pptx, or .pdf) before the round deadline, along with optional GitHub repository and demo video links.',
  },
  {
    category: 'rules',
    q: 'How are hackathon projects judged?',
    a: 'Projects are evaluated across four core pillars: innovation, technical implementation, real-world impact, and quality of presentation.',
  },
  {
    category: 'rules',
    q: 'What is the code of conduct?',
    a: 'All participants must uphold professional and ethical AI conduct. Plagiarism, harassment, or submitting non-original pre-built projects will lead to disqualification.',
  },
];

const STUDENT_COORDINATORS = [
  {
    id: 'durgesh-gaikwad',
    indexLabel: '01',
    name: 'Durgesh Gaikwad',
    role: 'Student Coordinator',
    phone: '+919028613638',
    phoneDisplay: '+91 90286 13638',
    email: 'durgeshgaikwad363@gmail.com',
    photo: '/assets/coordinator-durgesh.jpg',
    photoPosition: '50% 18%',
  },
  {
    id: 'vrushank-sable',
    indexLabel: '02',
    name: 'Vrushank Sable',
    role: 'Student Coordinator',
    phone: '+919021045069',
    phoneDisplay: '+91 90210 45069',
    email: 'vrushanksable@gmail.com',
    photo: '/assets/coordinator-vrushank.jpg',
    photoPosition: '50% 34%',
  },
];

export default function ProcessFaqCtaFooter({
  minTeamSize = 2,
  maxTeamSize = 4,
  aboutData,
  eventStart,
  isAuthenticated,
  onNavigate,
}) {
  const prefersReduced = useReducedMotion();
  const [faqFilter, setFaqFilter] = useState('all');
  const [openIndex, setOpenIndex] = useState(0);

  const filteredFaqs =
    faqFilter === 'all' ? FAQ_ITEMS : FAQ_ITEMS.filter((item) => item.category === faqFilter);

  const contactEmail = aboutData?.contact || 'hexona@sanjivani.edu.in';
  const venueText = aboutData?.venue || 'Sanjivani University, Kopargaon, Maharashtra';

  return (
    <>
      {/* 9. REGISTRATION PROCESS */}
      <section id="registration-process" className="hx-section hx-process-section">
        <div className="hx-container">
          <SectionHeading
            eyebrow="08 // REGISTRATION PROCESS"
            title={
              <>
                From Sign-Up to Demo Day in <span className="hx-gradient-text">Four Steps</span>
              </>
            }
            subtitle={`Connected directly to the live HEXONA-LLM authentication and squad formation system (${minTeamSize}–${maxTeamSize} members per team).`}
          />

          <div className="hx-process-grid">
            {REGISTRATION_STEPS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.article
                  key={item.step}
                  className="hx-process-card"
                  initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{
                    duration: 0.55,
                    delay: prefersReduced ? 0 : idx * 0.09,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <div className="hx-process-head">
                    <span className="hx-process-step">STEP {item.step}</span>
                    <div className="hx-icon-box hx-icon-blue">
                      <Icon size={20} />
                    </div>
                  </div>
                  <h3 className="hx-card-title">{item.title}</h3>
                  <p className="hx-card-desc">{item.desc}</p>
                </motion.article>
              );
            })}
          </div>

          <RevealSection className="hx-process-cta" delay={0.18}>
            <Link
              to={isAuthenticated ? '/dashboard/registration' : '/register'}
              className="hx-btn hx-btn-primary hx-btn-lg"
            >
              <Sparkles size={18} />
              <span>{isAuthenticated ? 'Manage My Squad' : 'Start Registration'}</span>
              <ArrowRight size={17} />
            </Link>
          </RevealSection>
        </div>
      </section>

      {/* 10. FREQUENTLY ASKED QUESTIONS */}
      <section id="faq" className="hx-section hx-faq-section">
        <div className="hx-container">
          <div className="hx-faq-layout">
            <RevealSection className="hx-faq-sidebar">
              <span className="hx-eyebrow">
                <span className="hx-eyebrow-dot" aria-hidden="true" />
                09 // FAQ &amp; RULES
              </span>
              <h2 className="hx-title hx-title-left">
                Frequently Asked <span className="hx-gradient-text">Questions</span>
              </h2>
              <p className="hx-subtitle hx-subtitle-left">
                Eligibility guidelines, team formation rules, and submission standards for
                HEXONA-LLM.
              </p>

              <div className="hx-faq-tabs" role="tablist" aria-label="Filter FAQ topics">
                {[
                  { id: 'all', label: 'All Topics' },
                  { id: 'teams', label: 'Teams & Fees' },
                  { id: 'rules', label: 'Rules & Judging' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={faqFilter === tab.id}
                    className={`hx-faq-tab ${faqFilter === tab.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setFaqFilter(tab.id);
                      setOpenIndex(0);
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </RevealSection>

            <div className="hx-faq-list">
              {filteredFaqs.map((faq, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div key={faq.q} className={`hx-accordion-item ${isOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="hx-accordion-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    >
                      <span>{faq.q}</span>
                      <span className="hx-accordion-icon" aria-hidden="true">
                        {isOpen ? <Minus size={17} /> : <Plus size={17} />}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          className="hx-accordion-panel"
                          initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={{ duration: prefersReduced ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
                        >
                          <p>{faq.a}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 11. CONTACT STUDENT COORDINATORS */}
      <section id="coordinators" className="hx-section hx-coordinators-section">
        <div className="hx-container">
          <SectionHeading
            eyebrow="10 // CONTACT STUDENT COORDINATORS"
            title={
              <>
                Need Direct <span className="hx-gradient-text">Support?</span>
              </>
            }
            subtitle="Reach out to our student coordinators for registration queries, squad verification, or event logistics."
          />

          <div
            className={`hx-coordinator-grid ${
              STUDENT_COORDINATORS.length === 1 ? 'is-single' : ''
            }`}
          >
            {STUDENT_COORDINATORS.map((coord, idx) => (
              <motion.article
                key={coord.id}
                className="hx-coordinator-card"
                initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: prefersReduced ? 0 : idx * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <div className="hx-coordinator-photo-wrap">
                  <img
                    src={coord.photo}
                    alt={`${coord.name} — ${coord.role}`}
                    className="hx-coordinator-photo"
                    style={{ objectPosition: coord.photoPosition || '50% 18%' }}
                    width={768}
                    height={1024}
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <div className="hx-coordinator-body">
                  <div className="hx-coordinator-badges">
                    <span className="hx-coordinator-role-pill">
                      <UserCheck size={13} aria-hidden="true" />
                      <span>
                        {coord.role} • {coord.indexLabel}
                      </span>
                    </span>
                  </div>

                  <h3 className="hx-coordinator-name">{coord.name}</h3>

                  <div className="hx-coordinator-contacts">
                    <a
                      href={`tel:${coord.phone}`}
                      className="hx-coordinator-link"
                      aria-label={`Call ${coord.name} at ${coord.phoneDisplay}`}
                    >
                      <span className="hx-coordinator-link-icon">
                        <Phone size={16} aria-hidden="true" />
                      </span>
                      <div>
                        <span className="hx-coordinator-link-label">Mobile Number</span>
                        <span className="hx-coordinator-link-value">{coord.phoneDisplay}</span>
                      </div>
                    </a>

                    <a
                      href={`mailto:${coord.email}`}
                      className="hx-coordinator-link"
                      aria-label={`Email ${coord.name} at ${coord.email}`}
                    >
                      <span className="hx-coordinator-link-icon">
                        <Mail size={16} aria-hidden="true" />
                      </span>
                      <div>
                        <span className="hx-coordinator-link-label">Gmail</span>
                        <span className="hx-coordinator-link-value">{coord.email}</span>
                      </div>
                    </a>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 12. FINAL REGISTRATION CTA */}
      <section id="cta" className="hx-section hx-cta-section">
        <div className="hx-container">
          <RevealSection>
            <div className="hx-cta-portal">
              <div className="hx-cta-glow glow-left" aria-hidden="true" />
              <div className="hx-cta-glow glow-right" aria-hidden="true" />

              <div className="hx-cta-content">
                <span className="hx-eyebrow">
                  <span className="hx-eyebrow-dot" aria-hidden="true" />
                  11 // ENTER THE ARENA
                </span>
                <h2 className="hx-cta-title">
                  Ready to <span className="hx-gradient-text">Build. Prompt. Dominate.</span>?
                </h2>
                <p className="hx-cta-desc">
                  Create your participant profile, assemble a squad of {minTeamSize}–{maxTeamSize}{' '}
                  builders, and unlock real-time announcements, mentorship sessions, and round
                  submissions.
                  {eventStart ? '' : ' Official dates will be announced soon inside the portal.'}
                </p>

                <div className="hx-cta-buttons">
                  <Link
                    to={isAuthenticated ? '/dashboard/registration' : '/register'}
                    className="hx-btn hx-btn-primary hx-btn-lg"
                  >
                    <Sparkles size={18} />
                    <span>{isAuthenticated ? 'Open Squad Portal' : 'Register Now'}</span>
                    <ArrowRight size={17} />
                  </Link>

                  <Link
                    to={isAuthenticated ? '/dashboard' : '/login'}
                    className="hx-btn hx-btn-secondary hx-btn-lg"
                  >
                    {isAuthenticated ? <LayoutDashboard size={18} /> : <LogIn size={18} />}
                    <span>{isAuthenticated ? 'Participant Dashboard' : 'Participant Login'}</span>
                  </Link>
                </div>
              </div>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* 12. FOOTER */}
      <footer className="hx-footer">
        <div className="hx-footer-topline" aria-hidden="true" />
        <div className="hx-container">
          <div className="hx-footer-grid">
            <div className="hx-footer-brand">
              <Logo variant="full" size={108} />
              <p className="hx-footer-blurb">
                Sanjivani University’s flagship Large Language Model hackathon. Build. Prompt.
                Dominate.
              </p>
            </div>

            <div className="hx-footer-col">
              <h4>Explore</h4>
              <button type="button" onClick={() => onNavigate('home')}>
                Home
              </button>
              <button type="button" onClick={() => onNavigate('about')}>
                About
              </button>
              <button type="button" onClick={() => onNavigate('tracks')}>
                Tracks
              </button>
              <button type="button" onClick={() => onNavigate('timeline')}>
                Timeline
              </button>
              <button type="button" onClick={() => onNavigate('prizes')}>
                Prizes
              </button>
              <button type="button" onClick={() => onNavigate('faq')}>
                FAQ
              </button>
              <button type="button" onClick={() => onNavigate('coordinators')}>
                Contact
              </button>
            </div>

            <div className="hx-footer-col">
              <h4>Portal</h4>
              <Link to="/register">Register Now</Link>
              <Link to="/login">Participant Login</Link>
              <Link to="/forgot-password">Reset Password</Link>
              <Link to="/dashboard">Dashboard</Link>
            </div>

            <div className="hx-footer-col hx-footer-contact">
              <h4>Host &amp; Contact</h4>
              <p>
                <MapPin size={15} />
                <span>{venueText}</span>
              </p>
              <p>
                <Mail size={15} />
                <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
              </p>
              <p>
                <Globe size={15} />
                <a href="https://sanjivani.edu.in" target="_blank" rel="noreferrer">
                  sanjivani.edu.in
                </a>
              </p>
            </div>
          </div>

          <div className="hx-footer-bottom">
            <p>© {CURRENT_YEAR} HEXONA-LLM • Sanjivani University. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
