import React from 'react';
import Breadcrumb from '../components/Breadcrumb';
import { useApp } from '../context/AppContext';
import { RiDoubleQuotesR, RiPaletteLine, RiLeafLine, RiFocus2Line } from 'react-icons/ri';

const VALUE_ICONS = [RiPaletteLine, RiLeafLine, RiFocus2Line];

const About = () => {
  const { pageContent } = useApp();
  const c = pageContent.about;
  // A blank line in the admin text starts a new paragraph
  const paragraphs = String(c.storyText || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const values = Array.isArray(c.values) ? c.values : [];
  const team = Array.isArray(c.team) ? c.team.filter((m) => m && m.name) : [];

  return (
    <div className="flex flex-col gap-12 md:gap-16 py-2">
      {/* Page Breadcrumb */}
      <div>
        <Breadcrumb items={[{ name: 'About Us', path: '/about' }]} />
        {/* Premium About Header Banner */}
        <div className="relative overflow-hidden rounded-3xl h-44 md:h-56 flex items-center bg-slate-900 text-white mb-4">
          <img 
            src={c.bannerImage} 
            alt="About us story cover" 
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent" />
          <div className="relative z-10 px-6 md:px-12 text-left">
            <h1 className="text-3xl md:text-5xl font-black tracking-tight mb-2">{c.bannerTitle}</h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-md font-medium leading-relaxed">
              {c.bannerSubtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Company Story section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center text-left">
        <div className="flex flex-col gap-4">
          <span className="text-xs font-bold tracking-widest text-primary-600 dark:text-primary-400 uppercase">
            {c.storyLabel}
          </span>
          <h2 className="text-xl md:text-3xl font-black text-slate-900 dark:text-white leading-tight">
            {c.storyTitle}
          </h2>
          {paragraphs.map((p, i) => (
            <p key={i} className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>
        <div className="h-[280px] md:h-[380px] rounded-3xl overflow-hidden shadow-md bg-slate-100 dark:bg-slate-900">
          <img
            src={c.storyImage}
            alt="Office workspace with furniture designs"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Mission and Core values */}
      <section className="flex flex-col gap-6 text-left">
        <div>
          <span className="text-xs font-bold tracking-widest text-primary-600 dark:text-primary-400 uppercase">
            {c.valuesLabel}
          </span>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1">
            {c.valuesTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-2">
          {values.map((v, i) => {
            const Icon = VALUE_ICONS[i % VALUE_ICONS.length];
            return (
              <div key={i} className="p-6 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl shadow-xs">
                <div className="p-3 bg-primary-50 dark:bg-primary-950/20 text-primary-600 dark:text-primary-400 rounded-xl w-fit mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-850 dark:text-slate-100 mb-2">{v.title}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed whitespace-pre-line">{v.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Team section (hidden when the admin removes every member) */}
      {team.length > 0 && (
      <section className="flex flex-col gap-6 text-left">
        <div>
          <span className="text-xs font-bold tracking-widest text-primary-600 dark:text-primary-400 uppercase">
            {c.teamLabel}
          </span>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white mt-1">
            {c.teamTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-2">
          {team.map((member) => (
            <div
              key={member.name}
              className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-xs hover:shadow-sm transition-all duration-200"
            >
              <div className="aspect-square bg-slate-100 dark:bg-slate-950 overflow-hidden flex items-center justify-center">
                {member.image ? (
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover hover:scale-102 transition-transform duration-300"
                    loading="lazy"
                  />
                ) : (
                  <span className="text-5xl font-black text-slate-300 dark:text-slate-700">{member.name.charAt(0)}</span>
                )}
              </div>
              <div className="p-5 flex flex-col items-start">
                <h4 className="text-base font-bold text-slate-900 dark:text-white">{member.name}</h4>
                <span className="text-[10px] uppercase font-bold text-primary-605 mt-0.5 mb-3">
                  {member.role}
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {member.bio}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
      )}
    </div>
  );
};

export default About;
