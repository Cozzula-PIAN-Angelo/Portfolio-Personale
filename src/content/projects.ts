import type { Project } from './types'

const GH = 'https://github.com/Cozzula-PIAN-Angelo'

function repo(name: string) {
  return { repoUrl: `${GH}/${name}`, readmeUrl: `${GH}/${name}#readme` }
}

export const projects: Project[] = [
  {
    slug: 'lanterne',
    name: 'Lanterne',
    featured: true,
    group: false,
    summary: {
      it: 'Una PWA per restare vicini a poche persone: lasci una lanterna di giorno, arriva la sera.',
      en: 'A PWA for staying close to a few people: you leave a lantern by day, it arrives in the evening.',
    },
    points: {
      it: [
        'Consegna all’orario concordato, nell’ora locale di chi riceve, con un worker per notifiche push e pulizia.',
        'PWA installabile con coda offline per vocali e foto, provata su un telefono Android reale.',
        'Test unitari, di integrazione ed end-to-end con Vitest e Playwright; ambiente con Docker.',
      ],
      en: [
        'Delivery at the agreed time in the recipient’s local time, with a worker for push notifications and cleanup.',
        'Installable PWA with an offline queue for voice notes and photos, tested on a real Android phone.',
        'Unit, integration and end-to-end tests with Vitest and Playwright; Docker-based environment.',
      ],
    },
    stack: ['Next.js', 'TypeScript', 'PWA', 'PostgreSQL', 'Drizzle', 'Vitest', 'Playwright', 'Docker'],
    ...repo('Lanterne-project'),
    screenshots: [],
  },
  {
    slug: 'nosey',
    name: 'NoseY',
    featured: true,
    group: true,
    summary: {
      it: 'Piattaforma per eventi notturni, realizzata in quattro in una settimana. Ho lavorato sul backend e gestito il repository del team.',
      en: 'A nightlife events platform, built by a team of four in one week. I worked on the backend and managed the team’s repository.',
    },
    points: {
      it: [
        'Registrazione con codice di verifica via email e accesso protetto.',
        'Eventi con foto, amici e chat in tempo reale su WebSocket.',
        'Frontend React 19 + Redux Toolkit e backend Spring Boot, predisposti per il deploy su Render.',
      ],
      en: [
        'Sign-up with an email verification code and protected login.',
        'Events with photos, friends and real-time chat over WebSocket.',
        'React 19 + Redux Toolkit frontend and Spring Boot backend, set up for deployment on Render.',
      ],
    },
    stack: ['Spring Boot', 'PostgreSQL', 'WebSocket', 'React 19', 'TypeScript', 'Redux Toolkit', 'Tailwind'],
    ...repo('NoseY'),
    screenshots: [],
  },
  {
    slug: 'celomanca',
    name: 'CeloManca',
    featured: true,
    group: false,
    summary: {
      it: 'Il binder digitale per le tue carte Pokémon: segni quelle che hai e vedi subito quelle che ti mancano.',
      en: 'A digital binder for your Pokémon cards: mark the ones you have and see at once which ones you’re missing.',
    },
    points: {
      it: [
        'API REST con Spring Boot e autenticazione JWT, ruoli utente e admin.',
        'Importazione delle carte dall’API pubblica TCGdex, schema del database versionato con Flyway.',
        'Frontend React + Redux Toolkit + Tailwind, pubblicato su Render insieme al backend.',
      ],
      en: [
        'REST API with Spring Boot and JWT authentication, with user and admin roles.',
        'Card import from the public TCGdex API, database schema versioned with Flyway.',
        'React + Redux Toolkit + Tailwind frontend, deployed on Render together with the backend.',
      ],
    },
    stack: ['React 19', 'TypeScript', 'Redux Toolkit', 'Tailwind', 'Spring Boot', 'JWT', 'PostgreSQL', 'Flyway'],
    ...repo('Scintilla-card-Deploy'),
    demoUrl: 'https://scintilla-fe.onrender.com',
    demoSleeps: true,
    screenshots: [],
  },
  {
    slug: 'salone-auto',
    name: 'Salone Auto',
    featured: true,
    group: false,
    summary: {
      it: 'Concessionaria di auto di lusso con catalogo filtrabile e avvisi di calo prezzo.',
      en: 'A luxury car dealership with a filterable catalogue and price-drop alerts.',
    },
    points: {
      it: [
        'Catalogo con filtri e preferiti per gli utenti registrati.',
        'Avvisi di prezzo: quando l’admin abbassa un prezzo sotto la soglia parte un’email, con il link per disattivarli.',
        'Pannello di amministrazione degli annunci, protetto da Spring Security e JWT.',
      ],
      en: [
        'Catalogue with filters and favourites for registered users.',
        'Price alerts: when an admin drops a price below the threshold an email goes out, with a link to turn it off.',
        'Admin panel for listings, protected by Spring Security and JWT.',
      ],
    },
    stack: ['React', 'TypeScript', 'Tailwind', 'Spring Boot', 'Spring Security', 'JWT', 'PostgreSQL'],
    ...repo('SaloneAuto'),
    screenshots: [],
  },
  {
    slug: 'nubla-ai-chat',
    name: 'Nubla AI Chat',
    featured: false,
    group: false,
    summary: {
      it: 'Chat uno-a-uno in tempo reale, con una risposta suggerita da un modello linguistico.',
      en: 'Real-time one-to-one chat, with a reply suggested by a language model.',
    },
    stack: ['React', 'TypeScript', 'Spring Boot', 'WebSocket/STOMP', 'PostgreSQL'],
    ...repo('Nubla-Ai-Chat'),
    screenshots: [],
  },
  {
    slug: 'linkedin-clone',
    name: 'LinkedIn Clone',
    featured: false,
    group: true,
    summary: {
      it: 'Feed, profili, rete e notifiche in tempo reale, con Firebase come backend.',
      en: 'Feed, profiles, network and real-time notifications, with Firebase as the backend.',
    },
    stack: ['React', 'TypeScript', 'Redux Toolkit', 'Firebase'],
    ...repo('linkedin-clone'),
    screenshots: [],
  },
  {
    slug: 'mortagotchi',
    name: 'Mortagotchi',
    featured: false,
    group: false,
    summary: {
      it: 'Un esperimento di humour nero in JavaScript puro: un Tamagotchi in pixel art dal finale già scritto.',
      en: 'A dark-humour experiment in plain JavaScript: a pixel-art Tamagotchi whose ending is already written.',
    },
    stack: ['JavaScript', 'HTML', 'CSS'],
    ...repo('Mortagotchi'),
    demoUrl: 'https://cozzula-pian-angelo.github.io/Mortagotchi/',
    screenshots: [],
  },
]

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}
