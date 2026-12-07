type Technology = { name: string; asset: string; width: number; aspect: number };
type TechnologyRow = {
  category: string;
  speed: number;
  technologies: Technology[];
};

// Width is the artwork's percentage of one logo slot. Aspect ratios are intrinsic.
export const skillsContent = {
  title: 'TECHNICAL EXPERTISE',
  supportingText: 'THE TECHNOLOGIES BEHIND MY WORK.',
  rows: [
    { category: 'AI and machine learning', speed: 100, technologies: [
      { name: 'TensorFlow', asset: 'tensorflow', width: 68, aspect: 5.0102 },
      { name: 'PyTorch', asset: 'pytorch', width: 61, aspect: 4.0358 },
      { name: 'scikit-learn', asset: 'scikitlearn', width: 44, aspect: 1.854 },
      { name: 'LangChain', asset: 'langchain', width: 43, aspect: 1.9594 },
      { name: 'Ollama', asset: 'ollama', width: 18, aspect: 0.7583 },
    ] },
    { category: 'Programming and software engineering', speed: 135, technologies: [
      { name: 'Python', asset: 'python', width: 22, aspect: 0.9891 },
      { name: 'FastAPI', asset: 'fastapi', width: 64, aspect: 5.4054 },
      { name: 'React', asset: 'react', width: 25, aspect: 1.1197 },
      { name: 'Next.js', asset: 'nextjs', width: 56, aspect: 4.9368 },
      { name: 'Flask', asset: 'flask', width: 53, aspect: 2.5389 },
    ] },
    { category: 'Databases, infrastructure and development tools', speed: 100, technologies: [
      { name: 'MySQL', asset: 'mysql', width: 50, aspect: 1.9232 },
      { name: 'Git', asset: 'git', width: 43, aspect: 2.3879 },
      { name: 'PostgreSQL', asset: 'postgresql', width: 23, aspect: 0.9711 },
      { name: 'Postman', asset: 'postman', width: 59, aspect: 3.5531 },
      { name: 'GitHub', asset: 'github', width: 23, aspect: 1.0067 },
    ] },
  ] satisfies TechnologyRow[],
};
