import React from 'react';
import {WordPressExportPanel} from '../components/WordPressExportPanel';

export const WordPressExportPage: React.FC = () => {
  return (
    <div className="bg-[#F8F9FB] min-h-[75vh]">
      <section className="bg-[#171C2B] text-white py-12 lg:py-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-[#C6A66B]">
            UMBRA VIP SECURITY SERVICES LIMITED · Deployment Exports
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-white">
            WordPress Theme &amp; Academy Plugin Downloads
          </h1>
          <p className="text-sm sm:text-base text-[#B8BEC9] max-w-2xl leading-relaxed">
            Download the standalone frontend WordPress theme and companion Training Academy &amp; Security Store backend plugin ready for upload to WordPress.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <WordPressExportPanel />
      </section>
    </div>
  );
};
