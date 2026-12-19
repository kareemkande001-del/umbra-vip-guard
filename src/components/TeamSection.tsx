import React, {useState} from 'react';
import {ArrowRight, MapPin, Network, Shield} from 'lucide-react';
import {TEAM_MEMBERS, TeamMember} from '../data/siteData';

interface TeamSectionProps {
  onNavigate: (path: string) => void;
  onInspectOrganogram?: (organogramNodeId: string) => void;
}

const getInitials = (fullName: string) => {
  const tokens = fullName
    .replace(/\(.*?\)/g, '')
    .split(/\s+/)
    .filter((t) => t && !['Brig.', 'Gen.', 'Dr.'].includes(t));
  return tokens
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
};

const TeamMemberCard: React.FC<{
  member: TeamMember;
  onNavigate: (path: string) => void;
  onInspectOrganogram?: (organogramNodeId: string) => void;
}> = ({member, onNavigate, onInspectOrganogram}) => {
  const [imageError, setImageError] = useState(false);

  return (
    <article className="bg-[#F8F9FB] border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between transition-colors hover:border-[#C6A66B]">
      <div>
        {/* Portrait Frame */}
        <div className="aspect-square w-full bg-[#171C2B] overflow-hidden relative">
          {!imageError ? (
            <img
              src={member.image}
              alt={member.imageAlt}
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-[#171C2B] text-white p-6 text-center space-y-3">
              <div className="w-16 h-16 rounded-full border border-[#C6A66B]/60 bg-[#101116] flex items-center justify-center">
                <span className="font-display font-bold text-xl text-[#C6A66B]">
                  {getInitials(member.name)}
                </span>
              </div>
              <p className="text-xs font-mono uppercase tracking-wider text-[#B8BEC9]">
                {member.division}
              </p>
            </div>
          )}
        </div>

        {/* Executive Details */}
        <div className="p-6 space-y-3">
          <div className="space-y-1">
            <p className="text-xs font-mono uppercase tracking-wider text-[#9D7D43] font-medium">
              {member.role}
            </p>
            <h3 className="font-display font-bold text-xl text-[#171C2B] leading-snug">
              {member.name}
            </h3>
            <p className="text-xs text-[#475569] flex items-center gap-1.5 pt-0.5">
              <MapPin className="w-3.5 h-3.5 text-[#C6A66B] shrink-0" aria-hidden="true" />
              <span>{member.location}</span>
              <span aria-hidden="true">·</span>
              <span>{member.experience}</span>
            </p>
          </div>

          <p className="text-sm text-[#334155] leading-relaxed">{member.bio}</p>

          <div className="pt-2 border-t border-slate-200 text-xs text-[#475569]">
            <span className="font-semibold text-[#171C2B]">Key Remit: </span>
            {member.remit.join(' · ')}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-6 pb-6 pt-2 flex flex-wrap items-center justify-between gap-3">
        {onInspectOrganogram ? (
          <button
            type="button"
            onClick={() => onInspectOrganogram(member.organogramNodeId)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171C2B] hover:text-[#9D7D43] transition-colors cursor-pointer"
          >
            <Network className="w-3.5 h-3.5 text-[#C6A66B]" aria-hidden="true" />
            <span>View in Organogram</span>
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#64748B]">
            <Shield className="w-3.5 h-3.5 text-[#C6A66B]" aria-hidden="true" />
            <span>Command Leadership</span>
          </span>
        )}

        {member.departmentRoute && (
          <a
            href={member.departmentRoute}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(member.departmentRoute!);
            }}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#171C2B] hover:text-[#9D7D43] transition-colors"
          >
            <span>Unit Scope</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
};

export const TeamSection: React.FC<TeamSectionProps> = ({
  onNavigate,
  onInspectOrganogram,
}) => {
  return (
    <section
      id="leadership"
      className="bg-white py-16 lg:py-20 border-b border-slate-200 scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#475569]">
              Executive Leadership &amp; Department Heads
            </p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B] tracking-tight">
              Leadership &amp; Management Team
            </h2>
            <p className="text-base text-[#475569]">
              Experienced operational commanders, technical security directors, risk investigators, and training educators guiding daily operations from our Area 10, Garki headquarters in Abuja.
            </p>
          </div>
          <a
            href="/request-assessment"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/request-assessment');
            }}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#171C2B] text-white text-xs font-semibold hover:bg-[#1F263B] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <span>Engage Our Command Team</span>
            <ArrowRight className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {TEAM_MEMBERS.map((member) => (
            <TeamMemberCard
              key={member.id}
              member={member}
              onNavigate={onNavigate}
              onInspectOrganogram={onInspectOrganogram}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
