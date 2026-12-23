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
    period: { it: 'Prima di Epicode', en: 'Before Epicode' },
    title: { it: 'Esperienze precedenti', en: 'Previous experience' },
    body: {
      it: '[Testo da fornire: lavori o studi prima di Epicode.]',
      en: '[Text to be provided: work or studies before Epicode.]',
    },
    placeholder: true,
  },
]
