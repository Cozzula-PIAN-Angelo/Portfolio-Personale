import type { JourneyEntry } from './types'

export const journey: JourneyEntry[] = [
  {
    id: 'epicode',
    period: { it: '2026', en: '2026' },
    title: { it: 'Epicode — Full-stack web developer', en: 'Epicode — Full-stack web developer' },
    body: {
      it: 'Prima il front-end (HTML, CSS, JavaScript, poi React e TypeScript), poi il back-end con Java e Spring Boot. Ogni settimana un progetto, e alla fine applicazioni full-stack pubblicate online.',
      en: 'Front-end first (HTML, CSS, JavaScript, then React and TypeScript), then back-end with Java and Spring Boot. A project every week, ending with full-stack applications deployed online.',
    },
    placeholder: false,
  },
  {
    id: 'before',
    period: { it: '2019 – 2025', en: '2019 – 2025' },
    title: { it: 'Officina, supermercato, hotel a 5 stelle', en: 'Workshop, supermarket, 5-star hotel' },
    body: {
      it: 'Ho tagliato tubi e pulito saldature, poi sono stato cassiere e magazziniere, infine cameriere. Ne ho ricavato precisione, lavoro di squadra e calma quando c’è pressione.',
      en: 'I cut pipes and cleaned welds, then worked as a cashier and stock clerk, and finally as a waiter. It taught me precision, teamwork and how to stay calm under pressure.',
    },
    placeholder: false,
  },
]
