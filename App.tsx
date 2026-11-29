import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BrainCircuit,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Gauge,
  Globe2,
  GraduationCap,
  Mail,
  MessageSquareQuote,
  Target,
  UsersRound,
  X,
} from 'lucide-react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LinkedInDashboard from './components/LinkedInDashboard';
import { Page } from './types';
import { createSheetsSubmitter } from './public/contact-transport-v1.js';

const bookingUrl = 'https://laurentrousseau.youcanbook.me';
const submitForm = createSheetsSubmitter('https://script.google.com/macros/s/AKfycbwAsGyfA4AlT9fZG8hsGNp2mczYm4-ZCL8ja973HKW1n9MzNEKTRgr7HK7GVm5D0h2Y/exec');

type FormStatus = 'idle' | 'submitting' | 'success' | 'error';

const differences = [
  {
    icon: BriefcaseBusiness,
    title: 'Des managers de terrain',
    text: 'Nous avons dirigé des équipes, des projets, des opérations et des transformations avant de les enseigner.',
  },
  {
    icon: Target,
    title: 'Des situations réelles',
    text: 'Vous travaillez sur vos propres problématiques et repartez avec des actions directement applicables.',
  },
  {
    icon: GraduationCap,
    title: 'Un rendez-vous à J+14',
    text: 'Une heure pour partager les retours d’expérience, lever les blocages et ajuster la mise en œuvre.',
  },
  {
    icon: Globe2,
    title: 'Une vision internationale',
    text: 'France, Europe et international, en français, anglais ou espagnol, en ligne ou en présentiel.',
  },
];

const reviews = [
  {
    quote:
      'We did not touch the software. We focused on another type of touch: the human touch.',
    translation: 'Nous n’avons pas touché au logiciel. Nous avons travaillé un autre type de contact : le contact humain.',
    name: 'Jurjen Julianus',
    role: 'Manager Presales Benelux, CCH Tagetik - Wolters Kluwer',
  },
  {
    quote:
      'His dynamic approach and his capacity to engage all experts in a sales transformation.',
    translation: 'Son approche dynamique et sa capacité à embarquer tous les experts dans une transformation commerciale.',
    name: 'Eric Leger',
    role: 'Associate Partner, KPMG',
  },
  {
    quote:
      'Son regard externe, précis et pragmatique m’a permis de prendre du recul, de poser un cadre clair et d’avancer avec méthode.',
    translation: '',
    name: 'Fanny Kleniec',
    role: 'Business Developer Director, ex-CCH Tagetik',
  },
  {
    quote:
      'Laurent ne se limite pas à un coaching théorique : il comprend les réalités du terrain.',
    translation: '',
    name: 'Badr Chtouki',
    role: 'CEO, Impactera',
  },
];

