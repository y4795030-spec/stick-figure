import { useState, useCallback } from 'react';
import { ProjectData } from '../types';
import { STAGES } from '../constants';

export const useYouTubeWorkflow = () => {
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [projectData, setProjectData] = useState<ProjectData>({});
  const [completedStages, setCompletedStages] = useState<Set<number>>(new Set());

  const goToNextStage = useCallback(() => {
    setCompletedStages(prev => new Set(prev).add(currentStageIndex));
    if (currentStageIndex < STAGES.length - 1) {
      setCurrentStageIndex(prev => prev + 1);
    }
  }, [currentStageIndex]);

  const updateProjectData = useCallback((data: Partial<ProjectData>) => {
    setProjectData(prev => ({ ...prev, ...data }));
  }, []);

  // FIX: Added skipToStage function to allow jumping to a specific workflow stage.
  const skipToStage = useCallback((stageIndex: number) => {
    if (stageIndex > currentStageIndex && stageIndex < STAGES.length) {
      const stagesToComplete = Array.from({ length: stageIndex - currentStageIndex }, (_, i) => currentStageIndex + i);
      setCompletedStages(prev => {
        const newCompleted = new Set(prev);
        stagesToComplete.forEach(idx => newCompleted.add(idx));
        return newCompleted;
      });
      setCurrentStageIndex(stageIndex);
    }
  }, [currentStageIndex]);

  const resetWorkflow = useCallback(() => {
    const nicheData = {
        saved_niche: projectData.saved_niche,
        target_country: projectData.target_country,
    };
    setCurrentStageIndex(2); // Start from stage 3 (Content Format)
    setProjectData(nicheData);
    setCompletedStages(new Set([0, 1])); // Keep stage 1 & 2 as completed
  }, [projectData.saved_niche, projectData.target_country]);


  return {
    currentStageIndex,
    projectData,
    completedStages,
    goToNextStage,
    updateProjectData,
    resetWorkflow,
    // FIX: Export skipToStage
    skipToStage,
  };
};
