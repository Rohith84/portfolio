export type ExperienceDocument = {
  id: string;
  title: string;
  subtitle: string;
  pdfUrl: string;
  downloadFilename: string;
};

export type Experience = {
  id: string;
  company: string;
  website: string;
  role: string;
  employmentType: string;
  startDate: string;
  endDate: string;
  location?: string;
  overview: ExperienceTextSegment[];
  supportingDocuments?: ExperienceDocument[];
  contributions: ExperienceTextSegment[][];
  technologies: string[];
  verifiedOutcomes: string[];
};

export type ExperienceTextSegment = {
  text: string;
  emphasis?: boolean;
};

export const experiences: Experience[] = [
  {
    id: 'flyrank-ai',
    company: 'Flyrank AI',
    website: 'https://flyrank.ai/',
    role: 'Machine Learning Engineer Intern',
    employmentType: 'Internship · Remote',
    startDate: 'Jul 2026',
    endDate: 'Oct 2026',
    overview: [
      { text: 'Built a content opportunity scoring workflow to help prioritize pages for review. It brings search visibility, site engagement, and AI referral activity into a weighted ranking, then attaches reasons and recommendations so teams can inspect why a page surfaced.' },
    ],
    supportingDocuments: [
      {
        id: 'internship-completion-certificate',
        title: 'Internship Completion Certificate',
        subtitle: 'View document · PDF',
        pdfUrl: '/experience/flyrank-internship-completion-certificate.pdf',
        downloadFilename: 'Rohith-M-FlyRank-AI-Internship-Completion-Certificate.pdf',
      },
      {
        id: 'letter-of-recommendation',
        title: 'Letter of Recommendation',
        subtitle: 'View document · PDF',
        pdfUrl: '/experience/flyrank-letter-of-recommendation.pdf',
        downloadFilename: 'Rohith-M-FlyRank-AI-Letter-of-Recommendation.pdf',
      },
    ],
    contributions: [
      [
        { text: 'Analyzed ' }, { text: '50,000 content-performance records', emphasis: true },
        { text: ' represented by ' }, { text: '31 features', emphasis: true }, { text: '.' },
      ],
      [
        { text: 'Prepared scoring inputs by handling unavailable search-position and analytics measures, then normalized the metrics used in the ranking.' },
      ],
      [
        { text: 'Derived click-through rate from Search Console clicks and impressions, and engagement per session from GA4 engagement time and sessions.' },
      ],
      [
        { text: 'Combined Google Search Console and GA4 performance signals with referral activity, including AI-referred visits.' },
      ],
      [
        { text: 'Applied a weighted opportunity score across search visibility, low click-through rate, search position, and engagement signals to order pages for review.' },
      ],
      [
        { text: 'Added reason codes for signals such as low click-through rate, weaker search position, and strong engagement, with recommendations to guide content review.' },
      ],
      [
        { text: 'Used SHAP-based explanations to interpret ranking signals and make the scoring output easier to inspect.' },
      ],
    ],
    technologies: ['Python', 'Google Search Console', 'GA4', 'SHAP', 'Feature engineering'],
    verifiedOutcomes: ['Scored 50,000 content performance records across 31 features.'],
  },
];
