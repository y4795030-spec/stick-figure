import React, { useState } from 'react';
import { ProjectData, VideoTemplate } from '../../types';
import Button from '../ui/Button';
import { TutorialIcon } from '../icons/TutorialIcon';
import { ReviewIcon } from '../icons/ReviewIcon';
import { VlogIcon } from '../icons/VlogIcon';
import { ListicleIcon } from '../icons/ListicleIcon';


interface VideoTemplateSelectionProps {
  updateProjectData: (data: Partial<ProjectData>) => void;
  goToNextStage: () => void;
}

const templates: { value: VideoTemplate; label: string; description: string; icon: React.ReactNode }[] = [
  { value: 'tutorial', label: 'فيديو تعليمي', description: 'شروحات ودروس لتعليم المشاهد مهارة معينة.', icon: <TutorialIcon /> },
  { value: 'review', label: 'مراجعة منتج', description: 'تقييم ومراجعة للمنتجات أو الخدمات.', icon: <ReviewIcon /> },
  { value: 'vlog', label: 'فلوج (Vlog)', description: 'مشاركة التجارب واليوميات بأسلوب شخصي.', icon: <VlogIcon /> },
  { value: 'listicle', label: 'قائمة (Listicle)', description: 'عرض معلومات على شكل قائمة، مثل "أفضل 10".', icon: <ListicleIcon /> },
];

const VideoTemplateSelection: React.FC<VideoTemplateSelectionProps> = ({ updateProjectData, goToNextStage }) => {
  const [selectedTemplate, setSelectedTemplate] = useState<VideoTemplate | null>(null);

  const handleSelect = (template: VideoTemplate) => {
    setSelectedTemplate(template);
  };

  const handleConfirm = () => {
    if (selectedTemplate) {
      updateProjectData({ video_template: selectedTemplate });
      goToNextStage();
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl mb-8">
        {templates.map((template) => (
          <button
            key={template.value}
            onClick={() => handleSelect(template.value as VideoTemplate)}
            className={`p-6 rounded-xl border-2 transition-all duration-300 text-center space-y-4 transform hover:-translate-y-1 flex flex-col items-center h-full ${
              selectedTemplate === template.value
                ? 'bg-blue-600/20 border-blue-500 shadow-lg shadow-blue-500/20'
                : 'bg-gray-700/50 border-gray-600 hover:border-gray-500'
            }`}
          >
            <div className="w-16 h-16 mx-auto bg-gray-800 rounded-full flex items-center justify-center text-blue-400 shrink-0">
              {template.icon}
            </div>
            <h3 className="text-xl font-bold text-white">{template.label}</h3>
            <p className="text-sm text-gray-400 flex-grow">{template.description}</p>
          </button>
        ))}
      </div>
      <Button onClick={handleConfirm} disabled={!selectedTemplate} className="w-full max-w-xs">
        تأكيد القالب والانتقال
      </Button>
    </div>
  );
};

export default VideoTemplateSelection;
