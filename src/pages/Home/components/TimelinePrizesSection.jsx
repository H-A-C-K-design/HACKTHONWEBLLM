import { useRef, useState } from 'react';
import { motion, useScroll, useSpring, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  Trophy,
  Award,
  Sparkles,
  GraduationCap,
  Presentation,
  ExternalLink,
  Clock,
} from 'lucide-react';
import { NeuralCard, RevealSection, SectionHeading } from './MotionPrimitives';

export default function TimelinePrizesSection({
  rounds = [],
  prizes = {},
  sponsors = [],
  partners = [],
}) {
  const timelineRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [renderedAt] = useState(() => Date.now());

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 0.78', 'end 0.65'],
  });
  const spineScale = useSpring(scrollYProgress, { stiffness: 140, damping: 24 });

  const prizeTiers = [
    {
      key: 'second',
      rank: '2nd Place',
      badge: 'SILVER RUNNER-UP',
      value: prizes?.second,
      tierClass: 'tier-silver',
      delay: 0.08,
    },
    {
      key: 'first',
      rank: '1st Place',
      badge: 'GRAND CHAMPION',
      value: prizes?.first,
      tierClass: 'tier-first',
      delay: 0,
    },
    {
      key: 'third',
      rank: '3rd Place',
      badge: 'BRONZE FINALIST',
      value: prizes?.third,
      tierClass: 'tier-bronze',
      delay: 0.16,
    },
  ];

  const allPartners = [
    ...sponsors.map((s) => ({ ...s, group: s.tier || 'Sponsor' })),
    ...partners.map((p) => ({ ...p, group: p.tier || 'Partner' })),
  ];

  return (
    <>
      {/* 6. EVENT TIMELINE */}
      <section id="timeline" className="hx-section hx-timeline-section">
        <div className="hx-container">
          <SectionHeading
            eyebrow="05 // EVENT TIMELINE"
            title={
              <>
                Key Milestones &amp; <span className="hx-gradient-text">Rounds</span>
              </>
            }
            subtitle="Live round schedule synchronized from the HEXONA-LLM committee portal."
          />

          {rounds.length > 0 ? (
            <div ref={timelineRef} className="hx-timeline-wrap">
              {/* Self-drawing luminous spine */}
              <div className="hx-timeline-rail" aria-hidden="true">
                <motion.div
                  className="hx-timeline-beam"
                  style={prefersReduced ? { scaleY: 1 } : { scaleY: spineScale }}
                />
              </div>

              <div className="hx-timeline-list">
                {rounds.map((round, index) => {
                  const isPast = round.deadline ? round.deadline < renderedAt : false;
                  const isActive = Boolean(round.open && !isPast);
                  const sideClass = index % 2 === 0 ? 'is-left' : 'is-right';

                  return (
                    <motion.article
                      key={round.id}
                      className={`hx-timeline-item ${sideClass} ${isActive ? 'is-active' : ''}`}
                      initial={
                        prefersReduced
                          ? { opacity: 1, x: 0 }
                          : { opacity: 0, x: index % 2 === 0 ? -28 : 28 }
                      }
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="hx-timeline-node" aria-hidden="true">
                        <span className="hx-timeline-node-core" />
                      </div>

                      <div className="hx-timeline-card">
                        <div className="hx-timeline-top">
                          <span className="hx-card-tag">Round {round.order || index + 1}</span>
                          <span
                            className={`hx-round-status ${
                              isActive ? 'is-open' : isPast ? 'is-closed' : 'is-upcoming'
                            }`}
                          >
                            {isActive ? 'Active Stage' : isPast ? 'Concluded' : 'Scheduled'}
                          </span>
                        </div>

                        <h3 className="hx-card-title">{round.name}</h3>
                        {round.description && <p className="hx-card-desc">{round.description}</p>}

                        {round.deadline ? (
                          <div className="hx-timeline-date">
                            <Clock size={14} aria-hidden="true" />
                            <span>
                              Deadline:{' '}
                              {new Date(round.deadline).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          </div>
                        ) : null}
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          ) : (
            <RevealSection className="hx-empty-wrap">
              <div className="hx-empty-card">
                <div className="hx-icon-box hx-icon-purple">
                  <Calendar size={24} />
                </div>
                <h3>Timeline To Be Announced</h3>
                <p>
                  Official round dates and submission deadlines will appear here live as soon as
                  they are published by the Sanjivani University organizing committee.
                </p>
              </div>
            </RevealSection>
          )}
        </div>
      </section>

      {/* 7. PRIZES AND REWARDS */}
      <section id="prizes" className="hx-section hx-prizes-section">
        <div className="hx-container">
          <SectionHeading
            eyebrow="06 // PRIZES & REWARDS"
            title={
              <>
                Recognition for <span className="hx-gradient-text">Top Builders</span>
              </>
            }
            subtitle="Podium rewards synchronized with official HEXONA-LLM settings alongside mentorship and showcase recognition."
          />

          <div className="hx-podium-grid">
            {prizeTiers.map((tier) => (
              <NeuralCard
                key={tier.key}
                as="article"
                delay={tier.delay}
                className={`hx-prize-card ${tier.tierClass}`}
              >
                <div className="hx-prize-medal">
                  {tier.key === 'first' ? <Trophy size={28} /> : <Award size={26} />}
                </div>
                <span className="hx-prize-badge">{tier.badge}</span>
                <h3 className="hx-prize-rank">{tier.rank}</h3>
                <p className={`hx-prize-value ${tier.value ? 'is-live' : 'is-tba'}`}>
                  {tier.value || 'To Be Announced'}
                </p>
              </NeuralCard>
            ))}
          </div>

          {/* Genuine non-monetary perks evidenced in project scope */}
          <RevealSection className="hx-perks-strip" delay={0.15}>
            <div className="hx-perk-pill">
              <Sparkles size={16} />
              <span>Official Merit Recognition</span>
            </div>
            <div className="hx-perk-pill">
              <GraduationCap size={16} />
              <span>Faculty &amp; Industry Mentorship</span>
            </div>
            <div className="hx-perk-pill">
              <Presentation size={16} />
              <span>Finalist Prototype Showcase</span>
            </div>
          </RevealSection>
        </div>
      </section>

      {/* 8. SPONSORS AND PARTNERS — Strictly hidden until genuine info exists in RTDB */}
      {allPartners.length > 0 ? (
        <section id="sponsors" className="hx-section hx-sponsors-section">
          <div className="hx-container">
            <SectionHeading
              eyebrow="07 // SPONSORS & PARTNERS"
              title={
                <>
                  Ecosystem <span className="hx-gradient-text">Allies</span>
                </>
              }
              subtitle="Organizations supporting builders at HEXONA-LLM."
            />

            <div className="hx-sponsors-grid">
              {allPartners.map((partner, idx) => (
                <NeuralCard key={partner.id || partner.name || idx} delay={idx * 0.06} className="hx-sponsor-card">
                  <span className="hx-card-tag">{partner.group}</span>
                  {partner.logoUrl ? (
                    <img
                      src={partner.logoUrl}
                      alt={partner.name}
                      loading="lazy"
                      decoding="async"
                      className="hx-sponsor-logo"
                    />
                  ) : null}
                  <h3 className="hx-card-title">{partner.name}</h3>
                  {partner.description && <p className="hx-card-desc">{partner.description}</p>}
                  {partner.website && (
                    <a
                      href={partner.website}
                      target="_blank"
                      rel="noreferrer"
                      className="hx-inline-link"
                    >
                      <span>Visit Partner</span>
                      <ExternalLink size={14} />
                    </a>
                  )}
                </NeuralCard>
              ))}
            </div>
          </div>
        </section>
      ) : (
        <section id="sponsors" hidden aria-hidden="true" />
      )}
    </>
  );
}
