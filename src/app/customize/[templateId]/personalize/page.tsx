'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';

/**
 * Legacy route consolidated into /customize/[templateId] ("Tautan & Simpan" tab).
 * Redirects visitors smoothly so no dead route exists.
 */
export default function PersonalizeRedirectPage() {
  const router = useRouter();
  const params = useParams();
  const templateId = params.templateId as string;

  useEffect(() => {
    router.replace(`/customize/${templateId}`);
  }, [router, templateId]);

  return null;
}
