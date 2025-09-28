import React, { useState } from 'react';
import { STAGES } from './constants';
import { useYouTubeWorkflow } from './hooks/useYouTubeWorkflow';
import StageSidebar from './components/StageSidebar';
import NicheSelection from './components/stages/NicheSelection';
import ContentFormat from './components/stages/ContentFormat';
import IdeaGeneration from './components/stages/IdeaGeneration';
import ScriptWriting from './components/stages/ScriptWriting';
import ScriptToScenes from './components/stages/ScriptToScenes';
import SeoOptimization from './components/stages/SeoOptimization';
import ThumbnailGeneration from './components/stages/ThumbnailGeneration';
import ProjectManagement from './components/stages/ProjectManagement';
import CompetitorAnalysis from './components/stages/CompetitorAnalysis';
import { LogoIcon } from './components/icons/LogoIcon';
import PexelsSearch from './components/PexelsSearch';
import VideoTemplateSelection from './components/stages/VideoTemplateSelection';

const App: React.FC = () => {
  const [activeTool, setActiveTool] = useState<'workflow' | 'pexels'>('workflow');
  
  const {
    currentStageIndex,
    projectData,
    completedStages,
    goToNextStage,
    updateProjectData,
    resetWorkflow,
    skipToStage,
  } = useYouTubeWorkflow();

  const CurrentStageComponent = () => {
    const props = { projectData, updateProjectData, goToNextStage };
    switch (currentStageIndex) {
      case 0: return <NicheSelection {...props} skipToStage={skipToStage} />;
      case 1: return <CompetitorAnalysis {...props} />;
      case 2: return <ContentFormat {...props} />;
      case 3: return <VideoTemplateSelection {...props} />;
      case 4: return <IdeaGeneration {...props} />;
      case 5: return <ScriptWriting {...props} />;
      case 6: return <ScriptToScenes {...props} />;
      case 7: return <SeoOptimization {...props} />;
      case 8: return <ThumbnailGeneration {...props} />;
      case 9: return <ProjectManagement {...props} resetWorkflow={resetWorkflow} />;
      default: return <div>مرحلة غير معروفة</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 flex flex-col">
        <header className="w-full flex items-center justify-between p-4 bg-gray-800 border-b border-gray-700/50 shrink-0">
             <div className="flex items-center gap-3">
                <LogoIcon />
                <h1 className="text-xl font-extrabold text-white tracking-tight">YouTube Automation</h1>
             </div>
             <div className="flex items-center gap-2 rounded-lg bg-gray-700/50 p-1">
                <button onClick={() => setActiveTool('workflow')} className={`px-4 py-2 text-sm font-bold rounded-md transition-colors ${activeTool === 'workflow' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-600/50'}`}>
                  أداة إنشاء المحتوى
                </button>
                <button onClick={() => setActiveTool('pexels')} className={`px-4 py-2 text-sm font-bold rounded-md transition-colors ${activeTool === 'pexels' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-600/50'}`}>
                  بحث في Pexels
                </button>
             </div>
        </header>
        
        <div className="flex-1 flex flex-row overflow-hidden">
            {activeTool === 'workflow' ? (
                <>
                    <StageSidebar
                        stages={STAGES}
                        currentStageIndex={currentStageIndex}
                        completedStages={completedStages}
                    />
                    <main className="flex-1 p-4 sm:p-6 md:p-10 flex flex-col">
                        <div className="flex-1 flex flex-col bg-gray-800/50 rounded-2xl border border-gray-700/50 shadow-2xl shadow-blue-500/10 overflow-hidden">
                            <div className="p-6 border-b border-gray-700/50">
                                <h2 className="text-2xl font-bold text-white">{STAGES[currentStageIndex]?.stage_name}</h2>
                                <p className="text-gray-400 mt-1">{STAGES[currentStageIndex]?.description}</p>
                            </div>
                            <div className="flex-1 p-6 overflow-y-auto">
                                <CurrentStageComponent />
                            </div>
                        </div>
                    </main>
                </>
            ) : (
                <PexelsSearch />
            )}
        </div>
    </div>
  );
};

export default App;