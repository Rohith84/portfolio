export type HomeContent = {
  name: string;
  contactHref: string | null;
  opening: {
    scrollLabel: string;
    heroTitle: string;
  };
  introduction: {
    left: {
      firstLine: string;
      secondLinePrefix: string;
      emphasizedWord: string;
    };
    right: {
      firstLine: string;
      secondLinePrefix: string;
      emphasizedWord: string;
    };
  };
};

export const homeContent: HomeContent = {
  name: 'ROHITH M',
  contactHref: '#footer',
  opening: {
    scrollLabel: 'SCROLL TO EXPLORE',
    heroTitle: 'AI ENGINEER',
  },
  introduction: {
    left: {
      firstLine: 'CURIOUS',
      secondLinePrefix: 'BY',
      emphasizedWord: 'DEFAULT.',
    },
    right: {
      firstLine: 'ENGINEERED',
      secondLinePrefix: 'TO',
      emphasizedWord: 'SHIP.',
    },
  },
};
