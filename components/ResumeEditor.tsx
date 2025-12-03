import React, { useState, useRef, useEffect } from 'react';
import { ResumeData, Experience, TemplateId, INITIAL_RESUME } from '../types';
import { Plus, Trash2, Wand2, ChevronDown, ChevronUp, Briefcase, GraduationCap, User, Layers, Hammer, FileText, LayoutTemplate, Check, Upload, X, FileJson, Copy, Download, Clipboard, FileCheck, Loader2, File, Database, Pencil } from 'lucide-react';
import { polishText, generateSkills, extractResumeFromData } from '../services/geminiService';

interface Props {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
  template: TemplateId;
  onTemplateChange: (id: TemplateId) => void;
  userId: string;
}

interface ResumeProfile {
  id: string;
  name: string;
  data: ResumeData;
  date: string;
}

const ResumeEditor: React.FC<Props> = ({ data, onChange, template, onTemplateChange, userId }) => {
  const [activeSection, setActiveSection] = useState<string | null>('templates');
  const [isPolishing, setIsPolishing] = useState<string | null>(null);
  const [resumeProfiles, setResumeProfiles] = useState<ResumeProfile[]>([]);
  
  // Renaming State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [tempName, setTempName] = useState("");
  
  // Import Modal State
  const [showImportModal, setShowImportModal] = useState(false);
  const [importText, setImportText] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [importedFileName, setImportedFileName] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load profiles from local storage based on User ID
  useEffect(() => {
    if (!userId) return;
    const storageKey = `resumeProfiles_${userId}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setResumeProfiles(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load resume profiles");
        setResumeProfiles([]);
      }
    } else {
        setResumeProfiles([]);
    }
  }, [userId]);

  // Save profiles to local storage based on User ID
  useEffect(() => {
    if (!userId) return;
    const storageKey = `resumeProfiles_${userId}`;
    localStorage.setItem(storageKey, JSON.stringify(resumeProfiles));
  }, [resumeProfiles, userId]);

  const toggleSection = (section: string) => {
    setActiveSection(activeSection === section ? null : section);
  };

  const handleInputChange = (field: keyof ResumeData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const handleExperienceChange = (id: string, field: keyof Experience, value: any) => {
    const newExp = data.experience.map(exp => exp.id === id ? { ...exp, [field]: value } : exp);
    onChange({ ...data, experience: newExp });
  };

  const addExperience = () => {
    const newExp: Experience = {
      id: Date.now().toString(),
      company: '', role: '', location: '', startDate: '', endDate: '', current: false, description: ''
    };
    onChange({ ...data, experience: [newExp, ...data.experience] });
  };

  const removeExperience = (id: string) => {
    onChange({ ...data, experience: data.experience.filter(e => e.id !== id) });
  };

  const handleAiPolish = async (fieldId: string, text: string, context: string, setter: (val: string) => void) => {
    setIsPolishing(fieldId);
    try {
      const polished = await polishText(text, context);
      setter(polished);
    } catch (e) {
      console.error(e);
    } finally {
      setIsPolishing(null);
    }
  };

  const handleGenerateSkills = async () => {
    const lastRole = data.experience[0]?.role || "Software Engineer";
    setIsPolishing('skills');
    const skills = await generateSkills(lastRole);
    if (skills) {
      onChange({ ...data, skills: data.skills ? `${data.skills}, ${skills}` : skills });
    }
    setIsPolishing(null);
  };

  // --- Import/Export Handlers ---

  const generateId = () => Date.now().toString() + Math.floor(Math.random() * 1000).toString();

  const normalizeImportData = (json: any): ResumeData => {
    // 1. Check for JSON Resume Standard (jsonresume.org) - defined by 'basics' key
    if (json.basics) {
      console.log("Importing from Standard JSON Resume format");
      return {
        fullName: json.basics.name || "Imported User",
        email: json.basics.email || "",
        phone: json.basics.phone || "",
        website: json.basics.url || json.basics.website || "",
        linkedin: json.basics.profiles?.find((p: any) => 
          p.network?.toLowerCase().includes('linkedin')
        )?.url || "",
        location: [json.basics.location?.city, json.basics.location?.region]
          .filter(Boolean).join(', ') || json.basics.location?.address || "",
        summary: json.basics.summary || "",
        skills: Array.isArray(json.skills) 
          ? json.skills.map((s: any) => typeof s === 'string' ? s : s.name).join(', ') 
          : "",
        experience: Array.isArray(json.work) ? json.work.map((w: any) => ({
          id: generateId(),
          company: w.name || "",
          role: w.position || "",
          location: w.location || "",
          startDate: w.startDate || "",
          endDate: w.endDate || "",
          current: !w.endDate || w.endDate.toLowerCase() === 'present',
          description: w.summary || (w.highlights && w.highlights.join('\n')) || ""
        })) : [],
        education: Array.isArray(json.education) ? json.education.map((e: any) => ({
          id: generateId(),
          school: e.institution || "",
          degree: `${e.studyType || ''} ${e.area || ''}`.trim(),
          location: "",
          graduationDate: e.endDate || ""
        })) : [],
        projects: Array.isArray(json.projects) ? json.projects.map((p: any) => ({
          id: generateId(),
          name: p.name || "",
          description: p.description || "",
          link: p.url || ""
        })) : []
      };
    }

    // 2. Default Internal Format (also handles AI output)
    return {
      ...INITIAL_RESUME, // Fallback defaults
      ...json, // Overwrite with imported
      // Ensure arrays are arrays and objects have IDs (AI output lacks IDs)
      experience: Array.isArray(json.experience) 
        ? json.experience.map((e: any) => ({ ...e, id: e.id || generateId() })) 
        : [],
      education: Array.isArray(json.education) 
        ? json.education.map((e: any) => ({ ...e, id: e.id || generateId() })) 
        : [],
      projects: Array.isArray(json.projects) 
        ? json.projects.map((p: any) => ({ ...p, id: p.id || generateId() })) 
        : [],
    };
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
      e.target.value = '';
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const addProfile = (name: string, data: ResumeData) => {
    const newProfile: ResumeProfile = {
      id: generateId(),
      name: name,
      data: data,
      date: new Date().toLocaleDateString()
    };
    setResumeProfiles(prev => [...prev, newProfile]);
  };

  const deleteProfile = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to remove this resume from your list?")) {
      setResumeProfiles(prev => prev.filter(p => p.id !== id));
    }
  };

  const handleRenameStart = (e: React.MouseEvent, profile: ResumeProfile) => {
    e.stopPropagation();
    setEditingId(profile.id);
    setTempName(profile.name);
  };

  const handleRenameSave = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (editingId && tempName.trim()) {
        setResumeProfiles(prev => prev.map(p => 
            p.id === editingId ? { ...p, name: tempName.trim() } : p
        ));
    }
    setEditingId(null);
  };

  const handleRenameCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingId(null);
  };

  const handleRenameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
        e.stopPropagation();
        if (editingId && tempName.trim()) {
            setResumeProfiles(prev => prev.map(p => 
                p.id === editingId ? { ...p, name: tempName.trim() } : p
            ));
        }
        setEditingId(null);
    }
  };

  const loadProfile = (profile: ResumeProfile) => {
    onChange(profile.data);
  };

  const processFile = async (file: File) => {
    if (resumeProfiles.length >= 5) {
      alert("You have reached the limit of 5 imported resumes. Please delete one to add a new file.");
      return;
    }

    setIsImporting(true);
    
    try {
      let finalData: ResumeData | null = null;

      // 1. Handle JSON directly (no AI needed)
      if (file.type === "application/json" || file.name.toLowerCase().endsWith(".json")) {
        const text = await new Promise<string>((resolve, reject) => {
           const reader = new FileReader();
           reader.onload = (e) => resolve(e.target?.result as string);
           reader.onerror = reject;
           reader.readAsText(file);
        });
        
        try {
          const json = JSON.parse(text);
          finalData = normalizeImportData(json);
        } catch (error) {
          console.error("Import error:", error);
          alert("Failed to parse JSON.");
          setIsImporting(false);
          return;
        }
      }

      // 2. Handle PDF and Images via AI Extraction
      else if (file.type === "application/pdf" || file.type.startsWith("image/")) {
        const base64Url = await fileToBase64(file);
        const base64Data = base64Url.split(',')[1]; // Remove data URL header

        const extractedData = await extractResumeFromData(base64Data, file.type);
        finalData = normalizeImportData(extractedData);
      } else {
         alert("Unsupported file type. Please upload a PDF, Image (PNG/JPG), or JSON file.");
         setIsImporting(false);
         return;
      }

      if (finalData) {
        addProfile(file.name, finalData);
        onChange(finalData);
        setShowImportModal(false);
        setImportText('');
        setImportedFileName(file.name);
        setTimeout(() => setImportedFileName(null), 3000); 
        alert("Resume imported and added to your list successfully!");
      }

    } catch (error) {
      console.error("File processing error:", error);
      alert("Failed to process file. Please try again.");
    } finally {
      setIsImporting(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleTextImport = () => {
    if (resumeProfiles.length >= 5) {
        alert("You have reached the limit of 5 imported resumes.");
        return;
    }
    if (!importText.trim()) return;
    try {
      const json = JSON.parse(importText);
      const newData = normalizeImportData(json);
      addProfile("Imported Text JSON", newData);
      onChange(newData);
      setShowImportModal(false);
      setImportText('');
      setImportedFileName("Imported JSON");
      setTimeout(() => setImportedFileName(null), 3000);
      alert("Resume imported successfully!");
    } catch (error) {
      alert("Invalid JSON text. Please check the format.");
    }
  };

  // Paste handler for the modal
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (!showImportModal) return;
      if (e.clipboardData?.files && e.clipboardData.files.length > 0) {
        e.preventDefault();
        processFile(e.clipboardData.files[0]);
        return;
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [showImportModal, resumeProfiles]); 

  const handleExportJson = () => {
    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `resume-${data.fullName.replace(/\s+/g, '-').toLowerCase()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyJson = async () => {
      const dataStr = JSON.stringify(data, null, 2);
      try {
        await navigator.clipboard.writeText(dataStr);
        setCopySuccess(true);
        setTimeout(() => setCopySuccess(false), 2000);
      } catch (err) {
        console.error('Failed to copy: ', err);
      }
  };

  // --- Render Helpers ---

  const SectionHeader = ({ title, icon: Icon, id }: { title: string, icon: any, id: string }) => (
    <button 
      onClick={() => toggleSection(id)}
      className={`w-full flex items-center justify-between p-4 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors ${activeSection === id ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}
    >
      <div className="flex items-center gap-3">
        <Icon size={18} />
        <span className="font-semibold text-sm uppercase tracking-wide">{title}</span>
      </div>
      {activeSection === id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
    </button>
  );

  const inputClass = "w-full p-2 border border-slate-200 dark:border-slate-700 rounded text-sm focus:ring-2 focus:ring-blue-500 outline-none text-black dark:text-slate-100 bg-white dark:bg-slate-800 placeholder-slate-400 dark:placeholder-slate-500 transition-colors";
  const labelClass = "block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1";

  const allTemplates: { id: TemplateId; name: string }[] = [
    { id: 'classic', name: 'Classic' },
    { id: 'modern', name: 'Modern Sidebar' },
    { id: 'executive', name: 'Executive' },
    { id: 'minimalist', name: 'Minimalist' },
    { id: 'creative', name: 'Creative' },
    { id: 'tech', name: 'Tech Mono' },
    { id: 'corporate', name: 'Corporate Blue' },
    { id: 'timeline', name: 'Visual Timeline' },
    { id: 'elegant', name: 'Elegant Serif' },
    { id: 'grid', name: 'Structured Grid' },
    { id: 'compact', name: 'Compact Density' },
    { id: 'bold', name: 'Bold Header' },
    { id: 'artistic', name: 'Artistic Left' },
    { id: 'swiss', name: 'Swiss Clean' },
    { id: 'warm', name: 'Warm Accent' },
  ];

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 overflow-y-auto custom-scrollbar transition-colors relative">
      
      {/* Templates Selection */}
      <SectionHeader title="Select Template" icon={LayoutTemplate} id="templates" />
      {activeSection === 'templates' && (
        <div className="p-5 bg-white dark:bg-slate-900 animate-fade-in space-y-6">
            
            {/* 1. Resume Source Data */}
            <div>
               <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                 <Database size={12} /> Resume Source ({resumeProfiles.length}/5)
               </h3>
               
               <div className="flex flex-col gap-2">
                  {resumeProfiles.map(profile => (
                    <div 
                      key={profile.id}
                      onClick={() => !editingId && loadProfile(profile)}
                      className={`flex items-center justify-between p-2 rounded-lg border transition-all ${
                         data.fullName === profile.data.fullName && data.experience[0]?.company === profile.data.experience[0]?.company // Simple check for "active"
                         ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-sm' 
                         : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                      } ${!editingId ? 'cursor-pointer' : ''}`}
                    >
                       {editingId === profile.id ? (
                           <div className="flex items-center gap-2 w-full" onClick={(e) => e.stopPropagation()}>
                                <input 
                                    type="text" 
                                    value={tempName}
                                    onChange={(e) => setTempName(e.target.value)}
                                    onKeyDown={handleRenameKeyDown}
                                    className="flex-1 min-w-0 p-1 text-sm border border-blue-400 rounded bg-white dark:bg-slate-800 outline-none text-slate-800 dark:text-slate-100"
                                    autoFocus
                                    onClick={(e) => e.stopPropagation()}
                                />
                                <button onClick={handleRenameSave} className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded"><Check size={14}/></button>
                                <button onClick={handleRenameCancel} className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded"><X size={14}/></button>
                           </div>
                       ) : (
                           <>
                               <div className="flex items-center gap-3 overflow-hidden">
                                  <div className="bg-slate-100 dark:bg-slate-800 p-1.5 rounded flex-shrink-0">
                                     <File size={14} className="text-slate-600 dark:text-slate-400" />
                                  </div>
                                  <div className="min-w-0">
                                     <div className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">{profile.name}</div>
                                     <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{profile.date} • {profile.data.fullName}</div>
                                  </div>
                               </div>
                               <div className="flex items-center">
                                   <button 
                                    onClick={(e) => handleRenameStart(e, profile)} 
                                    className="p-1.5 text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 transition-colors"
                                    title="Rename Profile"
                                   >
                                     <Pencil size={14} />
                                   </button>
                                   <button 
                                    onClick={(e) => deleteProfile(profile.id, e)} 
                                    className="p-1.5 text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                                    title="Delete Profile"
                                   >
                                     <Trash2 size={14} />
                                   </button>
                               </div>
                           </>
                       )}
                    </div>
                  ))}

                  {/* Add New Button */}
                  {resumeProfiles.length < 5 ? (
                      <button
                      onClick={() => setShowImportModal(true)}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      disabled={isImporting}
                      className={`relative p-3 rounded-lg border-2 border-dashed transition-all flex items-center justify-center gap-2 group w-full ${
                        dragActive 
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                        : (importedFileName ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-800')
                      }`}
                    >
                      {isImporting ? (
                          <Loader2 size={16} className="animate-spin text-blue-600 dark:text-blue-400" />
                      ) : (
                          <Plus size={16} className={`transition-colors ${dragActive ? 'text-blue-600' : 'text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400'}`} />
                      )}
                      <span className={`text-xs font-medium transition-colors ${
                          dragActive ? 'text-blue-600' : (importedFileName ? 'text-green-700 dark:text-green-300' : 'text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400')
                      }`}>
                          {isImporting ? 'Scanning...' : dragActive ? 'Drop File to Add' : (importedFileName ? `Imported: ${importedFileName}` : 'Import New Resume')}
                      </span>
                    </button>
                  ) : (
                    <div className="text-xs text-center p-2 text-orange-600 bg-orange-50 dark:bg-orange-900/10 rounded border border-orange-200 dark:border-orange-800">
                      Limit reached. Delete a resume to add more.
                    </div>
                  )}
               </div>
            </div>

            <div className="h-px bg-slate-100 dark:bg-slate-800"></div>

            {/* 2. Visual Layout */}
            <div>
              <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                 <LayoutTemplate size={12} /> Visual Layout
               </h3>
              <div className="grid grid-cols-2 gap-3">
                {allTemplates.map(t => (
                  <button
                    key={t.id}
                    onClick={() => onTemplateChange(t.id)}
                    className={`relative p-3 rounded-lg border text-left transition-all hover:shadow-md ${
                      template === t.id 
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-1 ring-blue-500' 
                        : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 bg-slate-50 dark:bg-slate-800/50'
                    }`}
                  >
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 pr-4 leading-tight">{t.name}</span>
                        {template === t.id && <div className="absolute top-2 right-2 bg-blue-500 rounded-full p-0.5"><Check size={8} className="text-white" /></div>}
                      </div>
                  </button>
                ))}
              </div>
            </div>
        </div>
      )}
      
      {/* Personal Info */}
      <SectionHeader title="Personal Details" icon={User} id="personal" />
      {activeSection === 'personal' && (
        <div className="p-5 space-y-4 bg-white dark:bg-slate-900 animate-fade-in transition-colors">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Full Name</label>
              <input type="text" value={data.fullName} onChange={e => handleInputChange('fullName', e.target.value)} className={inputClass} placeholder="John Doe" />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input type="email" value={data.email} onChange={e => handleInputChange('email', e.target.value)} className={inputClass} placeholder="john@example.com" />
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <input type="text" value={data.phone} onChange={e => handleInputChange('phone', e.target.value)} className={inputClass} placeholder="(555) 123-4567" />
            </div>
            <div>
              <label className={labelClass}>Location</label>
              <input type="text" value={data.location} onChange={e => handleInputChange('location', e.target.value)} className={inputClass} placeholder="City, State" />
            </div>
            <div>
              <label className={labelClass}>LinkedIn (Optional)</label>
              <input type="text" value={data.linkedin} onChange={e => handleInputChange('linkedin', e.target.value)} className={inputClass} placeholder="linkedin.com/in/..." />
            </div>
             <div>
              <label className={labelClass}>Website (Optional)</label>
              <input type="text" value={data.website} onChange={e => handleInputChange('website', e.target.value)} className={inputClass} placeholder="yourportfolio.com" />
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      <SectionHeader title="Professional Summary" icon={FileText} id="summary" />
      {activeSection === 'summary' && (
        <div className="p-5 bg-white dark:bg-slate-900 animate-fade-in transition-colors">
           <div className="relative">
             <label className={`${labelClass} flex justify-between`}>
                <span>Bio / Summary</span>
                <button 
                  onClick={() => handleAiPolish('summary', data.summary, 'Professional Resume Summary', (v) => handleInputChange('summary', v))}
                  className="flex items-center gap-1 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 text-xs font-medium"
                  disabled={!!isPolishing}
                >
                   {isPolishing === 'summary' ? 'Writing...' : <><Wand2 size={12}/> AI Polish</>}
                </button>
             </label>
             <textarea 
                value={data.summary} 
                onChange={e => handleInputChange('summary', e.target.value)} 
                className={`${inputClass} min-h-[120px]`}
                placeholder="Experienced professional with..."
             />
           </div>
        </div>
      )}

      {/* Experience */}
      <SectionHeader title="Experience" icon={Briefcase} id="experience" />
      {activeSection === 'experience' && (
        <div className="p-5 bg-white dark:bg-slate-900 animate-fade-in space-y-6 transition-colors">
          <button onClick={addExperience} className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
            <Plus size={16} /> Add Position
          </button>
          
          {data.experience.map((exp, index) => (
            <div key={exp.id} className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg relative group transition-colors">
              <button onClick={() => removeExperience(exp.id)} className="absolute top-2 right-2 text-slate-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 size={16} />
              </button>
              
              <div className="grid grid-cols-2 gap-3 mb-3">
                <input 
                  placeholder="Job Title" 
                  value={exp.role} 
                  onChange={(e) => handleExperienceChange(exp.id, 'role', e.target.value)}
                  className="col-span-2 p-2 font-medium border-b border-slate-200 dark:border-slate-700 focus:border-blue-500 outline-none text-black dark:text-slate-100 bg-transparent placeholder-slate-400 dark:placeholder-slate-600"
                />
                <input 
                  placeholder="Company" 
                  value={exp.company} 
                  onChange={(e) => handleExperienceChange(exp.id, 'company', e.target.value)}
                  className="p-2 text-sm border-b border-slate-200 dark:border-slate-700 focus:border-blue-500 outline-none text-black dark:text-slate-100 bg-transparent placeholder-slate-400 dark:placeholder-slate-600"
                />
                 <input 
                  placeholder="Location" 
                  value={exp.location} 
                  onChange={(e) => handleExperienceChange(exp.id, 'location', e.target.value)}
                  className="p-2 text-sm border-b border-slate-200 dark:border-slate-700 focus:border-blue-500 outline-none text-black dark:text-slate-100 bg-transparent placeholder-slate-400 dark:placeholder-slate-600"
                />
                 <input 
                  type="month"
                  placeholder="Start Date" 
                  value={exp.startDate} 
                  onChange={(e) => handleExperienceChange(exp.id, 'startDate', e.target.value)}
                  className="p-2 text-sm border-b border-slate-200 dark:border-slate-700 focus:border-blue-500 outline-none text-black dark:text-slate-100 bg-transparent placeholder-slate-400 dark:placeholder-slate-600"
                />
                <div className="flex items-center gap-2">
                  {!exp.current && (
                    <input 
                      type="month"
                      placeholder="End Date" 
                      value={exp.endDate} 
                      onChange={(e) => handleExperienceChange(exp.id, 'endDate', e.target.value)}
                      className="p-2 text-sm border-b border-slate-200 dark:border-slate-700 focus:border-blue-500 outline-none w-full text-black dark:text-slate-100 bg-transparent placeholder-slate-400 dark:placeholder-slate-600"
                    />
                  )}
                  <label className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={exp.current} 
                      onChange={(e) => handleExperienceChange(exp.id, 'current', e.target.checked)}
                      className="rounded border-slate-300 dark:border-slate-600"
                    /> Current
                  </label>
                </div>
              </div>

              <div className="relative mt-2">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs text-slate-400 dark:text-slate-500">Description / Achievements</label>
                  <button 
                    onClick={() => handleAiPolish(`exp-${exp.id}`, exp.description, `Job Description for ${exp.role} at ${exp.company}`, (v) => handleExperienceChange(exp.id, 'description', v))}
                    className="flex items-center gap-1 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 text-xs font-medium"
                    disabled={!!isPolishing}
                  >
                    {isPolishing === `exp-${exp.id}` ? 'Improving...' : <><Wand2 size={12}/> AI Enhance</>}
                  </button>
                </div>
                <textarea 
                  value={exp.description} 
                  onChange={(e) => handleExperienceChange(exp.id, 'description', e.target.value)}
                  className="w-full p-3 text-sm border border-slate-200 dark:border-slate-700 rounded min-h-[100px] focus:ring-2 focus:ring-blue-500 outline-none text-black dark:text-slate-100 bg-white dark:bg-slate-800 placeholder-slate-400 dark:placeholder-slate-600"
                  placeholder="• Achieved X by doing Y..."
                />
              </div>
            </div>
          ))}
        </div>
      )}

       {/* Education */}
       <SectionHeader title="Education" icon={GraduationCap} id="education" />
       {activeSection === 'education' && (
        <div className="p-5 bg-white dark:bg-slate-900 animate-fade-in space-y-4 transition-colors">
           {data.education.map((edu, idx) => (
             <div key={edu.id} className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg relative group transition-colors">
                <button 
                  onClick={() => onChange({...data, education: data.education.filter(e => e.id !== edu.id)})} 
                  className="absolute top-2 right-2 text-slate-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={16} />
                </button>
                <div className="grid grid-cols-1 gap-3">
                   <input 
                    placeholder="School / University" 
                    value={edu.school}
                    onChange={(e) => {
                      const newEdu = [...data.education];
                      newEdu[idx].school = e.target.value;
                      onChange({...data, education: newEdu});
                    }}
                    className="w-full p-2 font-medium border-b border-slate-200 dark:border-slate-700 focus:border-blue-500 outline-none text-black dark:text-slate-100 bg-transparent placeholder-slate-400 dark:placeholder-slate-600"
                   />
                   <div className="grid grid-cols-2 gap-3">
                      <input 
                        placeholder="Degree / Major" 
                        value={edu.degree}
                        onChange={(e) => {
                          const newEdu = [...data.education];
                          newEdu[idx].degree = e.target.value;
                          onChange({...data, education: newEdu});
                        }}
                        className="p-2 text-sm border-b border-slate-200 dark:border-slate-700 focus:border-blue-500 outline-none text-black dark:text-slate-100 bg-transparent placeholder-slate-400 dark:placeholder-slate-600"
                      />
                      <input 
                        type="month"
                        placeholder="Graduation Date" 
                        value={edu.graduationDate}
                        onChange={(e) => {
                          const newEdu = [...data.education];
                          newEdu[idx].graduationDate = e.target.value;
                          onChange({...data, education: newEdu});
                        }}
                        className="p-2 text-sm border-b border-slate-200 dark:border-slate-700 focus:border-blue-500 outline-none text-black dark:text-slate-100 bg-transparent placeholder-slate-400 dark:placeholder-slate-600"
                      />
                   </div>
                   <input 
                        placeholder="Location" 
                        value={edu.location}
                        onChange={(e) => {
                          const newEdu = [...data.education];
                          newEdu[idx].location = e.target.value;
                          onChange({...data, education: newEdu});
                        }}
                        className="p-2 text-sm border-b border-slate-200 dark:border-slate-700 focus:border-blue-500 outline-none text-black dark:text-slate-100 bg-transparent placeholder-slate-400 dark:placeholder-slate-600"
                      />
                </div>
             </div>
           ))}
           <button 
            onClick={() => onChange({...data, education: [...data.education, { id: Date.now().toString(), school: '', degree: '', location: '', graduationDate: '' }]})} 
            className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
          >
            <Plus size={16} /> Add Education
          </button>
        </div>
       )}

      {/* Skills */}
      <SectionHeader title="Skills" icon={Layers} id="skills" />
      {activeSection === 'skills' && (
        <div className="p-5 bg-white dark:bg-slate-900 animate-fade-in transition-colors">
           <div className="flex justify-between items-center mb-2">
            <label className={labelClass}>Comma separated skills</label>
             <button 
                  onClick={handleGenerateSkills}
                  className="flex items-center gap-1 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 text-xs font-medium"
                  disabled={!!isPolishing}
                >
                  {isPolishing === 'skills' ? 'Thinking...' : <><Wand2 size={12}/> Suggest Skills</>}
              </button>
           </div>
           <textarea 
            value={data.skills} 
            onChange={e => handleInputChange('skills', e.target.value)} 
            className={`${inputClass} min-h-[100px]`}
            placeholder="Java, Python, Project Management, Public Speaking..."
           />
        </div>
      )}

      {/* Projects */}
       <SectionHeader title="Projects" icon={Hammer} id="projects" />
       {activeSection === 'projects' && (
        <div className="p-5 bg-white dark:bg-slate-900 animate-fade-in space-y-4 transition-colors">
           {data.projects.map((proj, idx) => (
             <div key={proj.id} className="p-4 border border-slate-200 dark:border-slate-700 rounded-lg relative group transition-colors">
                <button 
                  onClick={() => onChange({...data, projects: data.projects.filter(p => p.id !== proj.id)})} 
                  className="absolute top-2 right-2 text-slate-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={16} />
                </button>
                <div className="space-y-3">
                   <div className="grid grid-cols-2 gap-3">
                      <input 
                        placeholder="Project Name" 
                        value={proj.name}
                        onChange={(e) => {
                          const newProj = [...data.projects];
                          newProj[idx].name = e.target.value;
                          onChange({...data, projects: newProj});
                        }}
                        className="p-2 font-medium border-b border-slate-200 dark:border-slate-700 focus:border-blue-500 outline-none text-black dark:text-slate-100 bg-transparent placeholder-slate-400 dark:placeholder-slate-600"
                      />
                       <input 
                        placeholder="Link (optional)" 
                        value={proj.link}
                        onChange={(e) => {
                          const newProj = [...data.projects];
                          newProj[idx].link = e.target.value;
                          onChange({...data, projects: newProj});
                        }}
                        className="p-2 text-sm border-b border-slate-200 dark:border-slate-700 focus:border-blue-500 outline-none text-blue-600 dark:text-blue-400 bg-transparent placeholder-slate-400 dark:placeholder-slate-600"
                      />
                   </div>
                   <textarea 
                      placeholder="Project Description" 
                      value={proj.description}
                      onChange={(e) => {
                        const newProj = [...data.projects];
                        newProj[idx].description = e.target.value;
                        onChange({...data, projects: newProj});
                      }}
                      className="w-full p-2 text-sm border border-slate-200 dark:border-slate-700 rounded min-h-[60px] focus:ring-2 focus:ring-blue-500 outline-none text-black dark:text-slate-100 bg-white dark:bg-slate-800 placeholder-slate-400 dark:placeholder-slate-600"
                   />
                </div>
             </div>
           ))}
           <button 
            onClick={() => onChange({...data, projects: [...data.projects, { id: Date.now().toString(), name: '', description: '', link: '' }]})} 
            className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
          >
            <Plus size={16} /> Add Project
          </button>
        </div>
       )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in">
             <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Import Resume Data</h3>
                <button onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                  <X size={20} />
                </button>
             </div>
             
             <div className="p-6 space-y-6">
                {/* Drag & Drop Zone */}
                <div 
                  className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
                    dragActive 
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                      : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800'
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                   <FileJson size={40} className={`mx-auto mb-3 ${dragActive ? 'text-blue-500' : 'text-slate-400'}`} />
                   <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Drag & drop your resume here</p>
                   <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">(PDF, Image, or JSON)</p>
                   <button 
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isImporting}
                      className="px-4 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors shadow-sm disabled:opacity-50"
                   >
                     {isImporting ? "Scanning File..." : "Browse Files"}
                   </button>
                   <input 
                      ref={fileInputRef}
                      type="file" 
                      accept=".json, .pdf, .png, .jpg, .jpeg"
                      className="hidden" 
                      onChange={handleFileChange}
                   />
                </div>

                <div className="flex items-center gap-4">
                   <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
                   <span className="text-xs text-slate-400 uppercase font-medium">Or Paste Data</span>
                   <div className="h-px bg-slate-200 dark:bg-slate-700 flex-1"></div>
                </div>

                {/* Text Area */}
                <div>
                   <textarea 
                      value={importText}
                      onChange={(e) => setImportText(e.target.value)}
                      placeholder='Paste your resume JSON here...'
                      className="w-full h-32 p-3 text-sm border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-black dark:text-slate-100 bg-white dark:bg-slate-900 placeholder-slate-400 font-mono resize-none"
                   />
                   <div className="flex justify-between items-center mt-3">
                      <div className="flex gap-2">
                        <button onClick={handleExportJson} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-600 dark:text-slate-400 font-medium transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
                           <Download size={14} /> Download JSON
                        </button>
                        <button onClick={handleCopyJson} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-600 dark:text-slate-400 font-medium transition-colors border border-transparent hover:border-slate-200 dark:hover:border-slate-700">
                           {copySuccess ? <Check size={14} className="text-green-500" /> : <Clipboard size={14} />}
                           {copySuccess ? "Copied!" : "Copy JSON"}
                        </button>
                      </div>
                      
                      <button 
                        onClick={handleTextImport}
                        disabled={!importText.trim()}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Import Text
                      </button>
                   </div>
                </div>
             </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ResumeEditor;