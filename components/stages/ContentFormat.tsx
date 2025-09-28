
import React, { useState } from 'react';
import { ProjectData, VideoType } from '../../types';
import Button from '../ui/Button';
import { LongVideoIcon } from '../icons/LongVideoIcon';
import { ShortVideoIcon } from '../icons/ShortVideoIcon';
import { BothIcon } from '../icons/BothIcon';

interface ContentFormatProps {
  updateProjectData: (data: Partial<ProjectData>) => void;
  goToNextStage: () => void;
}

const options: { value: VideoType; label: string; icon: React.ReactNode }[] = [
  { value: 'long_videos_only', label: 'فيديوهات طويلة فقط', icon: <LongVideoIcon /> },
  { value: 'short_videos_only', label: 'فيديوهات قصيرة (Shorts)', icon: <ShortVideoIcon /> },
  { value: 'both', label: 'كلاهما', icon: <BothIcon /> },
];

const ContentFormat: React.FC<ContentFormatProps> = ({ updateProjectData, goToNextStage }) => {
  const [selectedType, setSelectedType] = useState<VideoType | null>(null);

  const handleSelect = (type: VideoType) => {
    setSelectedType(type);
  };

  const handleConfirm = () => {
    if (selectedType) {
      updateProjectData({ video_type: selectedType });
      goToNextStage();
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl mb-8">
        {options.map((option) => (
          <button
            key={option.value}
            onClick={() => handleSelect(option.value)}
            className={`p-6 rounded-xl border-2 transition-all duration-300 text-center space-y-4 transform hover:-translate-y-1 ${
              selectedType === option.value
                ? 'bg-blue-600/20 border-blue-500 shadow-lg shadow-blue-500/20'
                : 'bg-gray-700/50 border-gray-600 hover:border-gray-500'
            }`}
          >
            <div className="w-16 h-16 mx-auto bg-gray-800 rounded-full flex items-center justify-center">
              {option.icon}
            </div>
            <h3 className="text-xl font-bold text-white">{option.label}</h3>
          </button>
        ))}
      </div>

      <Button onClick={handleConfirm} disabled={!selectedType} className="w-full max-w-xs">
        تأكيد والانتقال للتالي
      </Button>
    </div>
  );
};

export default ContentFormat;
