const interests = ['Un mois à la carte', 'Formule Essentiel', 'Formule Accompagné', 'Formule Équipe', 'Formation sur mesure', 'Je ne sais pas encore'];
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

export function chooseFormula(formula, month = '') {
  const form = document.querySelector('#contact form');
  const select = form?.querySelector('[name="service"]');
  if (select) {
    select.value = formula;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }
  const message = form?.querySelector('[name="message"]');
  if (message && (!message.value || message.value === message.dataset.formulaDraft)) {
    const draft = month
      ? `Bonjour, je souhaite suivre le mois « ${month} » à la carte. Pouvez-vous m’indiquer les tarifs et les prochaines disponibilités ?`
      : `Bonjour, je suis intéressé(e) par ${formula === 'Formule Équipe' ? 'la formule Équipe pour mon entreprise' : formula === 'Formation sur mesure' ? 'une formation sur mesure' : `la ${formula.replace('Formule ', 'formule ')} du parcours complet`}. Pouvez-vous m’indiquer les tarifs et les prochaines disponibilités ?`;
    message.value = draft;
    message.dataset.formulaDraft = draft;
    message.dispatchEvent(new Event('input', { bubbles: true }));
  }
  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => form?.querySelector('[name="name"]')?.focus({ preventScroll: true }), 350);
}

const formulas = [
  { name: 'À la carte', audience: 'Celui qui veut travailler un seul thème', included: 'Un mois au choix : la demi-journée de bases, les 2 ateliers et le suivi à J+14.', format: 'Visio, en groupe, le vendredi.', label: 'Choisir mon mois', interest: 'Un mois à la carte' },
  { name: 'Essentiel', audience: 'Le manager qui veut suivre tout le parcours', included: 'Les 5 mois du parcours : toutes les sessions et tous les suivis.', format: 'Visio, en groupe, le vendredi.', label: 'Je m’abonne', interest: 'Formule Essentiel' },
  { name: 'Accompagné', audience: 'Le manager qui veut un regard personnel sur ses situations', included: 'Tout Essentiel + une séance de coaching individuel par mois.', format: 'Visio, en groupe, le vendredi + coaching individuel.', label: 'Je m’abonne', interest: 'Formule Accompagné', recommended: true },
  { name: 'Équipe', audience: 'L’entreprise qui forme un groupe de managers', included: 'Le parcours ou un mois en intra, adapté à vos sujets, avec accompagnement collectif.', format: 'Visio ou présentiel, votre équipe uniquement.', label: 'Nous consulter', interest: 'Formule Équipe' },
];

function mountFormulas() {
  const main = document.querySelector('main');
  const services = document.getElementById('services');
  if (!main || !services) return;
  let section = document.getElementById('formules');
  if (!section) { section = el('section', 'section-block formulas-block'); section.id = 'formules'; services.after(section); }
  if (!section.dataset.formulasReady) {
    section.dataset.formulasReady = 'true';
    const heading = el('div', 'section-heading');
    heading.append(el('span', 'section-kicker', 'Formules'), el('h2', '', 'Choisissez votre façon d’avancer.'), el('p', 'parcours-introduction', 'Suivez le parcours complet, ou seulement le mois qui répond à votre besoin du moment.'));
    const grid = el('div', 'formulas-grid');
    formulas.forEach(plan => {
      const card = el('article', `formula-card${plan.recommended ? ' formula-recommended' : ''}`);
      const badge = el('span', 'formula-badge', plan.recommended ? 'Recommandé' : '');
      const details = el('dl', 'formula-details');
      [['Inclus', plan.included], ['Format', plan.format]].forEach(([label, value]) => { const pair = el('div'); pair.append(el('dt', '', label), el('dd', '', value)); details.append(pair); });
      const button = el('button', 'formula-action', plan.label); button.type = 'button';
      button.setAttribute('aria-label', `${plan.label} — ${plan.name}`);
      button.addEventListener('click', () => {
        if (plan.interest === 'Un mois à la carte') document.getElementById('services')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else chooseFormula(plan.interest);
      });
      card.append(badge, el('h3', '', plan.name), el('p', 'formula-audience', plan.audience), details, el('p', 'formula-price', plan.name === 'Équipe' ? 'Sur devis' : 'Tarifs sur demande'), button);
      grid.append(card);
    });
    section.replaceChildren(heading, grid, el('p', 'formula-note', 'Les tarifs, les conditions d’inscription et les prochaines disponibilités vous seront précisés lors de notre échange.'));
  }
  const custom = document.querySelector('.custom-training-band');
  if (custom && section.nextElementSibling !== custom) section.after(custom);
}

