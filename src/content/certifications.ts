export interface Certification {
  id: string;
  title: string;
  displayTitle?: string;
  issuer: string;
  credentialType: string;
  issueDate?: string;
  verificationUrl?: string;
  width: number;
  height: number;
  aspectRatio: number;
  preview: string;
  fullImage: string;
  featured: boolean;
  featuredOrder: number | null;
  galleryOrder: number;
}

// These are untouched files copied from the user-supplied Certification.zip.
// The gallery deliberately uses them directly instead of a recompressed preview
// derivative so small certificate typography remains as sharp as the source.
const originalAssets: Record<string, string> = {
  'large-language-models': 'large-language-models.png',
  'advanced-mcp': 'advanced-mcp.jpg',
  'orchestrate-august': 'orchestrate-august.png',
  'mongodb-agents': 'mongodb-agents.png',
  'mongodb-rag': 'mongodb-rag.png',
  'amd-developer-hackathon': 'amd-developer-hackathon.png',
  'langchain-python': 'langchain-python.jpg',
  'introduction-mcp': 'introduction-mcp.jpg',
  'generative-ai-landscape': 'generative-ai-landscape.jpg',
  'machine-learning-foundation': 'machine-learning-foundation.jpg',
  'machine-learning-internship': 'machine-learning-internship.jpg',
  'explore-machine-learning': 'explore-machine-learning.png',
  'oosc-hackathon': 'oosc-hackathon.png',
  'human-computer-interaction': 'human-computer-interaction.png',
  'tata-imagination': 'tata-imagination.png',
  'adobe-university-hackathon': 'adobe-university-hackathon.png',
  'orchestrate-december': 'orchestrate-december.jpg',
  'collaborative-ui-ux': 'collaborative-ui-ux.jpeg',
};

// Lossless derivatives with only the verified blank scan margins removed.
// The untouched originals remain available above for provenance.
const croppedAssets: Record<string, string> = {
  'advanced-mcp': 'advanced-mcp.png',
  'machine-learning-internship': 'machine-learning-internship.png',
  'generative-ai-landscape': 'generative-ai-landscape.png',
  'machine-learning-foundation': 'machine-learning-foundation.png',
};

function certificate(
  id: string, title: string, issuer: string, credentialType: string,
  width: number, height: number, galleryOrder: number, featuredOrder: number | null,
  issueDate?: string, verificationUrl?: string,
): Certification {
  const original = originalAssets[id];
  if (!original) throw new Error(`Missing original certificate asset for ${id}`);
  const asset = croppedAssets[id]
    ? `/certifications/cropped/${croppedAssets[id]}`
    : `/certifications/originals/${original}`;
  return {
    id, title, issuer, credentialType, width, height, issueDate, verificationUrl,
    galleryOrder, featuredOrder, featured: featuredOrder !== null, aspectRatio: width / height,
    preview: asset, fullImage: asset,
  };
}

// Dates refer to issuance. Event editions and course sessions are not issue dates.
export const certifications: Certification[] = [
  certificate("large-language-models", "Introduction to Large Language Models (LLMs)", "NPTEL · IIT Madras", "Elite online certification", 982, 696, 1, 1),
  certificate("advanced-mcp", "Model Context Protocol: Advanced Topics", "Anthropic", "Course completion", 1562, 1187, 2, 2),
  certificate("orchestrate-august", "Orchestrate August 2026", "HackerRank", "Certificate of achievement", 891, 612, 3, 3),
  certificate("mongodb-agents", "AI Agents with MongoDB", "MongoDB", "Proof of completion", 920, 707, 4, 4, "2026-08-15"),
  certificate("mongodb-rag", "Building RAG Apps Using MongoDB", "MongoDB", "Proof of completion", 980, 690, 5, 5, "2026-08-08", "https://www.credly.com/badges/209a5b12-882b-40ae-a686-57378c382819"),
  certificate("amd-developer-hackathon", "AMD Developer Hackathon", "AMD / lablab.ai", "Certificate of completion", 490, 690, 6, 6),
  certificate("langchain-python", "Introduction to LangChain Python", "LangChain Academy", "Course completion", 1754, 1240, 7, 7, "2026-12-01"),
  certificate("introduction-mcp", "Introduction to Model Context Protocol", "Anthropic", "Course completion", 1650, 1275, 8, 8),
  certificate("generative-ai-landscape", "Generative AI Landscape", "Infosys Springboard", "Course completion", 1754, 1121, 9, 9, "2026-09-11"),
  certificate("machine-learning-foundation", "Machine Learning Foundation Certification", "Infosys Springboard", "Certificate of achievement", 1754, 1121, 10, null, "2026-09-07"),
  certificate("machine-learning-internship", "Machine Learning", "FlyRank AI", "Internship completion", 1638, 1129, 11, null, "2026-11-05"),
  certificate("explore-machine-learning", "Explore Machine Learning using Python", "Infosys Springboard", "Course completion", 990, 692, 12, null, "2026-09-02"),
  certificate("oosc-hackathon", "OOSC 4.0 Hackathon", "IIIT Allahabad", "Certificate of participation", 1017, 692, 13, null),
  certificate("human-computer-interaction", "Human Computer Interaction (In English)", "NPTEL · IIIT Delhi", "Elite online certification", 975, 692, 14, null),
  certificate("tata-imagination", "Tata Quiz of Tata Imagination Challenge 2026", "Tata Group", "Certificate of participation", 1015, 712, 15, null),
  certificate("adobe-university-hackathon", "Adobe University Hackathon", "Adobe", "Certificate of participation", 641, 438, 16, null, "2026-08-09"),
  certificate("orchestrate-december", "Orchestrate December 2026", "HackerRank", "Certificate of achievement — Rohith M · Participated in the December 2026 edition of HackerRank Orchestrate by building and deploying an AI agent. Final Rank: #888 out of 4,459 participants.", 1440, 980, 17, null),
  certificate("collaborative-ui-ux", "Largest Collaborative UI/UX Design Project Using the Figma Tool", "Noble World Records", "Team world record", 1031, 1450, 18, null, "2026-03-05"),
];

const featuredDisplayTitles: Record<string, string> = {
  "large-language-models": "Large Language Models",
  "advanced-mcp": "Advanced MCP",
  "orchestrate-august": "Orchestrate August 2026",
  "mongodb-agents": "AI Agents with MongoDB",
  "mongodb-rag": "Building RAG Apps",
  "amd-developer-hackathon": "AMD Developer Hackathon",
  "langchain-python": "LangChain Python",
  "introduction-mcp": "Introduction to MCP",
  "generative-ai-landscape": "Generative AI Landscape",
};
for (const item of certifications) item.displayTitle = featuredDisplayTitles[item.id];
