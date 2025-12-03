import React, { useState, useRef, useEffect } from 'react';
import { ResumeData, INITIAL_RESUME, AtsAnalysis, TemplateId, User } from './types';
import ResumeEditor from './components/ResumeEditor';
import ResumePreview from './components/ResumePreview';
import AuthPage from './components/AuthPage';
import { analyzeResume } from './services/geminiService';
import { FileDown, FileSearch, Loader2, ZoomIn, ZoomOut, CheckCircle, AlertCircle, X, Moon, Sun, LogOut, User as UserIcon, ChevronDown, Download, FileJson, Printer } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [resumeData, setResumeData] = useState<ResumeData>(INITIAL_RESUME);
  const [zoom, setZoom] = useState(0.8);
  const [showAtsModal, setShowAtsModal] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [atsAnalysis, setAtsAnalysis] = useState<AtsAnalysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [template, setTemplate] = useState<TemplateId>('classic');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);

  // Initialize dark mode from system preference
  useEffect(() => {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
    }
  }, []);

  // Check for logged in user session on mount
  useEffect(() => {
    const sessionUser = localStorage.getItem('resumatch_session');
    if (sessionUser) {
      try {
        setUser(JSON.parse(sessionUser));
      } catch (e) {
        console.error("Invalid session");
      }
    }
  }, []);

  // Apply dark mode class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Load User-Specific Data when User changes
  useEffect(() => {
    if (!user) return;

    // Load Resume Data
    const savedData = localStorage.getItem(`resumeData_${user.id}`);
    if (savedData) {
      try {
        setResumeData(JSON.parse(savedData));
      } catch (e) {
        setResumeData(INITIAL_RESUME);
      }
    } else {
      setResumeData(INITIAL_RESUME);
    }

    // Load Template
    const savedTemplate = localStorage.getItem(`resumeTemplate_${user.id}`);
    if (savedTemplate) {
        setTemplate(savedTemplate as TemplateId);
    } else {
        setTemplate('classic');
    }
  }, [user]);

  // Save User-Specific Data on change
  useEffect(() => {
    if (!user) return;
    localStorage.setItem(`resumeData_${user.id}`, JSON.stringify(resumeData));
  }, [resumeData, user]);

  useEffect(() => {
    if (!user) return;
    localStorage.setItem(`resumeTemplate_${user.id}`, template);
  }, [template, user]);


  const handlePrint = () => {
    window.print();
    setShowDownloadMenu(false);
  };

  const handleDownloadPdf = () => {
    const element = document.getElementById('resume-preview-content');
    if (!element) return;
    
    // Create a clone to strip the scaling transform applied for preview in the UI
    const clone = element.cloneNode(true) as HTMLElement;
    clone.style.transform = 'scale(1)';
    clone.style.margin = '0';
    clone.style.boxShadow = 'none';
    
    // Container for off-screen rendering
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.top = '-10000px';
    container.style.left = '0';
    container.style.zIndex = '-100';
    container.appendChild(clone);
    document.body.appendChild(container);

    const opt = {
      margin: 0,
      filename: `${resumeData.fullName.replace(/\s+/g, '-').toLowerCase()}_resume.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // @ts-ignore
    if (window.html2pdf) {
        // @ts-ignore
        window.html2pdf().set(opt).from(clone).save().then(() => {
            document.body.removeChild(container);
            setShowDownloadMenu(false);
        }).catch((err: any) => {
            console.error(err);
            document.body.removeChild(container);
            alert("Error generating PDF. Please try again.");
        });
    } else {
        alert("PDF generator is loading... please wait a moment and try again.");
    }
  };

  const handleExportJson = () => {
    const dataStr = JSON.stringify(resumeData, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `resume-${resumeData.fullName.replace(/\s+/g, '-').toLowerCase()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowDownloadMenu(false);
  };

  const handleRunAtsCheck = async () => {
    if (!jobDescription.trim()) return;
    setAnalyzing(true);
    setAtsAnalysis(null);
    try {
      const result = await analyzeResume(resumeData, jobDescription);
      setAtsAnalysis(result);
    } catch (error) {
      alert("Failed to analyze resume. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleLogin = (loggedInUser: User) => {
    setUser(loggedInUser);
    localStorage.setItem('resumatch_session', JSON.stringify(loggedInUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('resumatch_session');
    setShowUserMenu(false);
  };

  if (!user) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <AuthPage onLogin={handleLogin} />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-100 dark:bg-slate-950 transition-colors duration-200">
      
      {/* Left Panel: Editor */}
      <div className="w-full md:w-[450px] lg:w-[500px] h-full flex-shrink-0 z-10 shadow-xl print:hidden flex flex-col bg-white dark:bg-slate-900 border-r dark:border-slate-800 transition-colors duration-200">
        <div className="h-16 border-b border-slate-200 dark:border-slate-800 flex items-center px-6 bg-slate-900 dark:bg-slate-950 text-white justify-between transition-colors duration-200 relative">
           <h1 className="font-bold text-lg tracking-tight flex items-center gap-2">
             <span className="bg-blue-500 w-2 h-6 rounded-sm inline-block"></span>
             ResuMatch AI
           </h1>
           
           <div className="relative">
             <button 
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 text-sm font-medium hover:bg-slate-800 px-2 py-1 rounded transition-colors"
             >
                {user.avatar ? (
                    <img src={user.avatar} alt="User" className="w-6 h-6 rounded-full" />
                ) : (
                    <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center text-xs">
                        {user.name.charAt(0)}
                    </div>
                )}
                <span className="hidden sm:inline">{user.name.split(' ')[0]}</span>
                <ChevronDown size={14} className="text-slate-400" />
             </button>

             {/* User Dropdown */}
             {showUserMenu && (
                <>
                <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)}></div>
                <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-slate-900 rounded-lg shadow-lg border border-slate-200 dark:border-slate-800 z-20 py-1 overflow-hidden animate-fade-in">
                    <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                        <p className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">{user.name}</p>
                        <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                    <button 
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 flex items-center gap-2 transition-colors"
                    >
                        <LogOut size={14} /> Sign Out
                    </button>
                </div>
                </>
             )}
           </div>
        </div>
        <div className="flex-1 overflow-hidden">
          <ResumeEditor 
            data={resumeData} 
            onChange={setResumeData} 
            template={template} 
            onTemplateChange={setTemplate} 
            userId={user.id}
          />
        </div>
      </div>

      {/* Right Panel: Preview */}
      <div className="flex-1 h-full flex flex-col relative overflow-hidden print:w-full print:h-full print:overflow-visible">
        
        {/* Toolbar */}
        <div className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 shadow-sm print:hidden transition-colors duration-200">
          <div className="flex items-center gap-2">
            <button onClick={() => setZoom(Math.max(0.4, zoom - 0.1))} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-600 dark:text-slate-300" title="Zoom Out">
              <ZoomOut size={18} />
            </button>
            <span className="text-xs font-mono text-slate-400 min-w-[3rem] text-center">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(Math.min(1.5, zoom + 0.1))} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-600 dark:text-slate-300" title="Zoom In">
              <ZoomIn size={18} />
            </button>
          </div>
          
          <div className="flex items-center gap-3">
             <button
               onClick={() => setDarkMode(!darkMode)}
               className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-yellow-400 transition-colors"
               title="Toggle Dark Mode"
             >
               {darkMode ? <Sun size={20} /> : <Moon size={20} />}
             </button>
             <button 
              onClick={() => setShowAtsModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/50 font-medium text-sm transition-colors border border-purple-200 dark:border-purple-800"
            >
              <FileSearch size={16} />
              ATS Check
            </button>
            
            {/* Download Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setShowDownloadMenu(!showDownloadMenu)}
                className="flex items-center gap-2 px-4 py-2 bg-slate-900 dark:bg-slate-700 text-white rounded-lg hover:bg-slate-800 dark:hover:bg-slate-600 font-medium text-sm transition-colors shadow-sm"
              >
                <Download size={16} />
                Download
                <ChevronDown size={14} className={`transition-transform duration-200 ${showDownloadMenu ? 'rotate-180' : ''}`} />
              </button>

              {showDownloadMenu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setShowDownloadMenu(false)}></div>
                  <div className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-lg shadow-xl border border-slate-200 dark:border-slate-800 z-20 py-2 animate-fade-in overflow-hidden">
                     <div className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        Export Options
                     </div>
                     
                     {/* 1. Direct Download PDF */}
                     <button 
                       onClick={handleDownloadPdf}
                       className="w-full text-left px-4 py-3 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-start gap-3 transition-colors group"
                     >
                       <div className="p-2 bg-blue-50 dark:bg-blue-900/20 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/40 rounded-lg text-blue-500 transition-colors">
                         <FileDown size={18} />
                       </div>
                       <div>
                         <span className="font-semibold block text-slate-800 dark:text-slate-100">Download PDF</span>
                         <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">Save directly to device</span>
                       </div>
                     </button>
                     
                     {/* 2. Print / Save as PDF */}
                     <button 
                       onClick={handlePrint}
                       className="w-full text-left px-4 py-3 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-start gap-3 transition-colors group"
                     >
                       <div className="p-2 bg-slate-100 dark:bg-slate-800 group-hover:bg-slate-200 dark:group-hover:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-400 transition-colors">
                         <Printer size={18} />
                       </div>
                       <div>
                         <span className="font-semibold block text-slate-800 dark:text-slate-100">Print / Save as PDF</span>
                         <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">High fidelity vector print</span>
                       </div>
                     </button>
                     
                     {/* 3. JSON Data */}
                     <button 
                       onClick={handleExportJson}
                       className="w-full text-left px-4 py-3 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-start gap-3 transition-colors group"
                     >
                       <div className="p-2 bg-green-50 dark:bg-green-900/20 group-hover:bg-green-100 dark:group-hover:bg-green-900/40 rounded-lg text-green-500 transition-colors">
                         <FileJson size={18} />
                       </div>
                       <div>
                         <span className="font-semibold block text-slate-800 dark:text-slate-100">JSON Data</span>
                         <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5">Backup for future editing</span>
                       </div>
                     </button>
                  </div>
                </>
              )}
            </div>

          </div>
        </div>

        {/* Canvas Area */}
        <div className="flex-1 overflow-auto bg-slate-100 dark:bg-slate-950 p-8 flex justify-center items-start print:p-0 print:bg-white print:block transition-colors duration-200">
          <ResumePreview data={resumeData} scale={zoom} template={template} />
        </div>
      </div>

      {/* ATS Analysis Modal */}
      {showAtsModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 print:hidden">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden transition-colors duration-200">
            <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-800">
               <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                 <FileSearch className="text-purple-600 dark:text-purple-400" size={20} />
                 ATS Compliance Check
               </h2>
               <button onClick={() => setShowAtsModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                 <X size={20} />
               </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              {!atsAnalysis ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Paste the Job Description</label>
                    <textarea 
                      className="w-full h-40 p-3 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 outline-none text-sm text-black dark:text-slate-100 bg-white dark:bg-slate-800 placeholder-slate-400 dark:placeholder-slate-500"
                      placeholder="Paste the full JD text here..."
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                    ></textarea>
                  </div>
                  <button 
                    onClick={handleRunAtsCheck}
                    disabled={analyzing || !jobDescription.trim()}
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {analyzing ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle size={18} />}
                    {analyzing ? "Analyzing..." : "Scan Resume"}
                  </button>
                </div>
              ) : (
                <div className="space-y-6 animate-fade-in">
                   <div className="flex items-center justify-center mb-6">
                      <div className="relative">
                        <svg className="w-32 h-32 transform -rotate-90">
                          <circle cx="64" cy="64" r="60" fill="none" stroke="#e2e8f0" strokeWidth="8" className="dark:stroke-slate-700" />
                          <circle 
                            cx="64" cy="64" r="60" fill="none" stroke={atsAnalysis.score > 70 ? "#22c55e" : atsAnalysis.score > 40 ? "#eab308" : "#ef4444"} 
                            strokeWidth="8" 
                            strokeDasharray="377" 
                            strokeDashoffset={377 - (377 * atsAnalysis.score) / 100}
                            className="transition-all duration-1000 ease-out"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-800 dark:text-slate-100">
                           <span className="text-3xl font-bold">{atsAnalysis.score}</span>
                           <span className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Match</span>
                        </div>
                      </div>
                   </div>

                   <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-lg border border-slate-100 dark:border-slate-700">
                      <h3 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase mb-2">Summary Feedback</h3>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{atsAnalysis.summaryFeedback}</p>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="border border-red-100 dark:border-red-900/30 bg-red-50 dark:bg-red-900/10 p-4 rounded-lg">
                         <h3 className="text-sm font-bold text-red-700 dark:text-red-400 uppercase mb-2 flex items-center gap-2">
                           <AlertCircle size={14} /> Missing Keywords
                         </h3>
                         <div className="flex flex-wrap gap-2">
                            {atsAnalysis.missingKeywords.map((kw, i) => (
                              <span key={i} className="px-2 py-1 bg-white dark:bg-slate-800 text-red-600 dark:text-red-400 text-xs font-medium rounded border border-red-100 dark:border-red-900/50">{kw}</span>
                            ))}
                         </div>
                      </div>
                      <div className="border border-blue-100 dark:border-blue-900/30 bg-blue-50 dark:bg-blue-900/10 p-4 rounded-lg">
                         <h3 className="text-sm font-bold text-blue-700 dark:text-blue-400 uppercase mb-2 flex items-center gap-2">
                           <CheckCircle size={14} /> Suggestions
                         </h3>
                         <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-2 list-disc pl-4">
                            {atsAnalysis.suggestions.map((sugg, i) => (
                              <li key={i}>{sugg}</li>
                            ))}
                         </ul>
                      </div>
                   </div>
                   
                   <button 
                    onClick={() => setAtsAnalysis(null)} 
                    className="w-full mt-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-medium transition-colors"
                   >
                     Analyze Another JD
                   </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
