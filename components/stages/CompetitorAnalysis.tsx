import React, { useState } from 'react';
import { ProjectData, CompetitorInfo } from '../../types';
import { analyzeCompetitors } from '../../services/geminiService';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Spinner from '../ui/Spinner';
import { CheckIcon } from '../icons/CheckIcon';

const DollarIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <line x1="12" y1="1" x2="12" y2="23"></line>
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
  </svg>
);

interface CompetitorAnalysisProps {
  projectData: ProjectData;
  updateProjectData: (data: Partial<ProjectData>) => void;
  goToNextStage: () => void;
}

const CompetitorAnalysis: React.FC<CompetitorAnalysisProps> = ({ projectData, updateProjectData, goToNextStage }) => {
  const [analysis, setAnalysis] = useState<CompetitorInfo[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const nicheName = projectData.saved_niche?.name;

  const handleAnalyze = async () => {
    if (!nicheName) return;
    setIsLoading(true);
    const results = await analyzeCompetitors(nicheName);
    setAnalysis(results);
    setIsLoading(false);
  };

  const handleConfirm = () => {
    updateProjectData({ competitor_analysis: analysis });
    goToNextStage();
  };

  if (!nicheName) {
    return <p className="text-center text-yellow-400">الرجاء اختيار نيتش أولاً في المرحلة السابقة.</p>;
  }

  return (
    <div className="space-y-6">
      <Card className="text-center">
        <h3 className="text-xl font-bold text-white">تحليل المنافسين في نيتش "{nicheName}"</h3>
        <p className="text-gray-400 mt-2">
            اضغط على الزر أدناه لتحليل أهم الأفكار وعوامل النجاح في هذا النيتش.
        </p>
        <Button onClick={handleAnalyze} isLoading={isLoading} className="mt-4">
            ابدأ التحليل
        </Button>
      </Card>

      {isLoading && <Spinner />}

      {analysis.length > 0 && !isLoading && (
        <div className="space-y-4 animate-fade-in">
          <h3 className="text-xl font-bold text-white">نتائج التحليل:</h3>
          {analysis.map((info, index) => (
            <Card key={index}>
              <h4 className="text-lg font-bold text-blue-400 mb-2">{info.title}</h4>
              <p className="text-gray-300 italic border-r-4 border-gray-600 pr-4 mb-3">"{info.summary}"</p>
              <h5 className="font-semibold text-gray-200 mb-2">عوامل النجاح الرئيسية:</h5>
              <ul className="space-y-1">
                {info.success_factors.map((factor, i) => (
                  <li key={i} className="flex items-center gap-2 text-gray-300">
                    <CheckIcon className="w-5 h-5 text-green-400" />
                    <span>{factor}</span>
                  </li>
                ))}
              </ul>
               {info.monetization_strategies && info.monetization_strategies.length > 0 && (
                <div className="mt-4 pt-3 border-t border-gray-700">
                    <h5 className="font-semibold text-gray-200 mb-2">استراتيجيات تحقيق الدخل المحتملة:</h5>
                    <div className="flex flex-wrap gap-2">
                        {info.monetization_strategies.map((strategy, i) => (
                            <div key={i} className="flex items-center gap-2 text-sm bg-yellow-500/10 text-yellow-300 px-3 py-1 rounded-full">
                                <DollarIcon className="w-4 h-4" />
                                <span>{strategy}</span>
                            </div>
                        ))}
                    </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <div className="pt-4 border-t border-gray-700 flex justify-end">
        <Button onClick={handleConfirm} disabled={analysis.length === 0}>
            فهمت، الانتقال لتنسيق المحتوى
        </Button>
      </div>
    </div>
  );
};

export default CompetitorAnalysis;