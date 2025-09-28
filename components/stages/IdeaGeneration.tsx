import React, { useState } from 'react';
import { ProjectData, IdeaMethod, IdeaInfo } from '../../types';
import { generateIdeas } from '../../services/geminiService';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Card from '../ui/Card';
import Spinner from '../ui/Spinner';
import Select from '../ui/Select';

interface IdeaGenerationProps {
  projectData: ProjectData;
  updateProjectData: (data: Partial<ProjectData>) => void;
  goToNextStage: () => void;
}

const IdeaGeneration: React.FC<IdeaGenerationProps> = ({ projectData, updateProjectData, goToNextStage }) => {
  const [method, setMethod] = useState<IdeaMethod>('deep_search');
  const [manualIdea, setManualIdea] = useState('');
  const [ideas, setIdeas] = useState<IdeaInfo[]>([]);
  const [selectedIdea, setSelectedIdea] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState('Arabic');

  const handleGenerateIdeas = async () => {
    if (!projectData.saved_niche?.name) return;
    setIsLoading(true);
    setIdeas([]);
    setSelectedIdea(null);
    const generated = await generateIdeas(projectData.saved_niche.name, language);
    setIdeas(generated);
    setIsLoading(false);
  };

  const handleConfirmSelection = () => {
    if (method === 'manual_input' && manualIdea) {
      updateProjectData({ idea_method: 'manual_input', selected_idea: manualIdea, manual_input_idea: manualIdea });
      goToNextStage();
    } else if (method === 'deep_search' && selectedIdea) {
      updateProjectData({ idea_method: 'deep_search', golden_ideas: ideas, selected_idea: selectedIdea, idea_language: language });
      goToNextStage();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center bg-gray-700/50 rounded-lg p-1 max-w-sm mx-auto">
        <button
          onClick={() => setMethod('deep_search')}
          className={`w-full py-2 px-4 rounded-md transition-colors duration-200 ${method === 'deep_search' ? 'bg-blue-600 text-white shadow' : 'text-gray-300'}`}
        >
          بحث عميق
        </button>
        <button
          onClick={() => setMethod('manual_input')}
          className={`w-full py-2 px-4 rounded-md transition-colors duration-200 ${method === 'manual_input' ? 'bg-blue-600 text-white shadow' : 'text-gray-300'}`}
        >
          إدخال يدوي
        </button>
      </div>

      {method === 'deep_search' ? (
        <div className="space-y-4 text-center">
            <Card className='max-w-2xl mx-auto'>
                <p className="text-gray-400 mb-4">البحث عن 5 أفكار فيديوهات رائجة في نيتش "{projectData.saved_niche?.name}".</p>
                <div className='flex items-end gap-4'>
                    <Select id="language" label="لغة الأفكار المستهدفة" value={language} onChange={e => setLanguage(e.target.value)} className="flex-grow">
                        <option value="Arabic">العربية</option>
                        <option value="English">الإنجليزية</option>
                        <option value="French">الفرنسية</option>
                        <option value="Spanish">الإسبانية</option>
                    </Select>
                    <Button onClick={handleGenerateIdeas} isLoading={isLoading} disabled={!projectData.saved_niche?.name}>
                        توليد الأفكار
                    </Button>
                </div>
            </Card>

          {isLoading && <Spinner />}
          
          {ideas.length > 0 && !isLoading && (
            <Card>
              <h3 className="text-xl font-bold mb-4 text-white">اختر أفضل فكرة:</h3>
              <div className="space-y-3">
                {ideas.map((idea, index) => (
                  <div
                    key={index}
                    onClick={() => setSelectedIdea(idea.title)}
                    className={`p-4 rounded-lg cursor-pointer transition-all text-right border-2 space-y-2 ${selectedIdea === idea.title ? 'bg-blue-600/30 border-blue-500' : 'bg-gray-800 border-gray-700 hover:border-gray-600'}`}
                  >
                    <p className="font-bold text-lg text-white">{idea.title}</p>
                    <p className="text-sm text-yellow-300 bg-yellow-500/10 px-2 py-1 rounded-md inline-block">
                        <span className='font-bold'>لماذا هي فكرة ذهبية؟</span> {idea.reason}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <Input
            id="manual_idea"
            label="أدخل فكرة الفيديو الخاصة بك"
            placeholder="مثال: كيف تبدأ الاستثمار في الأسهم للمبتدئين"
            value={manualIdea}
            onChange={(e) => setManualIdea(e.target.value)}
          />
        </div>
      )}

      <div className="pt-4 border-t border-gray-700 flex justify-end">
        <Button onClick={handleConfirmSelection} disabled={(!selectedIdea && method === 'deep_search') || (!manualIdea && method === 'manual_input')}>
          تأكيد الفكرة والانتقال
        </Button>
      </div>
    </div>
  );
};

export default IdeaGeneration;