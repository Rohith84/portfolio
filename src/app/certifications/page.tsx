import type { Metadata } from 'next';
import CertificationGallery from '@/sections/certifications/CertificationGallery';

export const metadata: Metadata = { title: 'Certifications — ROHITH M' };

export default function CertificationsPage() {
  return <main><CertificationGallery complete /></main>;
}
