export type EducationRecord = {
  institution: string;
  institutionWebsite?: string;
  degree: string;
  specialization: string;
  location: string;
  startDate: string;
  expectedGraduationDate: string;
  editorialStatement: {
    firstLine: string;
    secondLineLead: string;
    secondLineEmphasis: string;
  };
  cgpa?: {
    value: string;
    scale: string;
  };
};

export const education: EducationRecord = {
  institution: 'Dr. N.G.P. Institute of Technology',
  institutionWebsite: 'https://www.drngpit.ac.in/',
  degree: 'B.Tech',
  specialization: 'Artificial Intelligence & Data Science',
  location: 'Coimbatore, Tamil Nadu, India',
  startDate: '2024',
  expectedGraduationDate: '2028',
  editorialStatement: {
    firstLine: 'Theory in the classroom.',
    secondLineLead: 'Practice ',
    secondLineEmphasis: 'everywhere else.',
  },
  cgpa: { value: '7.71', scale: '/10' },
};
