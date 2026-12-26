export interface Achievement {
  id: string;
  title: string;
  highlight?: string;
  category: string;
  description: string | readonly string[];
  recognition?: string;
  organizer?: string;
  date?: string;
  evidence?: string;
  profileUrl?: string;
  paperUrl?: string;
  projectUrl?: string;
  isPublication?: boolean;
  certificate?: {
    src: string;
    width: number;
    height: number;
    alt: string;
  };
}

export const achievements: readonly Achievement[] = [
  {
    id: 'collaborative-figma-record',
    title: 'A World Record in Collaborative Design',
    category: 'NOBLE BOOK OF WORLD RECORDS',
    organizer: 'Dr. N.G.P. Institute of Technology',
    recognition: 'Team World Record Holder',
    date: '2026-03-05',
    description: 'Recognized for being part of the largest collaborative UI/UX design project using the Figma tool, involving 175 students working together on a collaborative design initiative.',
    evidence: 'Record ID: IN24103479',
    certificate: {
      src: '/certifications/originals/collaborative-ui-ux.jpeg',
      width: 1031,
      height: 1450,
      alt: 'Noble Book of World Records Certificate — A World Record in Collaborative Design (Record ID: IN24103479)',
    },
  },
  {
    id: 'orchestrate-top-performer',
    title: 'Invited to HackerRank Earn',
    category: 'HACKERRANK EARN · INVITATION',
    organizer: 'HackerRank',
    recognition: 'HackerRank organizer invitation',
    date: '2026-09-15',
    description: [
      'Received an early invitation to HackerRank Earn following my work in Orchestrate, gaining access to an invitation-only network of paid development opportunities reserved for top Orchestrate performers.',
      'These opportunities include building full-stack, production-oriented applications and creating repository-level tasks to train and evaluate AI coding agents, with accepted submissions eligible for payment.',
    ],
    evidence: 'HackerRank organizer invitation',
  },
  {
    id: 'leetcode-problems',
    title: '200+ Problems Solved on LeetCode',
    highlight: '200+',
    category: 'Competitive Programming & Problem Solving',
    description: 'Solved over 200 coding problems on LeetCode, strengthening algorithmic thinking, data structures, problem-solving skills and coding proficiency.',
    profileUrl: 'https://leetcode.com/u/pBjJx3j3Bp/',
  },
  {
    id: 'ijeetr-research-publication',
    title: 'Research Publications',
    category: 'PUBLISHED RESEARCH · 2026',
    isPublication: true,
    organizer: 'International Journal of Emerging Engineering Trends and Research (IJEETR)',
    recognition: 'Volume 8, Issue 2 · Pages 707–717',
    date: '2026-03-28',
    description: 'Published research presenting a multimodal disease recognition framework that combines symptom-based prediction across 41 disease categories with deep learning-based pneumonia detection from chest X-ray images. The study also incorporates Grad-CAM visualizations to improve the interpretability of image-based predictions.',
    evidence: 'DOI: 10.15662/IJEETR.2026.0802025',
    paperUrl: 'https://ijeetr.com/index.php/ijeetr/article/view/396',
    projectUrl: '/projects/ai-disease-recognition',
  },
];