function fourFridays(services) {
  if (services.querySelector('.fridays-panel')) return;
  const panel = el('div', 'fridays-panel');
  panel.append(el('p', 'section-kicker', 'Le rythme du parcours'), el('h3', '', 'Chaque mois, quatre vendredis.'));
  const list = el('ol', 'fridays-grid');
  [
    ['Vendredi 1', 'Les bases', 'Une demi-journée, de 9h00 à 12h30, pour acquérir les concepts, les méthodes et les outils.'],
    ['Vendredi 2', 'Atelier 1', 'Une heure d’échange sur un thème précis, à partir de vos cas.'],
    ['Vendredi 3 · J+14', 'Le suivi', 'Une heure pour faire le point sur l’application terrain, lever les blocages et ajuster.'],
    ['Vendredi 4', 'Atelier 2', 'Une heure pour approfondir un second thème et préparer la suite.'],
  ].forEach(([date, title, copy]) => { const row = el('li'); row.append(el('span', 'friday-label', date), el('h4', '', title), el('p', '', copy)); list.append(row); });
  panel.append(list, el('p', 'fridays-note', 'Toutes les sessions ont lieu en visio.'));
  const note = services.querySelector('.session-note');
  if (note) note.before(panel); else services.append(panel);
}

function setText(selector, text) {
  const node = document.querySelector(selector);
  if (node && node.textContent !== text) node.textContent = text;
}

