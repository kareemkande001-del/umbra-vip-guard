import React from 'react';
import {
  Award,
  Building2,
  Camera,
  Landmark,
  Lock,
  Navigation,
  SearchCheck,
  Shield,
  UserCheck,
  Users,
} from 'lucide-react';
import type {DepartmentSlug} from '../data/siteData';

interface DepartmentIconProps {
  slug: DepartmentSlug;
  className?: string;
}

export const DepartmentIcon: React.FC<DepartmentIconProps> = ({slug, className = 'w-5 h-5'}) => {
  switch (slug) {
    case 'physical-security':
      return <Shield className={className} aria-hidden="true" />;
    case 'electronic-security':
      return <Camera className={className} aria-hidden="true" />;
    case 'executive-protection':
      return <UserCheck className={className} aria-hidden="true" />;
    case 'escort-security':
      return <Navigation className={className} aria-hidden="true" />;
    case 'investigative-services':
      return <SearchCheck className={className} aria-hidden="true" />;
    case 'cybersecurity':
      return <Lock className={className} aria-hidden="true" />;
    case 'place-of-worship-security':
      return <Landmark className={className} aria-hidden="true" />;
    case 'event-security':
      return <Users className={className} aria-hidden="true" />;
    case 'diplomatic-protocol':
      return <Award className={className} aria-hidden="true" />;
    case 'institutions':
      return <Building2 className={className} aria-hidden="true" />;
  }
};
