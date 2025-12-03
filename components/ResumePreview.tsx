import React from 'react';
import { ResumeData, TemplateId } from '../types';
import { MapPin, Mail, Phone, Globe, Linkedin, Link as LinkIcon, Briefcase, GraduationCap, Award, PenTool } from 'lucide-react';

interface Props {
  data: ResumeData;
  scale?: number;
  template?: TemplateId;
}

const ResumePreview: React.FC<Props> = ({ data, scale = 1, template = 'classic' }) => {
  const skillsList = data.skills.split(',').map(s => s.trim()).filter(s => s);

  // --- Helper Components ---
  const ContactItem = ({ icon: Icon, text, className="flex items-center gap-1.5" }: { icon: any, text: string, className?: string }) => (
    <div className={className}>
      <Icon size={12} />
      <span>{text.replace(/^https?:\/\//, '')}</span>
    </div>
  );

  const ContactBar = ({ className = "flex flex-wrap gap-4 text-sm" }) => (
    <div className={className}>
      {data.location && <ContactItem icon={MapPin} text={data.location} />}
      {data.email && <ContactItem icon={Mail} text={data.email} />}
      {data.phone && <ContactItem icon={Phone} text={data.phone} />}
      {data.linkedin && <ContactItem icon={Linkedin} text={data.linkedin} />}
      {data.website && <ContactItem icon={Globe} text={data.website} />}
    </div>
  );

  // --- Layout Renderers ---

  // 1. CLASSIC
  const ClassicTemplate = () => (
    <div className="p-10 text-slate-800">
      <header className="border-b-2 border-slate-800 pb-6 mb-6">
        <h1 className="text-4xl font-bold uppercase tracking-tight mb-2">{data.fullName}</h1>
        <ContactBar className="flex flex-wrap gap-4 text-sm font-medium text-slate-600" />
      </header>
      <div className="space-y-6">
        {data.summary && <section><h2 className="font-bold uppercase tracking-widest text-slate-500 mb-2 border-b">Summary</h2><p className="text-sm leading-relaxed">{data.summary}</p></section>}
        {data.experience.length > 0 && <section><h2 className="font-bold uppercase tracking-widest text-slate-500 mb-4 border-b">Experience</h2>{data.experience.map(e => <div key={e.id} className="mb-4"><div className="flex justify-between font-bold"><span>{e.role}</span><span className="text-xs font-normal">{e.startDate} - {e.current ? 'Pres' : e.endDate}</span></div><div className="text-sm italic mb-1">{e.company}, {e.location}</div><p className="text-sm whitespace-pre-wrap leading-relaxed text-slate-700">{e.description}</p></div>)}</section>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           {data.education.length > 0 && <section><h2 className="font-bold uppercase tracking-widest text-slate-500 mb-3 border-b">Education</h2>{data.education.map(e => <div key={e.id} className="mb-2"><div className="font-bold text-sm">{e.school}</div><div className="text-sm">{e.degree}</div><div className="text-xs text-slate-500">{e.graduationDate}</div></div>)}</section>}
           {skillsList.length > 0 && <section><h2 className="font-bold uppercase tracking-widest text-slate-500 mb-3 border-b">Skills</h2><div className="flex flex-wrap gap-2">{skillsList.map((s,i) => <span key={i} className="bg-slate-100 px-2 py-1 rounded text-xs">{s}</span>)}</div></section>}
        </div>
        {data.projects.length > 0 && <section><h2 className="font-bold uppercase tracking-widest text-slate-500 mb-3 border-b">Projects</h2><div className="grid grid-cols-1 gap-4">{data.projects.map(p => <div key={p.id}><div className="flex items-baseline gap-2 mb-1"><span className="font-bold text-sm">{p.name}</span>{p.link && <span className="text-xs text-blue-600 flex items-center gap-0.5"><LinkIcon size={10}/> {p.link}</span>}</div><p className="text-sm text-slate-700">{p.description}</p></div>)}</div></section>}
      </div>
    </div>
  );

  // 2. MODERN
  const ModernTemplate = () => (
    <div className="flex h-full">
       <div className="w-1/3 bg-slate-900 text-white p-8 space-y-8 flex-shrink-0">
          <div className="text-center mb-6"><div className="w-20 h-20 bg-slate-700 rounded-full mx-auto flex items-center justify-center text-3xl font-bold border-2 border-slate-600">{data.fullName[0]}</div></div>
          <section><h2 className="text-xs font-bold uppercase text-slate-400 mb-4 border-b border-slate-700 pb-1">Contact</h2><ContactBar className="flex flex-col gap-3 text-xs" /></section>
          {data.education.length > 0 && <section><h2 className="text-xs font-bold uppercase text-slate-400 mb-4 border-b border-slate-700 pb-1">Education</h2>{data.education.map(e => <div key={e.id} className="mb-4 last:mb-0"><div className="font-bold text-sm">{e.school}</div><div className="text-xs text-slate-300">{e.degree}</div><div className="text-xs text-slate-500 mt-1">{e.graduationDate}</div></div>)}</section>}
          {skillsList.length > 0 && <section><h2 className="text-xs font-bold uppercase text-slate-400 mb-4 border-b border-slate-700 pb-1">Skills</h2><div className="flex flex-wrap gap-2">{skillsList.map((s,i) => <span key={i} className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-200">{s}</span>)}</div></section>}
       </div>
       <div className="w-2/3 p-10 bg-white space-y-8"><header><h1 className="text-4xl font-bold text-slate-900 mb-2 uppercase tracking-tight">{data.fullName}</h1><p className="text-slate-600 text-sm leading-relaxed">{data.summary}</p></header>{data.experience.length > 0 && <section><h3 className="font-bold text-slate-900 text-lg border-b-2 border-blue-500 inline-block mb-4 pb-1">Experience</h3>{data.experience.map(e => <div key={e.id} className="mb-6 last:mb-0"><h4 className="font-bold text-slate-800 text-base">{e.role}</h4><div className="flex justify-between items-center text-blue-600 font-medium text-sm mb-2"><span>{e.company}</span><span className="text-xs text-slate-400">{e.startDate} - {e.current ? 'Present' : e.endDate}</span></div><p className="text-sm text-slate-600 leading-relaxed">{e.description}</p></div>)}</section>}{data.projects.length > 0 && <section><h3 className="font-bold text-slate-900 text-lg border-b-2 border-blue-500 inline-block mb-4 pb-1">Projects</h3>{data.projects.map(p => <div key={p.id} className="mb-4 last:mb-0"><div className="flex items-center gap-2 mb-1"><span className="font-bold text-slate-800">{p.name}</span>{p.link && <span className="text-xs text-slate-400 bg-slate-100 px-2 rounded-full">{p.link}</span>}</div><p className="text-sm text-slate-600">{p.description}</p></div>)}</section>}</div>
    </div>
  );

  // 3. EXECUTIVE
  const ExecutiveTemplate = () => (
    <div className="p-12 text-slate-900 font-serif">
      <header className="text-center border-b border-slate-300 pb-8 mb-8"><h1 className="text-4xl font-bold mb-3">{data.fullName}</h1><div className="flex justify-center text-sm text-slate-600 italic"><ContactBar className="flex gap-4 justify-center" /></div></header>
      <div className="space-y-8">
         {data.summary && <section className="text-center max-w-2xl mx-auto"><h2 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-3">Professional Profile</h2><p className="text-base leading-relaxed">{data.summary}</p></section>}
         {data.experience.length > 0 && <section><h2 className="text-lg font-bold uppercase border-b border-slate-900 pb-2 mb-6">Professional Experience</h2>{data.experience.map(e => <div key={e.id} className="mb-6"><div className="flex justify-between items-baseline mb-1"><h3 className="font-bold text-lg">{e.company}</h3><span className="text-sm italic text-slate-600">{e.startDate} – {e.current?'Present':e.endDate}</span></div><div className="text-base font-semibold italic mb-2 text-slate-700">{e.role} | {e.location}</div><p className="text-sm leading-relaxed text-slate-800">{e.description}</p></div>)}</section>}
         <div className="grid grid-cols-2 gap-10">{data.education.length > 0 && <section><h2 className="text-lg font-bold uppercase border-b border-slate-900 pb-2 mb-4">Education</h2>{data.education.map(e => <div key={e.id} className="mb-3"><div className="font-bold">{e.school}</div><div className="italic text-sm">{e.degree}</div><div className="text-sm text-slate-500">{e.graduationDate}</div></div>)}</section>}{skillsList.length > 0 && <section><h2 className="text-lg font-bold uppercase border-b border-slate-900 pb-2 mb-4">Core Competencies</h2><div className="text-sm leading-7">{skillsList.join(' • ')}</div></section>}</div>{data.projects.length > 0 && <section><h2 className="text-lg font-bold uppercase border-b border-slate-900 pb-2 mb-4">Key Projects</h2>{data.projects.map(p => <div key={p.id} className="mb-4"><div className="font-bold">{p.name}</div><p className="text-sm text-slate-700">{p.description}</p></div>)}</section>}
      </div>
    </div>
  );

  // 4. MINIMALIST
  const MinimalistTemplate = () => (
    <div className="p-14 text-slate-800 h-full">
       <header className="mb-12"><h1 className="text-5xl font-light tracking-tight mb-4">{data.fullName}</h1><div className="text-sm text-slate-500"><ContactBar className="flex gap-6" /></div></header>
       <div className="grid grid-cols-4 gap-8">
          <div className="col-span-1 space-y-8">
             {data.education.length > 0 && <div><h3 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-4">Education</h3>{data.education.map(e => <div key={e.id} className="mb-4 text-sm"><div className="font-medium text-slate-900">{e.school}</div><div className="text-slate-500">{e.degree}</div></div>)}</div>}
             {skillsList.length > 0 && <div><h3 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-4">Skills</h3><div className="flex flex-col gap-2 text-sm text-slate-600">{skillsList.map(s => <span key={s}>{s}</span>)}</div></div>}
             {data.projects.length > 0 && <div><h3 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-4">Projects</h3>{data.projects.map(p => <div key={p.id} className="mb-4 text-sm"><div className="font-medium text-slate-900">{p.name}</div><div className="text-slate-500 text-xs leading-tight">{p.description}</div></div>)}</div>}
          </div>
          <div className="col-span-3 space-y-10">{data.summary && <div><p className="text-lg font-light leading-relaxed text-slate-600">{data.summary}</p></div>}{data.experience.length > 0 && <div><h3 className="font-bold text-sm uppercase tracking-wider text-slate-400 mb-6">Experience</h3>{data.experience.map(e => <div key={e.id} className="mb-8 relative pl-6 border-l border-slate-200"><div className="absolute -left-[5px] top-1.5 w-2.5 h-2.5 bg-white border-2 border-slate-300 rounded-full"></div><div className="flex justify-between items-baseline mb-1"><h4 className="text-xl font-medium text-slate-900">{e.role}</h4><span className="text-xs text-slate-400 uppercase tracking-widest">{e.startDate} — {e.current ? 'Now' : e.endDate}</span></div><div className="text-sm font-medium text-slate-500 mb-3">{e.company}</div><p className="text-sm leading-7 text-slate-600">{e.description}</p></div>)}</div>}</div>
       </div>
    </div>
  );

  // 5. CREATIVE
  const CreativeTemplate = () => (
    <div className="p-10 h-full">
       <div className="bg-purple-600 text-white p-8 rounded-2xl shadow-lg mb-8"><h1 className="text-4xl font-bold mb-2">{data.fullName}</h1><p className="text-purple-100 text-sm mb-4 max-w-lg">{data.summary}</p><ContactBar className="flex flex-wrap gap-4 text-xs font-medium text-purple-200" /></div>
       <div className="grid grid-cols-3 gap-8 px-2">
          <div className="col-span-2 space-y-8">
             <section><h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2"><span className="w-8 h-1 bg-purple-500 rounded-full"></span> Experience</h2>{data.experience.map(e => <div key={e.id} className="mb-6 bg-slate-50 p-5 rounded-xl border border-slate-100"><div className="flex justify-between items-center mb-2"><h3 className="font-bold text-lg text-slate-800">{e.role}</h3><span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded">{e.startDate} - {e.current ? 'Pres' : e.endDate}</span></div><div className="text-sm font-medium text-slate-500 mb-3">{e.company}</div><p className="text-sm text-slate-600 leading-relaxed">{e.description}</p></div>)}</section>
             {data.projects.length > 0 && <section><h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center gap-2"><span className="w-8 h-1 bg-purple-500 rounded-full"></span> Projects</h2><div className="grid grid-cols-2 gap-4">{data.projects.map(p => <div key={p.id} className="bg-white border border-slate-200 p-4 rounded-lg"><h4 className="font-bold text-slate-800 mb-1">{p.name}</h4><p className="text-xs text-slate-500 mb-2">{p.link}</p><p className="text-sm text-slate-600">{p.description}</p></div>)}</div></section>}
          </div>
          <div className="col-span-1 space-y-8">{skillsList.length > 0 && <section className="bg-slate-50 p-5 rounded-2xl border border-slate-100"><h2 className="font-bold text-lg text-slate-800 mb-4">Skills</h2><div className="flex flex-wrap gap-2">{skillsList.map(s => <span key={s} className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-600 shadow-sm">{s}</span>)}</div></section>}{data.education.length > 0 && <section><h2 className="font-bold text-lg text-slate-800 mb-4 pl-2">Education</h2>{data.education.map(e => <div key={e.id} className="mb-4 pl-4 border-l-2 border-purple-200"><div className="font-bold text-sm text-slate-900">{e.school}</div><div className="text-sm text-slate-600">{e.degree}</div><div className="text-xs text-slate-400 mt-1">{e.graduationDate}</div></div>)}</section>}</div>
       </div>
    </div>
  );

  // 6. TECH
  const TechTemplate = () => (
    <div className="p-10 font-mono text-sm text-slate-700">
       <header className="border-b-2 border-slate-800 pb-6 mb-8"><h1 className="text-3xl font-bold text-slate-900 mb-2">{`> ${data.fullName}`}</h1><div className="text-xs text-slate-500 flex flex-wrap gap-4">{data.email && <span>{`const email = "${data.email}";`}</span>}{data.location && <span>{`const loc = "${data.location}";`}</span>}{data.phone && <span>{`const tel = "${data.phone}";`}</span>}</div></header>
       <div className="grid grid-cols-12 gap-8">
          <div className="col-span-8 space-y-8">
             {data.summary && <section><h2 className="font-bold text-slate-900 bg-slate-100 inline-block px-2 py-1 mb-3"># SUMMARY</h2><p className="pl-2 border-l-2 border-slate-200">{`// ${data.summary}`}</p></section>}
             {data.experience.length > 0 && <section><h2 className="font-bold text-slate-900 bg-slate-100 inline-block px-2 py-1 mb-4"># EXPERIENCE</h2>{data.experience.map(e => <div key={e.id} className="mb-6 pl-2 border-l-2 border-slate-200"><div className="flex items-center gap-2 mb-1"><span className="font-bold text-blue-700">{e.role}</span><span className="text-slate-400">@</span><span className="font-bold text-slate-900">{e.company}</span></div><div className="text-xs text-slate-400 mb-2">{`/* ${e.startDate} -> ${e.current ? 'Current' : e.endDate} */`}</div><p className="whitespace-pre-wrap">{e.description}</p></div>)}</section>}
             {data.projects.length > 0 && <section><h2 className="font-bold text-slate-900 bg-slate-100 inline-block px-2 py-1 mb-4"># PROJECTS</h2>{data.projects.map(p => <div key={p.id} className="mb-4 pl-2"><div className="font-bold text-slate-900 mb-1">{`<${p.name} />`}</div><div className="text-xs text-blue-600 mb-1">{p.link}</div><p className="text-slate-600">{p.description}</p></div>)}</section>}
          </div>
          <div className="col-span-4 space-y-8">{skillsList.length > 0 && <section><h2 className="font-bold text-slate-900 mb-3 border-b border-slate-200 pb-1">SKILLS_ARRAY</h2><ul className="list-disc pl-4 space-y-1">{skillsList.map(s => <li key={s}>{s}</li>)}</ul></section>}{data.education.length > 0 && <section><h2 className="font-bold text-slate-900 mb-3 border-b border-slate-200 pb-1">EDUCATION_OBJ</h2>{data.education.map(e => <div key={e.id} className="mb-4"><div className="font-bold">{e.school}</div><div className="text-xs">{e.degree}</div><div className="text-xs text-slate-400">{e.graduationDate}</div></div>)}</section>}</div>
       </div>
    </div>
  );

  // 7. CORPORATE BLUE
  const CorporateTemplate = () => (
    <div className="flex flex-col h-full bg-white">
      <div className="bg-slate-800 h-6"></div>
      <div className="px-10 py-8">
        <header className="flex justify-between items-start border-b-2 border-slate-200 pb-6 mb-8">
           <div>
             <h1 className="text-4xl font-bold text-slate-800 uppercase tracking-wide">{data.fullName}</h1>
             <p className="text-blue-700 font-medium text-lg mt-1">{data.experience[0]?.role}</p>
           </div>
           <div className="text-right text-sm text-slate-600 space-y-1">
              <p>{data.email}</p>
              <p>{data.phone}</p>
              <p>{data.location}</p>
              <p className="text-blue-600">{data.linkedin}</p>
           </div>
        </header>
        <div className="grid grid-cols-3 gap-8">
          <div className="col-span-2 space-y-8">
             {data.summary && <section><h3 className="text-lg font-bold text-slate-800 uppercase border-b border-slate-300 pb-2 mb-3">Profile</h3><p className="text-slate-700 text-sm leading-relaxed">{data.summary}</p></section>}
             {data.experience.length > 0 && <section><h3 className="text-lg font-bold text-slate-800 uppercase border-b border-slate-300 pb-2 mb-4">Work Experience</h3>{data.experience.map(e => <div key={e.id} className="mb-6"><div className="flex justify-between font-bold text-slate-800"><h4>{e.role}</h4><span className="text-sm text-slate-500">{e.startDate} - {e.current?'Present':e.endDate}</span></div><p className="text-blue-700 font-medium text-sm mb-2">{e.company} | {e.location}</p><p className="text-sm text-slate-700">{e.description}</p></div>)}</section>}
             {data.projects.length > 0 && <section><h3 className="text-lg font-bold text-slate-800 uppercase border-b border-slate-300 pb-2 mb-4">Projects</h3>{data.projects.map(p => <div key={p.id} className="mb-4"><h4 className="font-bold text-slate-800">{p.name}</h4><p className="text-sm text-slate-700">{p.description}</p></div>)}</section>}
          </div>
          <div className="col-span-1 bg-slate-50 p-6 rounded h-fit space-y-8">
             {data.education.length > 0 && <section><h3 className="font-bold text-slate-800 uppercase mb-3 text-sm">Education</h3>{data.education.map(e => <div key={e.id} className="mb-4"><div className="font-bold text-sm">{e.school}</div><div className="text-sm text-slate-600">{e.degree}</div><div className="text-xs text-slate-500">{e.graduationDate}</div></div>)}</section>}
             {skillsList.length > 0 && <section><h3 className="font-bold text-slate-800 uppercase mb-3 text-sm">Skills</h3><div className="flex flex-wrap gap-2">{skillsList.map(s => <span key={s} className="bg-white border border-slate-200 px-2 py-1 text-xs rounded shadow-sm">{s}</span>)}</div></section>}
          </div>
        </div>
      </div>
    </div>
  );

  // 8. VISUAL TIMELINE
  const TimelineTemplate = () => (
    <div className="p-10 text-slate-800">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-bold text-slate-900">{data.fullName}</h1>
        <div className="flex justify-center gap-4 mt-3 text-sm text-slate-500"><ContactBar className="flex gap-4"/></div>
      </header>
      <div className="flex gap-8">
        <div className="w-1/3 space-y-8 text-right border-r border-slate-200 pr-8">
           {data.education.length > 0 && <section><h3 className="font-bold uppercase text-sm mb-4">Education</h3>{data.education.map(e => <div key={e.id} className="mb-4"><div className="font-bold text-sm">{e.school}</div><div className="text-xs text-slate-500">{e.degree}</div></div>)}</section>}
           {skillsList.length > 0 && <section><h3 className="font-bold uppercase text-sm mb-4">Skills</h3><div className="flex flex-wrap justify-end gap-1">{skillsList.map(s => <span key={s} className="text-xs bg-slate-100 px-2 py-1 rounded">{s}</span>)}</div></section>}
        </div>
        <div className="w-2/3 space-y-8">
           {data.summary && <section><h3 className="font-bold uppercase text-sm mb-2 text-slate-400">About Me</h3><p className="text-sm leading-relaxed">{data.summary}</p></section>}
           {data.experience.length > 0 && <section><h3 className="font-bold uppercase text-sm mb-6 text-slate-400">Experience</h3><div className="border-l-2 border-slate-200 pl-6 space-y-8 relative">{data.experience.map(e => <div key={e.id} className="relative"><div className="absolute -left-[31px] top-1 w-3 h-3 rounded-full bg-slate-400 border-2 border-white"></div><h4 className="font-bold text-lg">{e.role}</h4><div className="text-sm text-slate-500 mb-2 font-mono">{e.startDate} - {e.current?'Now':e.endDate} @ {e.company}</div><p className="text-sm text-slate-600">{e.description}</p></div>)}</div></section>}
        </div>
      </div>
    </div>
  );

  // 9. ELEGANT SERIF
  const ElegantTemplate = () => (
    <div className="p-12 font-serif bg-[#fdfbf7] h-full text-[#2c2c2c]">
       <div className="border-b border-[#d4af37] pb-8 mb-8 text-center">
          <h1 className="text-4xl font-medium tracking-wide mb-2">{data.fullName}</h1>
          <div className="text-sm italic text-slate-600 flex justify-center gap-4"><ContactBar className="flex gap-4"/></div>
       </div>
       <div className="space-y-8 px-4">
          {data.summary && <div className="text-center max-w-xl mx-auto mb-8"><p className="text-sm italic leading-loose">{data.summary}</p></div>}
          {data.experience.length > 0 && <section><h3 className="text-center font-bold uppercase text-xs tracking-[0.2em] mb-6 text-[#d4af37]">Experience</h3>{data.experience.map(e => <div key={e.id} className="mb-6 border-b border-slate-100 pb-6 last:border-0"><div className="flex justify-between items-end mb-2"><h4 className="font-bold text-lg">{e.company}</h4><span className="italic text-sm">{e.startDate} – {e.current?'Present':e.endDate}</span></div><div className="italic text-slate-600 mb-2">{e.role}</div><p className="text-sm leading-relaxed">{e.description}</p></div>)}</section>}
          <div className="grid grid-cols-2 gap-8 pt-4 border-t border-[#d4af37]">
             <section className="text-center"><h3 className="font-bold uppercase text-xs tracking-[0.2em] mb-4 text-[#d4af37]">Education</h3>{data.education.map(e => <div key={e.id} className="mb-2"><div className="font-bold text-sm">{e.school}</div><div className="text-sm italic">{e.degree}</div></div>)}</section>
             <section className="text-center"><h3 className="font-bold uppercase text-xs tracking-[0.2em] mb-4 text-[#d4af37]">Skills</h3><div className="text-sm italic leading-7">{skillsList.join(', ')}</div></section>
          </div>
       </div>
    </div>
  );

  // 10. STRUCTURED GRID
  const GridTemplate = () => (
    <div className="p-8 bg-slate-100 h-full">
       <div className="bg-white p-8 shadow-sm h-full border border-slate-200">
          <header className="flex justify-between items-center mb-8 border-b-2 border-slate-800 pb-4">
             <h1 className="text-3xl font-bold bg-slate-800 text-white px-4 py-2">{data.fullName}</h1>
             <div className="text-right text-xs space-y-1"><p>{data.email}</p><p>{data.phone}</p><p>{data.location}</p></div>
          </header>
          <div className="grid grid-cols-2 gap-6">
             <div className="col-span-2 p-4 border border-slate-200 rounded bg-slate-50">
                <h3 className="font-bold uppercase text-xs mb-2 text-slate-500">Summary</h3>
                <p className="text-sm">{data.summary}</p>
             </div>
             {data.experience.map(e => <div key={e.id} className="col-span-2 p-4 border border-slate-200 rounded"><div className="flex justify-between font-bold mb-1"><span>{e.role}</span><span className="text-sm">{e.startDate} - {e.current?'Pres':e.endDate}</span></div><div className="text-sm text-slate-500 mb-2">{e.company}</div><p className="text-sm text-slate-700">{e.description}</p></div>)}
             <div className="col-span-1 p-4 border border-slate-200 rounded"><h3 className="font-bold uppercase text-xs mb-3 text-slate-500">Education</h3>{data.education.map(e => <div key={e.id} className="mb-2"><div className="font-bold text-sm">{e.school}</div><div className="text-xs">{e.degree}</div></div>)}</div>
             <div className="col-span-1 p-4 border border-slate-200 rounded"><h3 className="font-bold uppercase text-xs mb-3 text-slate-500">Skills</h3><div className="flex flex-wrap gap-1">{skillsList.map(s => <span key={s} className="text-xs border border-slate-300 px-1 rounded">{s}</span>)}</div></div>
          </div>
       </div>
    </div>
  );

  // 11. COMPACT DENSITY
  const CompactTemplate = () => (
    <div className="p-8 text-sm">
      <header className="flex justify-between border-b border-black pb-2 mb-4">
         <div><h1 className="text-2xl font-bold uppercase">{data.fullName}</h1><div className="text-xs text-slate-600 mt-1">{data.location}</div></div>
         <div className="text-right text-xs"><p>{data.email}</p><p>{data.phone}</p><p>{data.linkedin}</p></div>
      </header>
      <div className="grid grid-cols-12 gap-4">
         <div className="col-span-12">
            <h2 className="font-bold border-b border-slate-300 mb-2 uppercase text-xs">Summary</h2>
            <p className="text-xs mb-4">{data.summary}</p>
         </div>
         <div className="col-span-8">
            <h2 className="font-bold border-b border-slate-300 mb-3 uppercase text-xs">Experience</h2>
            {data.experience.map(e => <div key={e.id} className="mb-3"><div className="flex justify-between font-bold text-sm"><span>{e.company}</span><span>{e.startDate}-{e.current?'Pres':e.endDate}</span></div><div className="italic text-xs mb-1">{e.role}</div><p className="text-xs leading-snug">{e.description}</p></div>)}
            <h2 className="font-bold border-b border-slate-300 mb-3 uppercase text-xs mt-4">Projects</h2>
            {data.projects.map(p => <div key={p.id} className="mb-2"><div className="font-bold text-xs">{p.name}</div><p className="text-xs">{p.description}</p></div>)}
         </div>
         <div className="col-span-4 pl-4 border-l border-slate-200">
            <h2 className="font-bold border-b border-slate-300 mb-3 uppercase text-xs">Education</h2>
            {data.education.map(e => <div key={e.id} className="mb-3"><div className="font-bold text-xs">{e.school}</div><div className="text-xs">{e.degree}</div><div className="text-xs text-slate-500">{e.graduationDate}</div></div>)}
            <h2 className="font-bold border-b border-slate-300 mb-3 uppercase text-xs mt-4">Skills</h2>
            <div className="text-xs space-y-1">{skillsList.map(s => <div key={s}>• {s}</div>)}</div>
         </div>
      </div>
    </div>
  );

  // 12. BOLD HEADER
  const BoldTemplate = () => (
    <div className="h-full flex flex-col">
       <header className="bg-black text-white p-10">
          <h1 className="text-5xl font-black uppercase tracking-tighter mb-4">{data.fullName}</h1>
          <div className="text-sm font-mono text-slate-300 flex gap-6"><ContactBar className="flex gap-6"/></div>
       </header>
       <div className="flex-1 p-10 bg-slate-50">
          <div className="mb-8 border-l-4 border-black pl-4"><p className="text-lg font-medium text-slate-800">{data.summary}</p></div>
          <div className="grid grid-cols-3 gap-10">
             <div className="col-span-2 space-y-8">
                <section><h3 className="font-black text-2xl mb-4">EXPERIENCE</h3>{data.experience.map(e => <div key={e.id} className="mb-6"><h4 className="font-bold text-lg">{e.role}</h4><div className="text-sm font-bold text-slate-500 mb-2 uppercase">{e.company} <span className="text-black mx-2">/</span> {e.startDate}-{e.current?'Now':e.endDate}</div><p className="text-sm text-slate-700">{e.description}</p></div>)}</section>
             </div>
             <div className="col-span-1 space-y-8">
                <section><h3 className="font-black text-xl mb-4">SKILLS</h3><div className="flex flex-wrap gap-2">{skillsList.map(s => <span key={s} className="bg-black text-white px-2 py-1 text-xs font-bold uppercase">{s}</span>)}</div></section>
                <section><h3 className="font-black text-xl mb-4">EDUCATION</h3>{data.education.map(e => <div key={e.id} className="mb-4"><div className="font-bold">{e.school}</div><div className="text-sm">{e.degree}</div></div>)}</section>
             </div>
          </div>
       </div>
    </div>
  );

  // 13. ARTISTIC LEFT
  const ArtisticTemplate = () => (
    <div className="p-8 h-full">
       <div className="border-4 border-slate-900 h-full p-6 relative">
          <div className="absolute top-0 left-0 bg-white p-4 -ml-4 -mt-4"><h1 className="text-4xl font-bold font-serif italic">{data.fullName}</h1></div>
          <div className="absolute bottom-0 right-0 bg-white p-4 -mr-4 -mb-4 text-right text-xs font-bold uppercase"><ContactBar className="flex flex-col gap-1 items-end"/></div>
          <div className="mt-16 grid grid-cols-12 gap-8 h-full">
             <div className="col-span-4 border-r-2 border-slate-900 pr-6 flex flex-col justify-center text-right space-y-12">
                <section>
                   <h3 className="font-bold uppercase text-lg mb-2 italic">Skills</h3>
                   <ul className="space-y-1 text-sm">{skillsList.map(s=><li key={s}>{s}</li>)}</ul>
                </section>
                <section>
                   <h3 className="font-bold uppercase text-lg mb-2 italic">Education</h3>
                   {data.education.map(e => <div key={e.id} className="mb-2"><div className="font-bold text-sm">{e.school}</div><div className="text-xs">{e.degree}</div></div>)}
                </section>
             </div>
             <div className="col-span-8 flex flex-col justify-center space-y-10 pl-2">
                <p className="text-xl font-light italic">{data.summary}</p>
                <div>
                   <h3 className="font-bold text-2xl mb-6 decoration-4 underline decoration-slate-300 underline-offset-4">Work History</h3>
                   {data.experience.map(e => <div key={e.id} className="mb-8"><h4 className="font-bold text-lg">{e.role}</h4><div className="text-sm text-slate-500 mb-2 italic">{e.company}, {e.startDate}</div><p className="text-sm">{e.description}</p></div>)}
                </div>
             </div>
          </div>
       </div>
    </div>
  );

  // 14. SWISS CLEAN
  const SwissTemplate = () => (
    <div className="p-10 font-sans">
       <div className="mb-12">
          <h1 className="text-6xl font-bold tracking-tighter mb-2">{data.fullName}</h1>
          <div className="text-lg text-slate-500"><ContactBar className="flex gap-6"/></div>
       </div>
       <div className="grid grid-cols-4 gap-y-12 gap-x-8">
          <div className="col-span-1 font-bold text-sm uppercase">Profile</div>
          <div className="col-span-3 text-lg leading-relaxed">{data.summary}</div>
          
          <div className="col-span-1 font-bold text-sm uppercase pt-1">Experience</div>
          <div className="col-span-3 space-y-8">
             {data.experience.map(e => <div key={e.id} className="grid grid-cols-3 gap-4">
                <div className="col-span-1 text-xs font-bold text-slate-400 uppercase pt-1">{e.startDate} – {e.current?'Present':e.endDate}</div>
                <div className="col-span-2">
                   <h4 className="font-bold text-lg mb-1">{e.role}</h4>
                   <div className="text-sm mb-2 text-slate-600">{e.company}</div>
                   <p className="text-sm leading-relaxed">{e.description}</p>
                </div>
             </div>)}
          </div>
          <div className="col-span-1 font-bold text-sm uppercase pt-1">Education</div>
          <div className="col-span-3">
             {data.education.map(e => <div key={e.id} className="mb-4"><div className="font-bold">{e.school}</div><div className="text-sm text-slate-600">{e.degree}</div></div>)}
          </div>
          <div className="col-span-1 font-bold text-sm uppercase pt-1">Skills</div>
          <div className="col-span-3 flex flex-wrap gap-x-6 gap-y-2 font-medium text-sm">
             {skillsList.map(s => <span key={s}>{s}</span>)}
          </div>
       </div>
    </div>
  );

  // 15. WARM ACCENT
  const WarmTemplate = () => (
    <div className="p-10 text-stone-800">
       <header className="border-b-4 border-orange-400 pb-6 mb-8 flex justify-between items-end">
          <h1 className="text-4xl font-bold text-stone-900">{data.fullName}</h1>
          <div className="text-right text-xs font-medium text-stone-500 space-y-1"><p>{data.email}</p><p>{data.location}</p></div>
       </header>
       <div className="flex gap-10">
          <div className="w-2/3 space-y-8">
             {data.summary && <section><h3 className="font-bold text-orange-600 uppercase tracking-wider text-xs mb-3">About</h3><p className="text-sm leading-relaxed bg-orange-50 p-4 rounded-lg">{data.summary}</p></section>}
             {data.experience.length > 0 && <section><h3 className="font-bold text-orange-600 uppercase tracking-wider text-xs mb-4">Experience</h3>{data.experience.map(e => <div key={e.id} className="mb-6"><h4 className="font-bold text-lg">{e.role}</h4><div className="text-sm font-medium text-stone-500 mb-2">{e.company} • {e.startDate}</div><p className="text-sm">{e.description}</p></div>)}</section>}
             {data.projects.length > 0 && <section><h3 className="font-bold text-orange-600 uppercase tracking-wider text-xs mb-4">Projects</h3>{data.projects.map(p => <div key={p.id} className="mb-4"><h4 className="font-bold">{p.name}</h4><p className="text-sm text-stone-600">{p.description}</p></div>)}</section>}
          </div>
          <div className="w-1/3 space-y-8 pt-2">
             {data.education.length > 0 && <section><h3 className="font-bold text-stone-900 mb-3 border-l-4 border-orange-400 pl-3">Education</h3>{data.education.map(e => <div key={e.id} className="mb-4"><div className="font-bold text-sm">{e.school}</div><div className="text-xs text-stone-600">{e.degree}</div><div className="text-xs text-stone-400">{e.graduationDate}</div></div>)}</section>}
             {skillsList.length > 0 && <section><h3 className="font-bold text-stone-900 mb-3 border-l-4 border-orange-400 pl-3">Skills</h3><ul className="text-sm space-y-1">{skillsList.map(s => <li key={s} className="text-stone-700">{s}</li>)}</ul></section>}
             <section><h3 className="font-bold text-stone-900 mb-3 border-l-4 border-orange-400 pl-3">Contact</h3><ContactBar className="flex flex-col gap-2 text-xs"/></section>
          </div>
       </div>
    </div>
  );

  const renderTemplate = () => {
    switch (template) {
      case 'classic': return <ClassicTemplate />;
      case 'modern': return <ModernTemplate />;
      case 'executive': return <ExecutiveTemplate />;
      case 'minimalist': return <MinimalistTemplate />;
      case 'creative': return <CreativeTemplate />;
      case 'tech': return <TechTemplate />;
      case 'corporate': return <CorporateTemplate />;
      case 'timeline': return <TimelineTemplate />;
      case 'elegant': return <ElegantTemplate />;
      case 'grid': return <GridTemplate />;
      case 'compact': return <CompactTemplate />;
      case 'bold': return <BoldTemplate />;
      case 'artistic': return <ArtisticTemplate />;
      case 'swiss': return <SwissTemplate />;
      case 'warm': return <WarmTemplate />;
      default: return <ClassicTemplate />;
    }
  };

  return (
    <div 
      id="resume-preview-content"
      className="bg-white shadow-2xl mx-auto origin-top transition-transform duration-200 print:shadow-none print:transform-none overflow-hidden relative"
      style={{ 
        width: '210mm', 
        height: '297mm',
        transform: `scale(${scale})`,
        marginBottom: `${(scale - 1) * 297}mm`
      }}
    >
      {renderTemplate()}
    </div>
  );
};

export default ResumePreview;