function updateCopy() {
  const hero = document.querySelector('.hero-copy');
  if (hero && !hero.dataset.parcoursReady) {
    hero.dataset.parcoursReady = 'true';
    setText('.hero-lead', 'Un parcours de formations-actions en 5 mois : leadership, communication, efficacité, résolution de problèmes et système de management. À suivre en entier ou un mois à la fois.');
    setText('.hero-promise span', 'Chaque mois, un thème et quatre vendredis : une demi-journée pour poser les bases, des ateliers interactifs sur vos situations réelles, et une heure de suivi à J+14 pour ancrer les acquis.');
    const actions = hero.querySelector('.hero-actions');
    if (actions) {
      const first = el('a', 'primary-action', 'Découvrir le parcours →'); first.href = '#services';
      const second = el('a', 'secondary-action', 'Choisir ma formule →'); second.href = '#formules';
      actions.replaceChildren(first, second);
    }
    if (!hero.querySelector('.hero-booking')) {
      const booking = el('a', 'hero-booking', 'ou réserver un appel de 30 min'); booking.href = 'https://laurentrousseau.youcanbook.me'; booking.target = '_blank'; booking.rel = 'noreferrer';
      actions?.after(booking);
    }
  }
  const services = document.getElementById('services');
  if (services && !services.dataset.parcoursReady) {
    services.dataset.parcoursReady = 'true';
    setText('#services .section-kicker', 'Le parcours');
    setText('#services .section-heading h2', '5 mois pour faire progresser vos managers et votre organisation.');
    const heading = services.querySelector('.section-heading');
    if (!heading.querySelector('.parcours-introduction')) heading.append(el('p', 'parcours-introduction', 'Un thème par mois, dans un ordre qui a du sens : on commence par soi et son équipe, on termine par le système qui apporte la cohésion à l’organisation. Chaque mois peut aussi se suivre seul.'));
    setText('#services .session-note', 'Prochaine promotion : dates à confirmer. Groupes de 5 à 10 participants pour garder de vrais échanges.');
    fourFridays(services);
  }
  setText('#courses .course-intro > h2', 'Chaque mois : comprendre, appliquer, ancrer.');
  document.querySelectorAll('#about .profile-list article').forEach((node, index) => {
    if (node.dataset.parcoursReady) return;
    node.dataset.parcoursReady = 'true';
    if (index === 0) {
      node.querySelector('strong').textContent = 'Organisation · Management transverse · Systèmes de management';
      node.querySelector('p').textContent = '25 ans d’expérience en entreprise et en conseil. Auditrice de certification QSE en France et à l’international, ancienne COO de start-up, spécialiste des processus et de l’amélioration des organisations.';
    } else {
      node.querySelector('p').textContent = '20 ans de direction dans l’automobile, ancien Directeur Qualité d’un programme de 500 M€. Depuis 10 ans, il accompagne dirigeants et managers vers leurs objectifs. Créateur de la méthode SORAVV, plus de 10 000 problèmes résolus.';
    }
  });
  document.querySelectorAll('.review-card').forEach(card => {
    if (card.querySelector('.review-translation')) return;
    const name = card.querySelector('figcaption strong')?.textContent;
    const translation = name === 'Jurjen Julianus' ? 'Nous n’avons pas touché au logiciel. Nous avons travaillé un autre type de contact : le contact humain.' : name === 'Eric Leger' ? 'Son approche dynamique et sa capacité à embarquer tous les experts dans une transformation commerciale.' : '';
    if (translation) { const p = el('p', 'review-translation', `« ${translation} »`); p.lang = 'fr'; card.querySelector('.review-quote').append(p); card.querySelector('blockquote').lang = 'en'; }
  });
  setText('#contact .contact-copy > p', 'Décrivez-nous la situation en quelques lignes. Nous vous aidons à choisir la bonne formule : un mois à la carte, le parcours complet ou un accompagnement sur mesure.');
  const select = document.querySelector('#contact select[name="service"]');
  if (select && !select.dataset.parcoursReady) {
    select.dataset.parcoursReady = 'true';
    const old = select.value;
    select.replaceChildren(...interests.map(text => { const option = el('option', '', text); option.value = text; option.defaultSelected = text === 'Je ne sais pas encore'; return option; }));
    select.value = interests.includes(old) ? old : 'Je ne sais pas encore';
    const label = select.closest('label');
    const textNode = [...label.childNodes].find(n => n.nodeType === Node.TEXT_NODE);
    if (textNode) textNode.nodeValue = 'Ce qui m’intéresse';
  }
  document.querySelectorAll('.nav-links, .mobile-menu').forEach(nav => {
    if (nav.dataset.parcoursReady) return;
    nav.dataset.parcoursReady = 'true';
    const parcours = nav.querySelector('a[href="#services"]'); if (parcours) parcours.textContent = 'Le parcours';
    if (!nav.querySelector('a[href="#formules"]')) { const link = el('a', '', 'Formules'); link.href = '#formules'; link.addEventListener('click', () => { if (nav.classList.contains('mobile-menu')) document.querySelector('.mobile-menu-button')?.click(); }); parcours?.after(link); }
  });
  setText('.footer-brand > p', 'Un parcours de formations-actions pour transformer les acquis en résultats concrets, sur le terrain.');
  const footer = document.querySelector('.footer-contact');
  if (footer && !footer.querySelector('a[href="mailto:laurent@acteomanagement.com"]')) {
    const first = footer.querySelector('a[href^="mailto:"]');
    const link = el('a', '', 'laurent@acteomanagement.com'); link.href = 'mailto:laurent@acteomanagement.com';
    if (first?.querySelector('svg')) link.prepend(first.querySelector('svg').cloneNode(true));
    first?.after(link);
  }
  const links = document.querySelector('.footer-links');
  if (links && !links.dataset.parcoursReady) {
    links.dataset.parcoursReady = 'true';
    const first = links.querySelector('a[href="#services"]'); if (first) first.textContent = 'Le parcours';
    if (!links.querySelector('a[href="#formules"]')) { const link = el('a', '', 'Formules'); link.href = '#formules'; first?.after(link); }
  }
  mountFormulas();
  const customAction = document.querySelector('.custom-training-band .primary-action');
  if (customAction && !customAction.dataset.parcoursReady) {
    customAction.dataset.parcoursReady = 'true';
    customAction.addEventListener('click', event => { event.preventDefault(); chooseFormula('Formation sur mesure'); });
  }
}

updateCopy();
new MutationObserver(updateCopy).observe(document.documentElement, { childList: true, subtree: true });
