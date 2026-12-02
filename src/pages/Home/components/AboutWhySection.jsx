import {
  Brain,
  GraduationCap,
  ShieldCheck,
  Users,
  MapPin,
  Cpu,
  Layers,
  Activity,
} from 'lucide-react';
import { NeuralCard, RevealSection, SectionHeading } from './MotionPrimitives';

export default function AboutWhySection({
  aboutData,
  minTeamSize = 2,
  maxTeamSize = 4,
  stats = { participants: 0, teams: 0, submissions: 0 },
}) {
  const hasLiveStats =
    stats.participants > 0 || stats.teams > 0 || stats.submissions > 0;

  const aboutNarrative =
    aboutData?.text ||
    'HEXONA-LLM is engineered to push the frontier of Large Language Model applications. From multi-agent orchestration and reasoning architectures to clinical AI and agentic software development, participants converge at Sanjivani University to build transformative AI technologies.';

  const venueText =
    aboutData?.venue || 'Sanjivani University Campus, Kopargaon, Maharashtra, India';

  const whyCards = [
    {
      id: 'llms',
      span: 'wide',
      icon: Brain,
      tag: 'CORE ARCHITECTURE',
      title: 'Build with Frontier Large Language Models',
      desc: 'Go beyond basic wrappers. Architect autonomous multi-agent systems, retrieval-augmented generation (RAG) pipelines, structured tool-use workflows, and domain-tailored LLM prototypes.',
    },
    {
      id: 'mentorship',
      span: 'regular',
      icon: GraduationCap,
      tag: 'GUIDANCE',
      title: 'Faculty & Technical Mentorship',
      desc: 'Access scheduled mentorship office hours and direct support tickets inside the HEXONA portal from Sanjivani University faculty and domain mentors.',
    },
    {
      id: 'judging',
      span: 'regular',
      icon: ShieldCheck,
      tag: 'EVALUATION',
      title: 'Rigorous Multi-Round Judging',
      desc: 'Projects are evaluated transparently across innovation, technical implementation, real-world impact, and final presentation with structured reviewer feedback.',
    },
    {
      id: 'network',
      span: 'wide',
      icon: Users,
      tag: 'COLLABORATION',
      title: `Squad Collaboration (${minTeamSize}–${maxTeamSize} Builders)`,
      desc: 'Form a multidisciplinary squad using instant 6-character team invite codes, collaborate across colleges, and compete alongside ambitious student AI engineers.',
    },
  ];

  return (
    <>
      {/* 2. ABOUT HEXONA */}
      <section id="about" className="hx-section hx-about-section">
        <div className="hx-container">
          <div className="hx-about-grid">
            <RevealSection className="hx-about-copy">
              <span className="hx-eyebrow">
                <span className="hx-eyebrow-dot" aria-hidden="true" />
                01 // ABOUT HEXONA
              </span>
              <h2 className="hx-title hx-title-left">
                Where Language Models Meet <span className="hx-gradient-text">Real Engineering</span>
              </h2>
              <p className="hx-about-lead">{aboutNarrative}</p>
              <p className="hx-about-body">
                Hosted at <strong>Sanjivani University</strong> by the Department of Computer
                Engineering &amp; AI Student Council, HEXONA-LLM unites builders, researchers, and
                problem solvers on a live, real-time hackathon platform built for rapid execution.
              </p>

              <div className="hx-about-meta-row">
                <div className="hx-meta-pill">
                  <MapPin size={15} />
                  <span>{venueText}</span>
                </div>
                <div className="hx-meta-pill">
                  <Cpu size={15} />
                  <span>Department of Computer Engineering &amp; AI Student Council</span>
                </div>
              </div>
            </RevealSection>

            {/* Right Holographic Mission Dossier */}
            <NeuralCard className="hx-dossier-card" delay={0.12}>
              <div className="hx-dossier-header">
                <span className="hx-dossier-tag">EVENT BRIEFING // HEXONA-LLM</span>
                <span className="hx-dossier-live">
                  <Activity size={13} />
                  <span>RTDB SYNCED</span>
                </span>
              </div>

              <div className="hx-dossier-specs">
                <div className="hx-spec-row">
                  <span className="hx-spec-key">Host Institution</span>
                  <span className="hx-spec-val">Sanjivani University</span>
                </div>
                <div className="hx-spec-row">
                  <span className="hx-spec-key">Squad Size</span>
                  <span className="hx-spec-val">
                    {minTeamSize}–{maxTeamSize} Members
                  </span>
                </div>
                <div className="hx-spec-row">
                  <span className="hx-spec-key">Core Requirement</span>
                  <span className="hx-spec-val">Meaningful LLM Integration</span>
                </div>
                <div className="hx-spec-row">
                  <span className="hx-spec-key">Deliverables</span>
                  <span className="hx-spec-val">PPT / PDF + Repo &amp; Demo</span>
                </div>
                <div className="hx-spec-row">
                  <span className="hx-spec-key">Eligibility</span>
                  <span className="hx-spec-val">College &amp; University Students</span>
                </div>
              </div>

              {/* Show genuine live database counters only when non-zero */}
              {hasLiveStats && (
                <div className="hx-dossier-telemetry">
                  <div className="hx-telemetry-cell">
                    <span className="hx-telemetry-val">{stats.participants}</span>
                    <span className="hx-telemetry-label">Participants</span>
                  </div>
                  <div className="hx-telemetry-cell">
                    <span className="hx-telemetry-val">{stats.teams}</span>
                    <span className="hx-telemetry-label">Squads</span>
                  </div>
                  <div className="hx-telemetry-cell">
                    <span className="hx-telemetry-val">{stats.submissions}</span>
                    <span className="hx-telemetry-label">Submissions</span>
                  </div>
                </div>
              )}

              <div className="hx-dossier-footer">
                <Layers size={15} />
                <span>Integrated team portal, live broadcasts, submissions &amp; help desk</span>
              </div>
            </NeuralCard>
          </div>
        </div>
      </section>

      {/* 3. WHY PARTICIPATE */}
      <section id="why-participate" className="hx-section hx-why-section">
        <div className="hx-container">
          <SectionHeading
            eyebrow="02 // WHY PARTICIPATE"
            title={
              <>
                Built for Builders, <span className="hx-gradient-text">Guided by Mentors</span>
              </>
            }
            subtitle="Everything inside HEXONA-LLM is designed to help your squad move from raw prompt ideas to evaluated prototypes."
          />

          <div className="hx-bento-grid">
            {whyCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <NeuralCard
                  key={card.id}
                  as="article"
                  delay={index * 0.08}
                  className={`hx-bento-card ${card.span === 'wide' ? 'is-wide' : ''}`}
                >
                  <div className="hx-bento-top">
                    <div className="hx-icon-box">
                      <Icon size={22} />
                    </div>
                    <span className="hx-card-tag">{card.tag}</span>
                  </div>
                  <h3 className="hx-card-title">{card.title}</h3>
                  <p className="hx-card-desc">{card.desc}</p>
                </NeuralCard>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
