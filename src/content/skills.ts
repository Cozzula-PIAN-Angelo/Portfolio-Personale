import type { SkillGroup } from './types'

export const skills: SkillGroup[] = [
  {
    id: 'frontend',
    items: ['HTML', 'CSS/SCSS', 'JavaScript', 'TypeScript', 'React', 'Redux Toolkit', 'Next.js', 'Tailwind CSS', 'Vite', 'PWA'],
  },
  {
    id: 'backend',
    items: ['Java', 'Spring Boot', 'Spring Security + JWT', 'JPA', 'PostgreSQL', 'REST', 'WebSocket/STOMP'],
  },
  {
    id: 'tools',
    items: ['Git/GitHub', 'Docker', 'Vitest', 'Playwright', 'Postman', 'Firebase', 'Render'],
  },
  {
    id: 'ai',
    items: ['Claude', 'Claude Code', 'Gemini API'],
  },
]
