export interface Achievement {
  id: string;
  title: string;
  highlight?: string;
  category: string;
  description: string;
  recognition?: string;
  organizer?: string;
  date?: string;
  evidence?: string;
  profileUrl?: string;
}

export const achievements: readonly Achievement[] = [
  {
    id: 'collaborative-figma-record',
    title: 'Largest Collaborative UI/UX Design Project Using the Figma Tool',
    category: 'Noble Book of World Records',
    organizer: 'Dr. N.G.P. Institute of Technology',
    recognition: 'Noble Book of World Records — Team World Record Holder',
    date: '2026-03-05',
    description: 'Participated in a team of 175 students who collaboratively designed a shared student application using Figma during a three-hour design session, contributing to a recognized world record.',
    evidence: 'Record ID: IN24103479',
  },
  {
    id: 'orchestrate-top-performer',
    title: 'Orchestrate Top Performer',
    category: 'HackerRank Orchestrate',
    organizer: 'HackerRank',
    recognition: 'Expert network invitation',
    date: '2026-09-15',
    description: 'HackerRank recognized my work at Orchestrate with an early invitation to Earn, its expert network for engineering and AI evaluation tasks.',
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
];
