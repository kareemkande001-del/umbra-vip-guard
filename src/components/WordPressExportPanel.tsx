import React, {useEffect, useState} from 'react';
import {CheckCircle2, Download, Layers, Package, ShieldCheck} from 'lucide-react';

interface ExportPackageInfo {
  id: 'theme' | 'plugin';
  filename: string;
  sizeBytes: number;
  downloadUrl: string;
}

function formatBytes(bytes: number): string {
  if (bytes <= 0) return 'Ready';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  return `${kb.toFixed(1)} KB`;
}

export const WordPressExportPanel: React.FC = () => {
  const [packages, setPackages] = useState<Record<string, ExportPackageInfo>>({});

  useEffect(() => {
    let active = true;
    fetch('/api/export/status')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: {packages?: ExportPackageInfo[]} | null) => {
        if (!active || !data?.packages) return;
        const map: Record<string, ExportPackageInfo> = {};
        for (const pkg of data.packages) {
          map[pkg.id] = pkg;
        }
        setPackages(map);
      })
      .catch(() => {
        // Fallback links still work directly
      });
    return () => {
      active = false;
    };
  }, []);

  const themeSize = packages.theme ? formatBytes(packages.theme.sizeBytes) : '~72 KB';
  const pluginSize = packages.plugin ? formatBytes(packages.plugin.sizeBytes) : '~34 KB';

  return (
    <div className="space-y-8">
      <div className="space-y-2 max-w-3xl">
        <p className="text-xs font-mono uppercase tracking-[0.16em] text-[#9D7D43]">
          Self-Hosted WordPress Package
        </p>
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171C2B]">
          Download Theme &amp; Academy Plugin ZIPs
        </h2>
        <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
          Install both packages on any WordPress 6.0+ / PHP 8.0+ site. The frontend handles your corporate website design and pages, while the backend plugin powers the Training Academy portal, passport uploads, payment verification, course-locked downloadable study manuals, and Security Store.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Frontend Theme Card */}
        <article className="bg-white border border-slate-200 rounded-lg p-6 sm:p-7 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-mono uppercase tracking-wider text-[#9D7D43]">
                Frontend WordPress Theme · {themeSize}
              </p>
              <h3 className="font-display font-bold text-xl text-[#171C2B]">
                UMBRA VIP Security Theme
              </h3>
            </div>
            <Layers className="w-7 h-7 text-[#171C2B] shrink-0" aria-hidden="true" />
          </div>

          <p className="text-sm text-[#475569] leading-relaxed">
            Responsive corporate theme matching the UMBRA navy &amp; gold identity, complete with transparent logo, mobile drawer, 10 service divisions, Martial Arts page, Careers, Recruitment, Contact, and Formspree Assessment form.
          </p>

          <ul className="space-y-2 text-sm text-[#334155]">
            {[
              'Auto-creates core WordPress pages on activation',
              'Dedicated templates for Services, Martial Arts, Store & Portal',
              'Customizer fields for phone, email, address & Formspree URL',
              'Includes transparent UMBRA VIP Security logo asset',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C6A66B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="pt-2 mt-auto">
            <a
              href="/api/export/wordpress-theme"
              download="umbra-vip-security-theme.zip"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#171C2B] text-white text-sm font-semibold hover:bg-[#101116] transition-colors"
            >
              <Download className="w-4 h-4 text-[#C6A66B]" aria-hidden="true" />
              <span>Download Frontend Theme (.zip)</span>
            </a>
          </div>
        </article>

        {/* Backend Plugin Card */}
        <article className="bg-white border border-slate-200 rounded-lg p-6 sm:p-7 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-mono uppercase tracking-wider text-[#9D7D43]">
                Backend WordPress Plugin · {pluginSize}
              </p>
              <h3 className="font-display font-bold text-xl text-[#171C2B]">
                UMBRA Training Academy &amp; Store
              </h3>
            </div>
            <Package className="w-7 h-7 text-[#171C2B] shrink-0" aria-hidden="true" />
          </div>

          <p className="text-sm text-[#475569] leading-relaxed">
            Full WordPress backend plugin creating dedicated database tables for students, modules, assessments, and store orders—complete with strict enrolled-course access control and downloadable study manuals.
          </p>

          <ul className="space-y-2 text-sm text-[#334155]">
            {[
              'All 11 Academy courses with exact durations & Naira tuition fees',
              'Passport upload on registration + admin payment verification gate',
              'All 12 branded PDF study manuals — downloadable strictly by enrolled course',
              'Security Store basket with server-priced REST order endpoint',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#C6A66B] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="pt-2 mt-auto">
            <a
              href="/api/export/wordpress-plugin"
              download="umbra-training-academy-plugin.zip"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#C6A66B] text-[#101116] text-sm font-bold hover:bg-[#DFC28A] transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download Academy Plugin (.zip)</span>
            </a>
          </div>
        </article>
      </div>

      {/* Quick Installation Guide */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-7 space-y-4">
        <div className="flex items-center gap-2.5 text-[#171C2B]">
          <ShieldCheck className="w-5 h-5 text-[#9D7D43] shrink-0" aria-hidden="true" />
          <h3 className="font-display font-bold text-lg">Installation Steps in WordPress</h3>
        </div>
        <ol className="list-decimal pl-5 space-y-2 text-sm text-[#334155] leading-relaxed">
          <li>
            <strong>Install Frontend Theme:</strong> In WordPress Admin go to{' '}
            <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
              Appearance → Themes → Add New → Upload Theme
            </span>
            , upload <span className="font-mono text-xs">umbra-vip-security-theme.zip</span>, and click <strong>Activate</strong>.
          </li>
          <li>
            <strong>Install Academy Plugin:</strong> Go to{' '}
            <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
              Plugins → Add New → Upload Plugin
            </span>
            , upload <span className="font-mono text-xs">umbra-training-academy-plugin.zip</span>, and click <strong>Activate</strong>.
          </li>
          <li>
            <strong>Configure Bank &amp; Contact Details:</strong> Open{' '}
            <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
              UMBRA Academy → Settings
            </span>{' '}
            to add your verified corporate bank account number for student tuition transfers.
          </li>
          <li>
            <strong>Shortcodes (auto-embedded on created pages):</strong>{' '}
            <span className="font-mono text-xs">[umbra_academy_portal]</span>,{' '}
            <span className="font-mono text-xs">[umbra_course_catalog]</span>,{' '}
            <span className="font-mono text-xs">[umbra_study_materials]</span>, and{' '}
            <span className="font-mono text-xs">[umbra_security_store]</span>.
          </li>
        </ol>
      </div>
    </div>
  );
};
