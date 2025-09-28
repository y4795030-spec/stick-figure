import React, { useState } from 'react';
import { ProjectData, Scene } from '../../types';
import { convertScriptToScenes } from '../../services/geminiService';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Select from '../ui/Select';
import TextArea from '../ui/TextArea';
import { CopyIcon } from '../icons/CopyIcon';
import { CheckIcon } from '../icons/CheckIcon';

interface ScriptToScenesProps {
  projectData: ProjectData;
  updateProjectData: (data: Partial<ProjectData>) => void;
  goToNextStage: () => void;
}

type Status = 'idle' | 'generating' | 'done' | 'error';
type AspectRatio = '16:9' | '9:16' | '1:1';

const ScriptToScenes: React.FC<ScriptToScenesProps> = ({ projectData, updateProjectData, goToNextStage }) => {
  const [scenes, setScenes] = useState<Scene[]>(projectData.scenes || []);
  const [status, setStatus] = useState<Status>(projectData.scenes ? 'done' : 'idle');
  const [errorMessage, setErrorMessage] = useState('');
  
  // User-configurable options
  const [sceneCount, setSceneCount] = useState(10);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [imageStyle, setImageStyle] = useState('cinematic, photorealistic, vibrant colors, dramatic lighting, 8k, high detail');
  const [copiedPromptIndex, setCopiedPromptIndex] = useState<number | null>(null);

  const script = projectData.generated_script;

  const handleGenerate = async () => {
    if (!script || !imageStyle) return;
    setStatus('generating');
    setErrorMessage('');
    setScenes([]);
    try {
      const generatedScenes = await convertScriptToScenes(script, sceneCount, imageStyle, aspectRatio);
      if (generatedScenes.length === 0) {
        throw new Error("لم يتمكن الذكاء الاصطناعي من توليد مشاهد من السكريبت.");
      }
      setScenes(generatedScenes);
      setStatus('done');
    } catch (e: any) {
      setErrorMessage(e.message);
      setStatus('error');
    }
  };

  const handleCopyPrompt = (prompt: string, index: number) => {
    navigator.clipboard.writeText(prompt);
    setCopiedPromptIndex(index);
    setTimeout(() => setCopiedPromptIndex(null), 2000);
  };

  const handleConfirm = () => {
    updateProjectData({ scenes });
    goToNextStage();
  };

  if (!script) {
    return <p className="text-center text-yellow-400">لا يوجد سكريبت متاح. يرجى كتابة سكريبت في المرحلة السابقة.</p>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            <Input id="scene_count" label="عدد المشاهد (تقريبي)" type="number" value={sceneCount} onChange={e => setSceneCount(Math.max(1, parseInt(e.target.value)))} />
            <Select id="aspect_ratio" label="أبعاد الفيديو" value={aspectRatio} onChange={e => setAspectRatio(e.target.value as AspectRatio)}>
                <option value="16:9">أفقي (16:9)</option>
                <option value="9:16">عمودي (9:16)</option>
                <option value="1:1">مربع (1:1)</option>
            </Select>
            <TextArea id="image_style" label="أسلوب الصور" value={imageStyle} onChange={e => setImageStyle(e.target.value)} placeholder="مثال: cinematic, photorealistic, 8k..." rows={3} className="md:col-span-3"/>
        </div>
        <div className="mt-4 flex justify-end">
            <Button onClick={handleGenerate} isLoading={status === 'generating'} className="w-full md:w-auto">
                {scenes.length > 0 ? 'إعادة توليد البرومبتات' : 'توليد برومبتات المشاهد'}
            </Button>
        </div>
      </Card>
      
      {status === 'generating' && (
        <div className='text-center'>
            <Spinner />
            <p className='text-gray-400'>جاري توليد برومبتات الصور...</p>
        </div>
      )}
      {status === 'error' && <p className="text-center text-red-400">{errorMessage}</p>}

      {scenes.length > 0 && (
        <>
        <div className="space-y-4">
            {scenes.map((scene) => (
            <Card key={scene.scene_number}>
                <h3 className="text-lg font-bold text-blue-400">المشهد #{scene.scene_number}</h3>
                <p className="text-sm text-gray-400 font-mono mb-2">{scene.timestamp_start} - {scene.timestamp_end}</p>
                <p className="text-gray-200">{scene.scene_description}</p>
                <div className="mt-4 pt-4 border-t border-gray-700">
                    <h4 className="text-sm font-bold text-gray-400 mb-2">برومبت الصورة (باللغة الإنجليزية):</h4>
                    <div className="p-3 bg-gray-900 rounded-md font-mono text-gray-300 text-sm whitespace-pre-wrap">
                        {scene.image_prompt}
                    </div>
                    <div className="text-right mt-2">
                        <Button
                          variant="secondary"
                          className="!py-2 !px-4 text-xs"
                          onClick={() => handleCopyPrompt(scene.image_prompt, scene.scene_number)}
                        >
                          {copiedPromptIndex === scene.scene_number ? <CheckIcon className="w-4 h-4 text-green-400"/> : <CopyIcon className="w-4 h-4"/>}
                          {copiedPromptIndex === scene.scene_number ? 'تم النسخ' : 'نسخ البرومبت'}
                        </Button>
                    </div>
                </div>
            </Card>
            ))}
        </div>
        <div className="pt-4 border-t border-gray-700 flex justify-end">
            <Button onClick={handleConfirm} disabled={scenes.length === 0 || status === 'generating'}>
            تأكيد المشاهد والانتقال لتحسين SEO
            </Button>
      </div>
      </>
      )}
    </div>
  );
};

export default ScriptToScenes;