import { withBasePath } from '@/lib/basePath';

export interface NavItem {
  code: string;
  label: string;
  href: string;
  routeMatch: string;
}

export interface RoadmapStep {
  id: string;
  code: string;
  weekLabel: string;
  datePlaceholder: string;
  title: string;
  subtitle: string;
  deliverable: string;
  checkpoints: string[];
  accent: 'lime' | 'orange';
}

export interface MentorItem {
  id: string;
  name: string;
  role: string;
  company: string;
  domain: 'Engineering' | 'Product' | 'Startup & VC' | 'Business';
  quote: string;
  photoSrc: string | null;
  photoLabel: string;
}

export interface PartnerItem {
  id: string;
  name: string;
  tier: 'Main' | 'Tech' | 'Instituțional' | 'Media';
  logoSrc: string | null;
}

export interface ProjectItem {
  id: string;
  title: string;
  team: string;
  edition: string;
  domain: string;
  summary: string;
  screenshotSrc: string | null;
  screenshotLabel: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: 'Management' | 'Corporate' | 'PR & Marketing' | 'Tech & Design';
  linkedin: string;
  photoSrc: string | null;
  photoLabel: string;
}

export interface CommunityPhoto {
  id: string;
  caption: string;
  category: 'WORKSHOP' | 'MENTORAT' | 'DEMO DAY' | 'COMUNITATE';
  imageSrc: string | null;
  placeholder: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const siteContent = {
  brand: {
    name: 'Business Tech Academy',
    shortName: 'BTA',
    tagline: "< LET'S DEBUG THE FUTURE >",
    editionTag: 'EDIȚIA [2026]',
    editionMeta: '3 SĂPTĂMÂNI · GRATUIT · BUCUREȘTI / HYBRID',
    vipName: 'VIP România',
    vipUrl: 'https://vipromania.ro/',
    vipCredit: 'Un proiect Voluntari pentru Idei și Proiecte (VIP România)',
  },

  tally: {
    /**
     * Setează aici ID-ul formularului tău Tally (ex: "wL2a8p" din https://tally.so/r/wL2a8p).
     * Cât timp este gol (`""`), toate CTA-urile navighează la `/inscriere` unde se afișează
     * preview-ul interactiv pregătit pentru Tally. Când completezi ID-ul, CTA-urile deschid
     * instant popup-ul oficial Tally, iar `/inscriere` încarcă iframe-ul live Tally.
     */
    formId: '',
    popupWidth: 640,
  },

  assets: {
    models: {
      glassSphere: withBasePath('/models/glass-swirl-sphere-meshopt.glb'),
      chromeRings: withBasePath('/models/chrome-rings-assembly-meshopt.glb'),
      glassPrism: withBasePath('/models/glass-prism-cluster-meshopt.glb'),
      neonRing: withBasePath('/models/neon-orbit-ring-meshopt.glb'),
    },
    logos: {
      carbonFull: withBasePath('/brand/bta-logo-bej-lime.png'),
      navyFull: withBasePath('/brand/bta-logo-alb-lime.png'),
      creamFull: withBasePath('/brand/bta-logo-grafit-orange.png'),
      accentSimple: withBasePath('/brand/bta-simple-grafit.png'),
      markLime: withBasePath('/brand/bta-mark-lime.png'),
      markOrange: withBasePath('/brand/bta-mark-orange.png'),
      favicon: withBasePath('/brand/bta-favicon.png'),
    },
    objects3dPreviews: {
      glassOrb: withBasePath('/brand/objects-3d/glass-orb.png'),
      chromeRings: withBasePath('/brand/objects-3d/chrome-rings.png'),
      glassPrism: withBasePath('/brand/objects-3d/glass-prism.png'),
      neonRing: withBasePath('/brand/objects-3d/neon-ring.png'),
    },
  },

  navigation: [
    { code: '01', label: 'Acasă', href: '/', routeMatch: '/' },
    { code: '02', label: 'Despre', href: '/despre', routeMatch: '/despre' },
    { code: '03', label: 'Mentori', href: '/mentori', routeMatch: '/mentori' },
    { code: '04', label: 'Echipă', href: '/echipa', routeMatch: '/echipa' },
    { code: '05', label: 'Contact', href: '/contact', routeMatch: '/contact' },
  ] satisfies NavItem[],

  home: {
    hero: {
      eyebrow: '>_ 3 săptămâni · Gratuit · Ediția [2026]',
      // Giant headline rendered behind the refractive 3D Glass Swirl Sphere (Design World FBO)
      canvasHeadline: ['AI COD.', 'ÎȚI LIPSEȘTE', 'BUSINESSUL.'],
      srHeadline: 'Ai cod. Îți lipsește businessul.',
      subtitle:
        'Business Tech Academy este programul gratuit care pregătește, în 3 săptămâni, studenții pasionați de tehnologie să fie fondatori.',
      primaryCta: 'Înscrie-te',
      secondaryCta: 'Vezi programul',
      dragHint: 'Trage sfera 3D pentru refracție live',
      telemetryLeft: '>_ NEXT MILESTONE',
      telemetryValue: 'ÎNSCRIERI · [DD LUNA 2026]',
      metaItems: [
        { label: '>_ durată', value: '3 săptămâni' },
        { label: '>_ cost', value: '0 RON · Gratuit' },
        { label: '>_ pentru cine', value: 'Studenți cu profil tehnic' },
      ],
    },

    overview: {
      eyebrow: '>_ promisiunea noastră',
      stripWord: 'DE LA COD LA BUSINESS',
      lead: 'Scopul Business Tech Academy este de a le oferi studenților cu background tehnic o perspectivă nouă asupra propriului viitor profesional.',
      colLeft:
        'BTA le arată că aceleași competențe tehnice care par amenințate pot deveni fundația propriului business.',
      colRight:
        'Prin echipă, mentorat, business aplicat și conexiuni cu industria, proiectul transformă antreprenoriatul dintr-o idee abstractă și riscantă într-un traseu concret și accesibil.',
      ctaLabel: 'Descoperă misiunea & FAQ',
      ctaHref: '/despre',
    },

    program: {
      eyebrow: '>_ cum funcționează',
      stripWord: '3 SĂPTĂMÂNI. APLICAT.',
      subtitle:
        'Fără cursuri teoretice interminabile. Lucrezi în echipă pe o problemă reală, validezi cu oameni reali și urci pe scenă la Demo Day.',
      cards: {
        weeks: {
          tag: '>_ format',
          title: '3 SĂPTĂMÂNI',
          body: 'De la o problemă reală la un demo funcțional, în etape scurte și concrete.',
          pills: ['01 PROBLEMĂ', '02 MVP', '03 VALIDARE', '04 DEMO DAY'],
        },
        team: {
          tag: '>_ construcție & 3D crom',
          meta: 'SCRUB / HOVER 3D',
          title: 'ECHIPĂ & PRODUS',
          body: 'Îți testezi ideea cu oameni reali, înainte să scrii tot codul. Construiești cot la cot cu colegi complementari.',
          // Ovra Section 3 style 100ms staggered technical bullets
          specs: [
            'Echipe mixte tech + produs',
            'Validare directă pe piață',
            'Prototip funcțional (MVP)',
            'Model de business & pricing',
            'Feedback 1-la-1 cu fondatori',
            'Prezentare live pe scenă',
          ],
        },
        free: {
          tag: '>_ accesibilitate',
          title: 'GRATUIT',
          body: 'Zero taxe de participare. Doar curiozitate, inițiativă și curajul de a construi.',
          tickFrom: 999,
          tickTo: 0,
          unit: 'RON',
        },
        mentorship: {
          tag: '>_ industrie',
          title: 'MENTORAT REAL',
          body: 'Oameni care au construit produse și startup-uri te ajută să iei decizii bazate pe date, nu pe presupuneri.',
        },
      },
    },

    roadmap: {
      eyebrow: '>_ bta timeline',
      stripWord: 'TRASEUL TĂU',
      subtitle:
        'Derulează pentru a parcurge cele 5 etape ale ediției [2026], de la aplicare până la Demo Day.',
      /** Setează un ISO valid (ex: "2026-04-20T23:59:59+03:00") pentru countdown live */
      deadlineISO: '',
      deadlinePlaceholder: 'TERMEN LIMITĂ · [DD LUNA 2026]',
      steps: [
        {
          id: 'inscrieri',
          code: '00',
          weekLabel: 'ÎNSCRIERI',
          datePlaceholder: '[DD – DD LUNA]',
          title: 'APLICI ÎN 3 MINUTE',
          subtitle:
            'Completezi formularul Tally. Poți veni cu o idee deja conturată sau doar cu dorința de a construi alături de o echipă tehnică.',
          deliverable: 'Aplicație Tally confirmată + selecție cohortă',
          checkpoints: [
            'Formular rapid prin Tally (fără CV kilometric)',
            'Scurtă discuție de cunoaștere cu echipa BTA',
            'Confirmarea locului în ediția [2026]',
          ],
          accent: 'lime',
        },
        {
          id: 'saptamana-1',
          code: 'S01',
          weekLabel: 'SĂPTĂMÂNA 1',
          datePlaceholder: '[DD – DD LUNA]',
          title: 'PROBLEMĂ & ECHIPĂ',
          subtitle:
            'Îți găsești echipa, alegi o problemă care chiar merită rezolvată și vorbești cu primii utilizatori reali înainte de a scrie cod.',
          deliverable: 'Problem Statement validat + echipă formată',
          checkpoints: [
            'Workshop aplicat de Problem Discovery & ideare',
            'Matchmaking și definirea rolurilor în echipă',
            'Primele 5+ interviuri rapide cu potențiali clienți',
          ],
          accent: 'lime',
        },
        {
          id: 'saptamana-2',
          code: 'S02',
          weekLabel: 'SĂPTĂMÂNA 2',
          datePlaceholder: '[DD – DD LUNA]',
          title: 'MVP & BUSINESS',
          subtitle:
            'Transformi ipotezele într-un prototip funcțional și lucrezi 1-la-1 cu mentori din industrie pe modelul de business și preț.',
          deliverable: 'Prototip funcțional (MVP) + Business Model Canvas',
          checkpoints: [
            'Sprint tehnic pentru versiunea demo a produsului',
            'Sesiuni 1-la-1 de mentorat pe produs & monetizare',
            'Iterații directe pe baza feedback-ului din piață',
          ],
          accent: 'lime',
        },
        {
          id: 'saptamana-3',
          code: 'S03',
          weekLabel: 'SĂPTĂMÂNA 3',
          datePlaceholder: '[DD – DD LUNA]',
          title: 'VALIDARE & PITCH',
          subtitle:
            'Rafinezi produsul, pui cifrele în ordine și pregătești un pitch scurt, clar și convingător pentru juriu.',
          deliverable: 'Pitch Deck final + Demo pregătit pentru scenă',
          checkpoints: [
            'Testare live și rafinarea metricilor de produs',
            'Atelier de storytelling și structurare pitch deck',
            'Simulare de prezentare și Q&A cu mentorii BTA',
          ],
          accent: 'lime',
        },
        {
          id: 'demo-day',
          code: 'DEMO',
          weekLabel: 'DEMO DAY',
          datePlaceholder: '[DD LUNA]',
          title: 'ARATĂ UN DEMO LIVE',
          subtitle:
            'Prezinți produsul pe scenă în fața fondatorilor, partenerilor și comunității VIP România, și primești feedback real.',
          deliverable: 'Live Pitch & Demo + acces în comunitatea de alumni',
          checkpoints: [
            'Demonstrație live în fața juriului și invitaților',
            'Networking direct cu fondatori, mentori și parteneri',
            'Acces continuu în comunitatea de alumni BTA',
          ],
          accent: 'orange',
        },
      ] satisfies RoadmapStep[],
    },

    mentorsPreview: {
      eyebrow: '>_ mentori & invitați',
      stripWord: 'OAMENI DIN INDUSTRIE',
      subtitle:
        'Fondatori, ingineri și lideri de produs care vin să lucreze aplicat alături de echipele BTA.',
      ctaLabel: 'Vezi toți mentorii & proiectele',
      ctaHref: '/mentori',
    },

    partnersPreview: {
      eyebrow: '>_ parteneri',
      title: 'SUSȚINUT DE ECOSISTEM',
    },

    closingCta: {
      eyebrow: '>_ înscrieri ediția [2026]',
      stripWord: 'SCRII COD? FĂ-L BUSINESS.',
      tickPrefix: 'Participare gratuită:',
      tickFrom: 999,
      tickTo: 0,
      tickUnit: 'RON',
      deadlineLine: 'Înscrie-te până pe [DD LUNA 2026]. E gratuit.',
      ctaLabel: 'Înscrie-te prin Tally',
    },
  },

  despre: {
    eyebrow: '>_ despre business tech academy',
    title: 'UN TRASEU CONCRET PENTRU VIITORII FONDATORI',
    subtitle:
      'Business Tech Academy este proiectul VIP România care aduce împreună studenții pasionați de tehnologie, mentorii din industrie și disciplina antreprenoriatului aplicat.',
    mission: {
      tag: '>_ misiunea',
      title: 'MISIUNEA',
      body: 'Sprijinirea studenților cu profil tehnic în a-și construi propriile afaceri.',
    },
    vision: {
      tag: '>_ viziunea',
      title: 'VIZIUNEA',
      body: 'Credem în puterea noii generații de a schimba lumea și credem că tehnologia este un punct cheie al inovației de astăzi.',
    },
    valuesTag: '>_ șapte valori',
    valuesList: [
      'PROFESIONALISM',
      'INIȚIATIVĂ',
      'SPIRIT DE ECHIPĂ',
      'CURAJ',
      'CURIOZITATE',
      'IMPACT',
      'COMUNITATE',
    ],
    archetypesTag: '>_ identitatea noastră',
    archetypesTitle: 'TREI ARHETIPURI, UN SINGUR BRAND',
    archetypes: [
      {
        id: 'magicianul',
        name: 'MAGICIANUL',
        promise: 'Transformarea. Faci imposibilul să pară posibil.',
        tone: 'Vizionar, inspirațional, cu un strop de „wow”.',
        goal: 'Să facă visurile realitate și să schimbe felul în care văd oamenii lumea.',
        familyLabel: '>_ sticlă · transformare & claritate',
      },
      {
        id: 'inteleptul',
        name: 'ÎNȚELEPTUL',
        promise: 'Cunoaștere, adevăr și înțelegere profundă.',
        tone: 'Calm, sigur pe informație, bazat pe date și experiență.',
        goal: 'Să ajute oamenii să ia decizii informate.',
        familyLabel: '>_ sticlă · date reale & perspectivă',
      },
      {
        id: 'creatorul',
        name: 'CREATORUL',
        promise: 'Construiești ceva nou, cu valoare și cu amprenta ta.',
        tone: 'Imaginativ, expresiv. Încurajează originalitatea și experimentul.',
        goal: 'Să dea formă propriei viziuni.',
        familyLabel: '>_ crom · construcție & proces',
      },
    ],
    faqTag: '>_ întrebări frecvente',
    faqTitle: 'CE MERITĂ SĂ ȘTII ÎNAINTE SĂ APLICI',
    faqs: [
      {
        id: 'faq-1',
        question: 'Trebuie să am deja o idee de startup ca să mă înscriu?',
        answer:
          'Nu. Poți veni fie cu o idee pe care vrei să o testezi, fie fără idee — în prima săptămână trecem printr-un workshop de Problem Discovery și formăm echipe în jurul problemelor reale identificate.',
      },
      {
        id: 'faq-2',
        question: 'Trebuie să mă înscriu deja cu o echipă?',
        answer:
          'Nu este obligatoriu. Majoritatea participanților aplică individual și își formează echipa în cadrul sesiunii de matchmaking din Săptămâna 1.',
      },
      {
        id: 'faq-3',
        question: 'Cât costă participarea la Business Tech Academy?',
        answer:
          'Participarea este 100% gratuită (0 RON). Programul este organizat pro bono de studenții voluntari din VIP România împreună cu partenerii din industrie.',
      },
      {
        id: 'faq-4',
        question: 'Ce profil trebuie să am ca să particip?',
        answer:
          'Programul este construit în special pentru studenți cu background tehnic (informatică, automatică, calculatoare, electronică, inginerie, design/produs) care vor să înțeleagă partea de business din spatele produselor tech.',
      },
      {
        id: 'faq-5',
        question: 'Cum se desfășoară sesiunile și cât timp necesită?',
        answer:
          'Programul durează 3 săptămâni cu workshop-uri aplicate seara / în weekend și sesiuni flexibile de mentorat, astfel încât să îl poți combina fără probleme cu facultatea.',
      },
    ] satisfies FaqItem[],
  },

  mentors: [
    {
      id: 'm1',
      name: '[Nume Mentor 01]',
      role: 'Co-Founder & CTO',
      company: '[Companie Tech]',
      domain: 'Engineering',
      quote: 'Cel mai bun cod rezolvă o problemă pentru care oamenii chiar ar plăti.',
      photoSrc: null,
      photoLabel: '[FOTO MENTOR 01]',
    },
    {
      id: 'm2',
      name: '[Nume Mentor 02]',
      role: 'Head of Product',
      company: '[Startup / Scaleup]',
      domain: 'Product',
      quote: 'Zeci de interviuri scurte cu utilizatori salvează luni de development inutil.',
      photoSrc: null,
      photoLabel: '[FOTO MENTOR 02]',
    },
    {
      id: 'm3',
      name: '[Nume Mentor 03]',
      role: 'Partner / Investor',
      company: '[VC Fund]',
      domain: 'Startup & VC',
      quote: 'Căutăm echipe tehnice care execută rapid și ascultă piața fără orgoliu.',
      photoSrc: null,
      photoLabel: '[FOTO MENTOR 03]',
    },
    {
      id: 'm4',
      name: '[Nume Mentor 04]',
      role: 'Founder & CEO',
      company: '[Companie SaaS]',
      domain: 'Business',
      quote: 'Nu ai nevoie de un produs perfect ca să vinzi prima versiune — ai nevoie de claritate.',
      photoSrc: null,
      photoLabel: '[FOTO MENTOR 04]',
    },
    {
      id: 'm5',
      name: '[Nume Mentor 05]',
      role: 'Staff Engineer',
      company: '[Companie Globală]',
      domain: 'Engineering',
      quote: 'Arhitectura simplă și livrarea rapidă bat mereu over-engineering-ul la început.',
      photoSrc: null,
      photoLabel: '[FOTO MENTOR 05]',
    },
    {
      id: 'm6',
      name: '[Nume Mentor 06]',
      role: 'Growth & Go-to-Market',
      company: '[Startup Tech]',
      domain: 'Business',
      quote: 'Distribuția începe din prima săptămână, nu după ce ai terminat aplicația.',
      photoSrc: null,
      photoLabel: '[FOTO MENTOR 06]',
    },
  ] satisfies MentorItem[],

  projects: [
    {
      id: 'p1',
      title: '[PROIECT DEMO 01]',
      team: 'Echipa [Nume 01]',
      edition: 'EDIȚIA [AN]',
      domain: 'AI / DevTools',
      summary:
        'Prototip funcțional construit în 3 săptămâni: de la problema descoperită în campus la primii 20 de testeri activi.',
      screenshotSrc: null,
      screenshotLabel: '[CAPTURĂ PROIECT 01]',
    },
    {
      id: 'p2',
      title: '[PROIECT DEMO 02]',
      team: 'Echipa [Nume 02]',
      edition: 'EDIȚIA [AN]',
      domain: 'FinTech / B2B',
      summary:
        'Automatizare pentru IMM-uri validată prin interviuri directe și prezentată live cu demo funcțional la Demo Day.',
      screenshotSrc: null,
      screenshotLabel: '[CAPTURĂ PROIECT 02]',
    },
    {
      id: 'p3',
      title: '[PROIECT DEMO 03]',
      team: 'Echipa [Nume 03]',
      edition: 'EDIȚIA [AN]',
      domain: 'HealthTech',
      summary:
        'Aplicație mobilă cu arhitectură ușoară și model de abonament testat alături de mentorii de produs.',
      screenshotSrc: null,
      screenshotLabel: '[CAPTURĂ PROIECT 03]',
    },
    {
      id: 'p4',
      title: '[PROIECT DEMO 04]',
      team: 'Echipa [Nume 04]',
      edition: 'EDIȚIA [AN]',
      domain: 'EdTech',
      summary:
        'Platformă interactivă pentru studenți tehnici, iterată de 3 ori între Săptămâna 2 și scena Demo Day.',
      screenshotSrc: null,
      screenshotLabel: '[CAPTURĂ PROIECT 04]',
    },
  ] satisfies ProjectItem[],

  partners: [
    { id: 'pt1', name: '[PARTENER MAIN 01]', tier: 'Main', logoSrc: null },
    { id: 'pt2', name: '[PARTENER MAIN 02]', tier: 'Main', logoSrc: null },
    { id: 'pt3', name: '[PARTENER TECH 01]', tier: 'Tech', logoSrc: null },
    { id: 'pt4', name: '[PARTENER TECH 02]', tier: 'Tech', logoSrc: null },
    { id: 'pt5', name: '[PARTENER TECH 03]', tier: 'Tech', logoSrc: null },
    { id: 'pt6', name: '[PARTENER INST. 01]', tier: 'Instituțional', logoSrc: null },
    { id: 'pt7', name: '[PARTENER INST. 02]', tier: 'Instituțional', logoSrc: null },
    { id: 'pt8', name: '[PARTENER MEDIA 01]', tier: 'Media', logoSrc: null },
    { id: 'pt9', name: '[PARTENER MEDIA 02]', tier: 'Media', logoSrc: null },
    { id: 'pt10', name: '[PARTENER MEDIA 03]', tier: 'Media', logoSrc: null },
  ] satisfies PartnerItem[],

  team: [
    {
      id: 't1',
      name: '[Nume Prenume 01]',
      role: 'Project Manager',
      department: 'Management',
      linkedin: '#',
      photoSrc: null,
      photoLabel: '[FOTO VOLUNTAR · PM]',
    },
    {
      id: 't2',
      name: '[Nume Prenume 02]',
      role: 'Corporate Relations Lead',
      department: 'Corporate',
      linkedin: '#',
      photoSrc: null,
      photoLabel: '[FOTO VOLUNTAR · CORPORATE]',
    },
    {
      id: 't3',
      name: '[Nume Prenume 03]',
      role: 'Marketing & PR Lead',
      department: 'PR & Marketing',
      linkedin: '#',
      photoSrc: null,
      photoLabel: '[FOTO VOLUNTAR · PR]',
    },
    {
      id: 't4',
      name: '[Nume Prenume 04]',
      role: 'Tech & Web Lead',
      department: 'Tech & Design',
      linkedin: '#',
      photoSrc: null,
      photoLabel: '[FOTO VOLUNTAR · TECH]',
    },
    {
      id: 't5',
      name: '[Nume Prenume 05]',
      role: 'Design & Branding',
      department: 'Tech & Design',
      linkedin: '#',
      photoSrc: null,
      photoLabel: '[FOTO VOLUNTAR · DESIGN]',
    },
    {
      id: 't6',
      name: '[Nume Prenume 06]',
      role: 'Participants & Logistics',
      department: 'Management',
      linkedin: '#',
      photoSrc: null,
      photoLabel: '[FOTO VOLUNTAR · LOGISTICS]',
    },
  ] satisfies TeamMember[],

  communityPhotos: [
    {
      id: 'c1',
      caption: 'Sesiune Problem Discovery · S01',
      category: 'WORKSHOP',
      imageSrc: null,
      placeholder: 'WORKSHOP · S01',
    },
    {
      id: 'c2',
      caption: 'Echipele BTA în pauza de networking',
      category: 'COMUNITATE',
      imageSrc: null,
      placeholder: 'COMUNITATE · BTA',
    },
    {
      id: 'c3',
      caption: 'Pitch live pe scenă',
      category: 'DEMO DAY',
      imageSrc: null,
      placeholder: 'DEMO DAY · LIVE',
    },
    {
      id: 'c4',
      caption: 'Mentorat 1-la-1 cu fondatori · S02',
      category: 'MENTORAT',
      imageSrc: null,
      placeholder: 'MENTORAT · 1-LA-1',
    },
    {
      id: 'c5',
      caption: 'Echipa de voluntari VIP România',
      category: 'COMUNITATE',
      imageSrc: null,
      placeholder: 'VIP ROMÂNIA · 2026',
    },
    {
      id: 'c6',
      caption: 'Sprint tehnic & prototipare MVP · S02',
      category: 'WORKSHOP',
      imageSrc: null,
      placeholder: 'MVP SPRINT · S02',
    },
  ] satisfies CommunityPhoto[],

  contact: {
    eyebrow: '>_ contact direct',
    title: 'HAI SĂ VORBIM',
    subtitle:
      'Ai întrebări despre înscrieri, vrei să devii mentor sau partener al ediției [2026]? Scrie-ne direct.',
    generalEmail: 'contact@businesstechacademy.ro',
    partnersEmail: 'parteneriate@businesstechacademy.ro',
    location: 'București, România · Format Hybrid',
    coordinators: [
      {
        role: 'Project Manager · Întrebări Generale',
        name: '[Nume Coordonator PM]',
        email: 'contact@businesstechacademy.ro',
        phone: '[+40 7XX XXX XXX]',
      },
      {
        role: 'Corporate Relations · Parteneriate & Mentori',
        name: '[Nume Coordonator Corporate]',
        email: 'parteneriate@businesstechacademy.ro',
        phone: '[+40 7XX XXX XXX]',
      },
      {
        role: 'PR & Marketing · Presă & Comunitate',
        name: '[Nume Coordonator PR]',
        email: 'pr@businesstechacademy.ro',
        phone: '[+40 7XX XXX XXX]',
      },
    ],
    socials: [
      { label: 'Instagram', handle: '@businesstechacademy', href: 'https://instagram.com' },
      { label: 'LinkedIn', handle: 'Business Tech Academy', href: 'https://linkedin.com' },
      { label: 'Facebook', handle: 'Business Tech Academy', href: 'https://facebook.com' },
      { label: 'VIP România', handle: 'vipromania.ro', href: 'https://vipromania.ro/' },
    ],
  },

  registration: {
    eyebrow: '>_ formular de înscriere · tally',
    title: 'ÎNSCRIE-TE LA BTA [2026]',
    subtitle:
      'Durează 3 minute. Programul este gratuit (0 RON) și deschis studenților pasionați de tehnologie.',
    highlights: [
      { label: 'Durată', value: '3 săptămâni' },
      { label: 'Taxă', value: '0 RON (Gratuit)' },
      { label: 'Termen limită', value: '[DD LUNA 2026]' },
    ],
  },
};
