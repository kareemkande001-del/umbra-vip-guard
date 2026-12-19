import React, {useEffect, useState} from 'react';
import {auth} from '../firebase';

export async function getActivePortalBearerToken(
  backend: 'express' | 'firebase',
  sessionToken: string | null,
): Promise<string | null> {
  if (backend === 'express') {
    return sessionToken;
  }
  const currentUser = auth.currentUser;
  if (!currentUser) return sessionToken;
  try {
    return await currentUser.getIdToken();
  } catch {
    return sessionToken;
  }
}

export function useAuthenticatedMediaSrc(
  mediaUrl: string | null | undefined,
  backend: 'express' | 'firebase',
  sessionToken: string | null,
): string | null {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!mediaUrl) {
      setObjectUrl(null);
      return;
    }
    if (mediaUrl.startsWith('https://') || mediaUrl.startsWith('blob:')) {
      setObjectUrl(mediaUrl);
      return;
    }
    if (!mediaUrl.startsWith('/api/portal/students/')) {
      setObjectUrl(null);
      return;
    }

    let cancelled = false;
    let createdUrl: string | null = null;

    const load = async () => {
      const token = await getActivePortalBearerToken(backend, sessionToken);
      if (!token || cancelled) return;
      try {
        const res = await fetch(mediaUrl, {
          headers: {Authorization: `Bearer ${token}`},
        });
        if (!res.ok || cancelled) return;
        const blob = await res.blob();
        if (cancelled) return;
        createdUrl = URL.createObjectURL(blob);
        setObjectUrl(createdUrl);
      } catch {
        if (!cancelled) setObjectUrl(null);
      }
    };

    void load();

    return () => {
      cancelled = true;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [mediaUrl, backend, sessionToken]);

  return objectUrl;
}

interface AuthenticatedPassportImageProps {
  passportUrl: string | null | undefined;
  alt: string;
  fallbackText: string;
  backend: 'express' | 'firebase';
  sessionToken: string | null;
  className?: string;
  fallbackClassName?: string;
}

export const AuthenticatedPassportImage: React.FC<AuthenticatedPassportImageProps> = ({
  passportUrl,
  alt,
  fallbackText,
  backend,
  sessionToken,
  className = 'w-12 h-14 object-cover object-top rounded border border-[#C6A66B]/60',
  fallbackClassName = 'w-12 h-14 rounded bg-[#171C2B] text-[#C6A66B] border border-[#C6A66B]/40 flex items-center justify-center font-display font-bold text-sm shrink-0',
}) => {
  const src = useAuthenticatedMediaSrc(passportUrl, backend, sessionToken);

  if (!src) {
    return (
      <div className={fallbackClassName} aria-label={alt}>
        {fallbackText}
      </div>
    );
  }

  return <img src={src} alt={alt} className={className} />;
};
