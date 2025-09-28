import React, { useState, useCallback } from 'react';
import { ProjectData } from '../../types';
import { analyzeThumbnailStyle, createThumbnail } from '../../services/geminiService';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import Card from '../ui/Card';
import { UploadIcon } from '../icons/UploadIcon';
import { ImageIcon } from '../icons/ImageIcon';
import Input from '../ui/Input';

interface ThumbnailGenerationProps {
  projectData: ProjectData;
  updateProjectData: (data: Partial<ProjectData>) => void;
  goToNextStage: () => void;
}

type Step = 'analysis' | 'creation';

const ThumbnailGeneration: React.FC<ThumbnailGenerationProps> = ({ projectData, updateProjectData, goToNextStage }) => {
  const [step, setStep] = useState<Step>('analysis');
  const [sourceImages, setSourceImages] = useState<File[]>([]);
  const [styleId, setStyleId] = useState<string | null>(projectData.thumbnail_style_id || null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [thumbnailPrompt, setThumbnailPrompt] = useState<string | null>(null);
  const [thumbnailCustomText, setThumbnailCustomText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setSourceImages(Array.from(event.target.files));
    }
  };

  const handleAnalyzeStyle = async () => {
    if (sourceImages.length === 0) return;
    setIsLoading(true);
    const id = await analyzeThumbnailStyle(sourceImages);
    setStyleId(id);
    updateProjectData({ thumbnail_style_id: id });
    setIsLoading(false);
    setStep('creation');
  };

  const handleCreateThumbnail = useCallback(async () => {
    if (!styleId || !projectData.seo?.title || !projectData.selected_idea) return;
    setIsLoading(true);
    setThumbnailUrl(null);
    const result = await createThumbnail(styleId, projectData.seo.title, projectData.selected_idea, thumbnailCustomText, projectData.video_template);
    setThumbnailUrl(result.url);
    setThumbnailPrompt(result.prompt);
    setIsLoading(false);
  }, [styleId, projectData.seo?.title, projectData.selected_idea, thumbnailCustomText, projectData.video_template]);

  const handleConfirm = () => {
    if (thumbnailUrl && thumbnailPrompt) {
      updateProjectData({ 
        thumbnail_url: thumbnailUrl, 
        thumbnail_generation_prompt: thumbnailPrompt,
        thumbnail_custom_text: thumbnailCustomText,
      });
      goToNextStage();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center bg-gray-700/50 rounded-lg p-1 max-w-sm mx-auto">
        <button
          onClick={() => setStep('analysis')}
          className={`w-full py-2 px-4 rounded-md transition-colors duration-200 ${step === 'analysis' ? 'bg-blue-600 text-white shadow' : 'text-gray-300'}`}
        >
          1. تحليل الأسلوب
        </button>
        <button
          onClick={() => setStep('creation')}
          disabled={!styleId}
          className={`w-full py-2 px-4 rounded-md transition-colors duration-200 disabled:opacity-50 ${step === 'creation' ? 'bg-blue-600 text-white shadow' : 'text-gray-300'}`}
        >
          2. إنشاء الصورة
        </button>
      </div>

      {step === 'analysis' && (
        <Card>
          <h3 className="text-xl font-bold mb-4">تحليل أسلوب الصور المصغرة</h3>
          <p className="text-gray-400 mb-4">
            قم برفع مجموعة من الصور المصغرة (حتى 50 صورة) من قنوات ناجحة في نفس النيتش لتحليل وإنشاء أسلوب فريد.
          </p>
          <div className="border-2 border-dashed border-gray-600 rounded-lg p-8 text-center">
            <UploadIcon className="mx-auto h-12 w-12 text-gray-500" />
            <label htmlFor="file-upload" className="relative cursor-pointer bg-gray-800 rounded-md font-medium text-blue-400 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-offset-gray-900 focus-within:ring-blue-500">
              <span>اختر الملفات</span>
              <input id="file-upload" name="file-upload" type="file" multiple className="sr-only" onChange={handleFileChange} />
            </label>
            <p className="text-xs text-gray-500 mt-1">PNG, JPG, GIF up to 10MB</p>
            {sourceImages.length > 0 && <p className="text-green-400 mt-2">{sourceImages.length} ملفات تم تحديدها.</p>}
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={handleAnalyzeStyle} isLoading={isLoading} disabled={sourceImages.length === 0}>
              تحليل وإنشاء الأسلوب
            </Button>
          </div>
        </Card>
      )}

      {step === 'creation' && (
        <Card>
          <h3 className="text-xl font-bold mb-4">إنشاء الصورة المصغرة</h3>
          <div className="space-y-4">
            <p className="text-gray-400">سيتم إنشاء الصورة بناءً على الأسلوب المحفوظ وعنوان الفيديو.</p>
            <Input 
              id="thumbnail_text"
              label="نص إضافي على الصورة (اختياري)"
              placeholder="مثال: حصرياً!، صدمة للجميع!"
              value={thumbnailCustomText}
              onChange={(e) => setThumbnailCustomText(e.target.value)}
            />
            <div className="text-center">
              <Button onClick={handleCreateThumbnail} isLoading={isLoading}>
                <ImageIcon />
                إنشاء الصورة الآن
              </Button>
            </div>
          </div>
          {isLoading && <Spinner />}
          {thumbnailUrl && !isLoading && (
            <div className="mt-6">
                <h4 className="font-bold text-gray-300">الصورة المصغرة الناتجة:</h4>
              <img src={thumbnailUrl} alt="Generated Thumbnail" loading="lazy" className="rounded-lg w-full max-w-md mx-auto mt-2 border-4 border-gray-700" />
              <div className="mt-4">
                <h4 className="font-bold text-gray-300">Prompt المستخدم للتوليد:</h4>
                <p className="text-sm text-gray-400 p-3 bg-gray-900 rounded-md mt-1 font-mono">{thumbnailPrompt}</p>
              </div>
            </div>
          )}
        </Card>
      )}

      <div className="pt-4 border-t border-gray-700 flex justify-end">
        <Button onClick={handleConfirm} disabled={!thumbnailUrl}>
          تأكيد والانتقال لإدارة المشروع
        </Button>
      </div>
    </div>
  );
};

export default ThumbnailGeneration;