function App() {
  const getInitialPage = (): Page => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('view') === 'linkedin' || window.location.hash === '#linkedin-insights') {
        return 'linkedin';
      }
    }
    return 'home';
  };

  const [currentPage, setCurrentPage] = useState<Page>(getInitialPage);
  const [contactStatus, setContactStatus] = useState<FormStatus>('idle');
  const [newsletterOpen, setNewsletterOpen] = useState(false);
  const [newsletterStatus, setNewsletterStatus] = useState<FormStatus>('idle');
  const [courseStep, setCourseStep] = useState(0);
  const [activeReview, setActiveReview] = useState(0);
  useEffect(() => {
    if (!newsletterOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setNewsletterOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [newsletterOpen]);

  useEffect(() => {
    if (currentPage !== 'home') return;

    const updateCourseProgress = () => {
      const section = document.getElementById('courses');
      if (!section) return;

      const start = section.offsetTop - 120;
      const end = Math.max(start + 1, section.offsetTop + section.offsetHeight - window.innerHeight + 120);
      const progress = Math.min(1, Math.max(0, (window.scrollY - start) / Math.max(1, end - start)));
      const track = section.querySelector<HTMLElement>('.motion-track');
      const maxOffset = Math.max(0, (track?.clientHeight ?? 276) - 48);
      section.style.setProperty('--motion-offset', `${progress * maxOffset}px`);
      setCourseStep(Math.min(3, Math.floor(progress * 4)));
    };

    updateCourseProgress();
    window.addEventListener('scroll', updateCourseProgress, { passive: true });
    window.addEventListener('resize', updateCourseProgress);
    return () => {
      window.removeEventListener('scroll', updateCourseProgress);
      window.removeEventListener('resize', updateCourseProgress);
    };
  }, [currentPage]);

  useEffect(() => {
    if (currentPage !== 'home' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(
      () => setActiveReview((current) => (current + 1) % reviews.length),
      5200,
    );
    return () => window.clearInterval(timer);
  }, [currentPage]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setContactStatus('submitting');

    try {
      await submitForm({
        type: 'contact',
        name: String(data.get('name') ?? ''),
        email: String(data.get('email') ?? ''),
        service: String(data.get('service') ?? ''),
        message: String(data.get('message') ?? ''),
        website: String(data.get('website') ?? ''),
      });
      form.reset();
      setContactStatus('success');
    } catch {
      setContactStatus('error');
    }
  };

  const handleNewsletterSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setNewsletterStatus('submitting');

    try {
      await submitForm({
        type: 'newsletter',
        email: String(data.get('email') ?? ''),
        website: String(data.get('website') ?? ''),
      });
      form.reset();
      setNewsletterStatus('success');
    } catch {
      setNewsletterStatus('error');
    }
  };

  if (currentPage === 'linkedin') {
    return (
      <div className="min-h-screen bg-white">
        <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />
        <main>
          <LinkedInDashboard />
        </main>
      </div>
    );
  }

  return (
    <div className="site-shell">
      <Navbar currentPage={currentPage} onNavigate={setCurrentPage} />

      <main>
        <section id="intro" className="hero-section">
          <div className="hero-grid">
            <div className="hero-copy">
              <div className="signal-row">
                Conseil · Coaching · Formation
              </div>
              <h1>Faire grandir ceux qui portent vos projets</h1>
              <p className="hero-lead">
                Un parcours de formations-actions en 5 mois : leadership, communication, efficacité, résolution de problèmes et système de management. À suivre en entier ou un mois à la fois.
              </p>
              <div className="hero-promise">
                <strong>On apprend. On applique. On échange. On progresse.</strong>
                <span>
                  Chaque mois, un thème et quatre vendredis : une demi-journée pour poser les bases, des ateliers interactifs sur vos situations réelles, et une heure de suivi à J+14 pour ancrer les acquis.
                </span>
              </div>
              <div className="hero-actions">
                <a href="#services" className="primary-action">
                  Découvrir le parcours
                  <ChevronRight aria-hidden="true" size={18} />
                </a>
                <a href="#formules" className="secondary-action">
                  Choisir ma formule
                  <ChevronRight aria-hidden="true" size={18} />
                </a>
              </div>
              <a href={bookingUrl} target="_blank" rel="noreferrer" className="hero-booking">ou réserver un appel de 30 min</a>
              <div className="hero-signature">
                <strong>Laurent Rousseau &amp; Delphine Bessot</strong>
                <span>France · Espagne · International</span>
              </div>
            </div>
            <figure className="hero-portrait">
              <img src="/acteo-portrait.png" alt="Laurent Rousseau et Delphine Bessot, Acteo Management" />
              <figcaption>Expérience terrain. Regard humain. Résultats mesurables.</figcaption>
            </figure>
          </div>
        </section>

        <section id="difference" className="section-block difference-block">
          <div className="section-heading compact">
            <span className="section-kicker">Pourquoi Acteo</span>
            <h2>Une formation conçue pour être utilisée.</h2>
          </div>
          <div className="difference-grid">
            {differences.map((difference) => (
              <article className="difference-item" key={difference.title}>
                <difference.icon aria-hidden="true" size={23} />
                <h3>{difference.title}</h3>
                <p>{difference.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="services" className="section-block services-block">
          <div className="section-heading">
            <span className="section-kicker">Le parcours</span>
            <h2>5 mois pour faire progresser vos managers et votre organisation.</h2>
            <p className="parcours-introduction">Un thème par mois, dans un ordre qui a du sens : on commence par soi et son équipe, on termine par le système qui apporte la cohésion à l’organisation. Chaque mois peut aussi se suivre seul.</p>
          </div>

          <div className="services-grid" aria-busy="true">
            <p className="programme-loading">Chargement des programmes…</p>
          </div>
          <p className="session-note">
            Prochaine session à partir de février 2027. Groupes de 5 à 10 participants pour garder de vrais échanges.
          </p>
        </section>

        <section id="formules" className="section-block formulas-block" aria-label="Formules" />

        <section className="custom-training-band">
          <div>
            <span className="section-kicker">Formation sur mesure</span>
            <h2>Un autre besoin ?</h2>
            <p>
              Négociation, prise de parole, IA, formation de formateurs… Nous concevons la
              formation-action qui vous correspond.
            </p>
          </div>
          <a href="#contact" className="primary-action">
            Nous consulter
            <ArrowUpRight aria-hidden="true" size={18} />
          </a>
        </section>

        <section id="courses" className="section-block course-band">
          <div className="course-intro">
            <span className="section-kicker">Comment ça marche</span>
            <h2>Chaque mois : comprendre, appliquer, ancrer.</h2>
            <div className="course-motion" aria-label="Méthode Acteo : comprendre, appliquer, ancrer à J+14 et progresser">
              <div className="motion-heading">
                <span>Méthode Acteo</span>
                <strong>De la complexité à l’action</strong>
              </div>
              <div className="motion-flow">
                <span className="motion-track" aria-hidden="true">
                  <i />
                </span>
                {[
                  ['01', 'Comprendre', 'Vendredi 1 · Les bases'],
                  ['02', 'Appliquer', 'Vendredi 2 · Atelier 1'],
                  ['03', 'Ancrer', 'Vendredi 3 · Suivi à J+14'],
                  ['04', 'Progresser', 'Vendredi 4 · Atelier 2'],
                ].map(([number, title, detail], index) => (
                  <div className={`motion-step ${courseStep === index ? 'is-active' : ''}`} key={number}>
                    <b>{number}</b>
                    <div>
                      <strong>{title}</strong>
                      <span>{detail}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="course-list">
            <div>
              <GraduationCap aria-hidden="true" />
              <span className="course-date">Vendredi 1</span>
              <h3>Comprendre</h3>
              <p>Une demi-journée pour acquérir les concepts, les méthodes et les outils à partir de vos situations réelles.</p>
            </div>
            <div>
              <Target aria-hidden="true" />
              <span className="course-date">Vendredi 2</span>
              <h3>Appliquer</h3>
              <p>Un premier atelier pour partager vos essais sur le terrain.</p>
            </div>
            <div>
              <UsersRound aria-hidden="true" />
              <span className="course-date">Vendredi 3 · J+14</span>
              <h3>Ancrer</h3>
              <p>Une heure pour partager vos retours, lever les blocages et consolider les acquis.</p>
            </div>
            <div>
              <ClipboardCheck aria-hidden="true" />
              <span className="course-date">Vendredi 4</span>
              <h3>Progresser</h3>
              <p>Un second atelier pour approfondir, avant le thème suivant.</p>
            </div>
            <p className="course-closing">Comprendre → Appliquer → Ancrer → Progresser</p>
          </div>
        </section>

        <section id="about" className="section-block about-block">
          <div className="about-visual trainer-portraits">
            <figure>
              <img src="/delphine-bessot.jpg" alt="Delphine Bessot" width={1122} height={1402} loading="lazy" />
              <figcaption>Delphine Bessot</figcaption>
            </figure>
            <figure>
              <img src="/laurent-rousseau.jpg" alt="Laurent Rousseau" width={1122} height={1402} loading="lazy" />
              <figcaption>Laurent Rousseau</figcaption>
            </figure>
          </div>
          <div className="about-copy">
            <span className="section-kicker">Les formateurs</span>
            <h2>Deux parcours de dirigeants et consultants. Une même obsession : l’application terrain.</h2>
            <div className="profile-list">
              <article>
                <h3>Delphine Bessot</h3>
                <strong>Organisation · Management transverse · Systèmes de management</strong>
                <p>
                  25 ans d’expérience en entreprise et en conseil. Auditrice de certification QSE
                  en France et à l’international, ancienne COO de start-up, spécialiste des processus et de
                  l’amélioration des organisations.
                </p>
              </article>
              <article>
                <h3>Laurent Rousseau</h3>
                <strong>Vision stratégique · Leadership · Projets complexes</strong>
                <p>
                  20 ans de direction dans l’automobile, ancien Directeur Qualité d’un programme de
                  500 M€. Depuis 10 ans, il accompagne dirigeants et managers vers leurs objectifs. Créateur de la méthode SORAVV, plus de 10 000 problèmes résolus.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section id="reviews" className="section-block reviews-block">
          <div className="section-heading compact">
            <span className="section-kicker">Témoignages</span>
            <h2>Des dirigeants parlent d’impact concret</h2>
          </div>
          <div className="reviews-carousel">
            <div className="reviews-viewport" aria-live="polite">
              <div
                className="reviews-track"
                style={{ transform: `translateX(-${activeReview * 100}%)` }}
              >
                {reviews.map((review, index) => (
                  <figure className="review-card" key={review.name} aria-hidden={activeReview !== index}>
                    <span className="review-number">0{index + 1}</span>
                    <div className="review-quote">
                      <MessageSquareQuote aria-hidden="true" size={28} />
                      <blockquote lang={review.translation ? "en" : "fr"}>{review.quote}</blockquote>
                      {review.translation && <p className="review-translation" lang="fr">« {review.translation} »</p>}
                    </div>
                    <figcaption>
                      <strong>{review.name}</strong>
                      <span>{review.role}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
            <div className="review-controls">
              <div className="review-dots" aria-label="Choisir un témoignage">
                {reviews.map((review, index) => (
                  <button
                    type="button"
                    className={activeReview === index ? 'is-active' : ''}
                    onClick={() => setActiveReview(index)}
                    aria-label={`Témoignage de ${review.name}`}
                    aria-pressed={activeReview === index}
                    key={review.name}
                  />
                ))}
              </div>
              <div className="review-arrows">
                <button
                  type="button"
                  onClick={() => setActiveReview((activeReview - 1 + reviews.length) % reviews.length)}
                  aria-label="Témoignage précédent"
                >
                  <ArrowLeft aria-hidden="true" size={19} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveReview((activeReview + 1) % reviews.length)}
                  aria-label="Témoignage suivant"
                >
                  <ArrowRight aria-hidden="true" size={19} />
                </button>
              </div>
            </div>
          </div>
        </section>

        <section className="belief-band" aria-label="La promesse Acteo">
          <p>Une formation ne devrait pas se terminer par « Merci, au revoir ».</p>
          <h2>Chez Acteo, la formation se termine quand vous avez commencé à l’utiliser.</h2>
          <span>Formation → application terrain → retour d’expérience à J+14</span>
        </section>

        <section id="contact" className="section-block contact-block">
          <div className="contact-copy">
            <span className="section-kicker">Contact</span>
            <h2>Un besoin, une équipe, un challenge ?</h2>
            <p>
              Décrivez-nous la situation en quelques lignes. Nous vous aidons à choisir la bonne formule : un mois à la carte, le parcours complet ou un accompagnement sur mesure.
            </p>
            <div className="contact-stat">
              <BarChart3 aria-hidden="true" />
              <span>Une première réponse concrète, sans formulaire à rallonge.</span>
            </div>
          </div>

          <form className="lead-form" onSubmit={handleSubmit}>
            <label className="form-honeypot" aria-hidden="true">
              Site web
              <input name="website" type="text" tabIndex={-1} autoComplete="off" />
            </label>
            <label>
              Nom
              <input name="name" type="text" placeholder="Votre nom" required />
            </label>
            <label>
              Email
              <input name="email" type="email" placeholder="vous@entreprise.com" required />
            </label>
            <label>
              Ce qui m’intéresse
              <select name="service" defaultValue="Je ne sais pas encore">
                <option>Un mois à la carte</option>
                <option>Formule Essentiel</option>
                <option>Formule Accompagné</option>
                <option>Formule Équipe</option>
                <option>Formation sur mesure</option>
                <option>Je ne sais pas encore</option>
              </select>
            </label>
            <label>
              Message
              <textarea
                name="message"
                placeholder="Contexte, objectifs, équipe concernée, timing..."
                rows={5}
                required
              />
            </label>
            <button type="submit" disabled={contactStatus === 'submitting'}>
              {contactStatus === 'submitting' ? 'Envoi en cours…' : 'Échanger sur mon besoin'}
              <ArrowUpRight aria-hidden="true" size={18} />
            </button>
            {contactStatus === 'success' && (
              <p className="form-success" role="status">
                Merci. Votre demande a bien été envoyée. Nous revenons vers vous rapidement.
              </p>
            )}
            {contactStatus === 'error' && (
              <p className="form-error" role="alert">
                L’envoi n’a pas abouti. Réessayez ou écrivez-nous à d.bessot@acteomanagement.com.
              </p>
            )}
          </form>
        </section>
      </main>

      <Footer onNavigate={setCurrentPage} />

      {newsletterOpen && (
        <div
          className="newsletter-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.currentTarget === event.target) setNewsletterOpen(false);
          }}
        >
          <section
            className="newsletter-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="newsletter-title"
          >
            <button
              type="button"
              className="newsletter-close"
              onClick={() => setNewsletterOpen(false)}
              aria-label="Fermer"
            >
              <X aria-hidden="true" size={20} />
            </button>
            <div className="newsletter-mark">
              <Mail aria-hidden="true" size={22} />
            </div>
            <span className="section-kicker">Le brief Acteo</span>
            <h2 id="newsletter-title">Une idée terrain. Une décision plus claire.</h2>
            <p>
              Chaque mois, un point de vue court sur le leadership, la performance et la
              transformation des organisations. Sans bruit, sans théorie inutile.
            </p>
            {newsletterStatus === 'success' ? (
              <div className="newsletter-success" role="status">
                <CheckCircle2 aria-hidden="true" size={22} />
                <div>
                  <strong>Merci pour votre inscription.</strong>
                  <span>Le prochain brief arrive bientôt dans votre boîte mail.</span>
                </div>
              </div>
            ) : (
              <form className="newsletter-form" onSubmit={handleNewsletterSubmit}>
                <input
                  className="form-honeypot"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                />
                <label htmlFor="newsletter-email">Email professionnel</label>
                <div>
                  <input
                    id="newsletter-email"
                    name="email"
                    type="email"
                    placeholder="vous@entreprise.com"
                    autoComplete="email"
                    required
                    autoFocus
                  />
                  <button type="submit" disabled={newsletterStatus === 'submitting'}>
                    {newsletterStatus === 'submitting' ? 'Inscription…' : 'S’inscrire'}
                    <ArrowUpRight aria-hidden="true" size={18} />
                  </button>
                </div>
                <small>Un email par mois. Désinscription en un clic.</small>
                {newsletterStatus === 'error' && (
                  <p className="form-error" role="alert">
                    L’inscription n’a pas abouti. Vérifiez votre adresse et réessayez.
                  </p>
                )}
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
