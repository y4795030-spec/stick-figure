
import React from 'react';
import { Stage } from '../types';
import { CheckIcon } from './icons/CheckIcon';
import { LogoIcon } from './icons/LogoIcon';

interface StageSidebarProps {
  stages: Stage[];
  currentStageIndex: number;
  completedStages: Set<number>;
}

const StageSidebar: React.FC<StageSidebarProps> = ({ stages, currentStageIndex, completedStages }) => {
  return (
    <aside className="hidden md:flex flex-col w-72 bg-gray-900/50 border-l border-gray-700/50 p-6">
      <div className="flex items-center gap-3 mb-8">
        <LogoIcon />
        <h1 className="text-xl font-extrabold text-white tracking-tight">YouTube Automation</h1>
      </div>
      <nav className="flex-1">
        <ul>
          {stages.map((stage, index) => {
            const isCompleted = completedStages.has(index);
            const isActive = index === currentStageIndex;

            return (
              <li key={stage.stage_name} className="relative mb-3">
                <div className={`flex items-center p-3 rounded-lg transition-all duration-200 ${isActive ? 'bg-blue-600/20 text-blue-300' : isCompleted ? 'text-gray-400' : 'text-gray-500'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ml-4 border-2 ${isActive ? 'border-blue-400 bg-blue-500' : isCompleted ? 'border-green-500 bg-green-500/20' : 'border-gray-600'}`}>
                    {isCompleted && !isActive ? <CheckIcon className="w-5 h-5 text-green-400" /> : <span className={`font-bold ${isActive ? 'text-white' : 'text-gray-400'}`}>{index + 1}</span>}
                  </div>
                  <span className={`font-medium ${isActive ? 'text-white' : ''}`}>{stage.stage_name}</span>
                </div>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

export default StageSidebar;