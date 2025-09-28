import React, { useState, useEffect } from 'react';
import { ProjectData, ScriptMode } from '../../types';
import { writeScript, cloneScriptStyle } from '../../services/geminiService';
import Button from '../ui/Button';
import Input from '../ui/Input';
import TextArea from '../ui/TextArea';
import Card from '../ui/Card';
import Spinner from '../ui/Spinner';
import Select from '../ui/Select';
import { DownloadIcon } from '../icons/DownloadIcon';

interface ScriptWritingProps {
  projectData: ProjectData;
  updateProjectData: (data: Partial<ProjectData>) => void;
  goToNextStage: () => void;
}

const ScriptWriting: React.FC<ScriptWritingProps> = ({ projectData, updateProjectData, goToNextStage }) => {
  const [mode, setMode] = useState<ScriptMode>('standard');
  const [scriptLanguage, setScriptLanguage] = useState(projectData.idea_language || 'Arabic');
  
  const [durationInMinutes, setDurationInMinutes] = useState(3);
  const [duration, setDuration] = useState(180);
  
  const [tone, setTone] = useState('تعليمي');
  const [style, setStyle] = useState('شرح تعليمي');
  const [sourceScripts, setSourceScripts] = useState<string[]>(['', '', '']);
  const [generatedScript, setGeneratedScript] = useState('');
  const [manualScript, setManualScript] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  useEffect(() => {
    if (projectData.video_template) {
        switch(projectData.video_template) {
            case 'tutorial':
                setTone('تعليمي');
                setStyle('شرح تعليمي');
                break;
            case 'review':
                setTone('ناقد');
                setStyle('مراجعة');
                break;
            case 'vlog':
                setTone('شخصي');
                setStyle('سرد قصصي');
                break;
            case 'listicle':
                setTone('مباشر');
                setStyle('قائمة (Listicle)');
                break;
            default:
                setTone('تعليمي');
                setStyle('شرح تعليمي');
        }
    }
  }, [projectData.video_template]);

  const isStandardModeReady = mode === 'standard' && !!projectData.selected_idea;
  const isCloningModeReady = mode === 'style_cloning' && !!projectData.selected_idea && sourceScripts.some(s => s.trim() !== '');
  const canGenerate = isStandardModeReady || isCloningModeReady;

  const isErrorScript = (script: string) => script.toLowerCase().includes("failed") || script.startsWith("فشل");

  const isConfirmDisabled = 
    (mode === 'manual_entry' && !manualScript.trim()) ||
    ((mode === 'standard' || mode === 'style_cloning') && (!generatedScript || isErrorScript(generatedScript)));

  const handleDurationChange = (minutes: number) => {
    const safeMinutes = Math.max(0, minutes);
    setDurationInMinutes(safeMinutes);
    setDuration(safeMinutes * 60);
  };

  const handleGenerate = async () => {
    if (!canGenerate || !projectData.selected_idea) return;

    setIsLoading(true);
    setGeneratedScript('');
    let script = '';

    try {
      if (mode === 'standard') {
        script = await writeScript(projectData.selected_idea, duration, tone, style, scriptLanguage, projectData.video_template);
      } else if (mode === 'style_cloning') {
        const validScripts = sourceScripts.filter(s => s.trim() !== '');
        if (validScripts.length > 0) {
          script = await cloneScriptStyle(validScripts, projectData.selected_idea, scriptLanguage);
        }
      }
    } catch (componentError: any) {
      console.error("Error within ScriptWriting component handleGenerate:", componentError);
      script = `حدث خطأ غير متوقع في واجهة المستخدم: ${componentError.message}`;
    } finally {
      setGeneratedScript(script);
      setIsLoading(false);
    }
  };
  
  const handleDownloadScript = () => {
    if (!generatedScript || isErrorScript(generatedScript)) return;

    const blob = new Blob([generatedScript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${projectData.selected_idea?.substring(0, 30).replace(/\s+/g, '_') || 'script'}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleConfirm = () => {
    if (isConfirmDisabled) return;

    if (mode === 'manual_entry') {
        updateProjectData({ script_mode: 'manual_entry', generated_script: manualScript.trim() });
    } else if (mode === 'standard') {
        updateProjectData({
            script_mode: 'standard',
            script_duration_seconds: duration,
            script_tone: tone,
            script_style: style,
            generated_script: generatedScript,
            script_language: scriptLanguage,
        });
    } else if (mode === 'style_cloning') {
        updateProjectData({
            script_mode: 'style_cloning',
            source_scripts: sourceScripts.filter(s => s.trim() !== ''),
            generated_script: generatedScript,
            script_language: scriptLanguage,
        });
    }
    goToNextStage();
  };

  const handleSourceScriptChange = (index: number, value: string) => {
    const newScripts = [...sourceScripts];
    newScripts[index] = value;
    setSourceScripts(newScripts);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center bg-gray-700/50 rounded-lg p-1 max-w-md mx-auto">
        <button onClick={() => setMode('standard')} className={`w-full py-2 px-4 rounded-md transition-colors duration-200 ${mode === 'standard' ? 'bg-blue-600 text-white shadow' : 'text-gray-300'}`}>كتابة عادية</button>
        <button onClick={() => setMode('style_cloning')} className={`w-full py-2 px-4 rounded-md transition-colors duration-200 ${mode === 'style_cloning' ? 'bg-blue-600 text-white shadow' : 'text-gray-300'}`}>استنساخ الأسلوب</button>
        <button onClick={() => setMode('manual_entry')} className={`w-full py-2 px-4 rounded-md transition-colors duration-200 ${mode === 'manual_entry' ? 'bg-blue-600 text-white shadow' : 'text-gray-300'}`}>سكريبت خاص</button>
      </div>

      {(mode === 'standard' || mode === 'style_cloning') && projectData.selected_idea && (
        <Card className="bg-gray-900/70 animate-fade-in">
          <p className="text-sm text-gray-400">كتابة سكريبت لفكرة:</p>
          <p className="font-semibold text-white mt-1">{projectData.selected_idea}</p>
        </Card>
      )}

      {mode === 'standard' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Input id="duration" label="المدة (دقائق)" type="number" value={durationInMinutes} onChange={e => handleDurationChange(parseInt(e.target.value))} />
          <Select id="tone" label="نبرة الصوت" value={tone} onChange={e => setTone(e.target.value)}>
            <option value="تعليمي">تعليمي</option>
            <option value="ناقد">ناقد</option>
            <option value="شخصي">شخصي</option>
            <option value="مباشر">مباشر</option>
            <option value="احترافي">احترافي</option>
            <option value="مضحك">مضحك</option>
            <option value="ودود">ودود</option>
            <option value="حماسي">حماسي</option>
          </Select>
           <Select id="style" label="الأسلوب" value={style} onChange={e => setStyle(e.target.value)}>
            <option value="شرح تعليمي">شرح تعليمي</option>
            <option value="مراجعة">مراجعة</option>
            <option value="سرد قصصي">سرد قصصي</option>
            <option value="قائمة (Listicle)">قائمة (Listicle)</option>
            <option value="وثائقي">وثائقي</option>
          </Select>
          <Select id="scriptLanguage" label="لغة السكريبت" value={scriptLanguage} onChange={e => setScriptLanguage(e.target.value)}>
            <option value="Arabic">العربية</option>
            <option value="English">الإنجليزية</option>
            <option value="French">الفرنسية</option>
            <option value="Spanish">الإسبانية</option>
          </Select>
        </div>
      )}
      
      {mode === 'style_cloning' && (
        <div className="space-y-4">
            <p className="text-gray-400">أدخل نصوص 3 سكريبتات من قناة منافسة لتحليل واستنساخ أسلوبها.</p>
            <Select id="scriptLanguage" label="لغة السكريبت الناتج" value={scriptLanguage} onChange={e => setScriptLanguage(e.target.value)}>
                <option value="Arabic">العربية</option>
                <option value="English">الإنجليزية</option>
                <option value="French">الفرنسية</option>
                <option value="Spanish">الإسبانية</option>
            </Select>
          {sourceScripts.map((script, index) => (
            <TextArea key={index} id={`source_${index}`} label={`السكريبت المصدر ${index + 1}`} rows={4} value={script} onChange={e => handleSourceScriptChange(index, e.target.value)} />
          ))}
        </div>
      )}

      {mode === 'manual_entry' && (
        <Card className="animate-fade-in">
            <TextArea id="manual_script" label="أدخل أو الصق السكريبت الخاص بك هنا" rows={15} value={manualScript} onChange={e => setManualScript(e.target.value)} placeholder="ابدأ بكتابة السكريبت الخاص بك..." />
        </Card>
      )}

      {(mode === 'standard' || mode === 'style_cloning') && (
        <div className="text-center">
          <Button onClick={handleGenerate} isLoading={isLoading} disabled={!canGenerate}>توليد السكريبت</Button>
          {!canGenerate && (<p className="text-yellow-400 text-sm mt-3">{mode === 'standard' ? 'يجب اختيار فكرة في المرحلة السابقة أولاً.' : 'الرجاء اختيار فكرة وإدخال سكريبت واحد على الأقل.'}</p>)}
        </div>
      )}

      {isLoading && <Spinner />}

      {(mode === 'standard' || mode === 'style_cloning') && generatedScript && !isLoading && (
        <Card className="animate-fade-in w-full">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-bold text-white">السكريبت المولد:</h3>
            <Button onClick={handleDownloadScript} variant="secondary" className="!py-2 !px-3 text-sm">
              <DownloadIcon className="w-4 h-4" />
              تحميل (.txt)
            </Button>
          </div>
          <TextArea id="generated_script" label="" rows={15} value={generatedScript} readOnly className={`bg-gray-800 w-full ${isErrorScript(generatedScript) ? 'text-red-400 border-red-500' : 'text-gray-200'}`} />
        </Card>
      )}

      <div className="pt-4 border-t border-gray-700 flex justify-end">
        <Button onClick={handleConfirm} disabled={isConfirmDisabled}>تأكيد والانتقال للمشاهد</Button>
      </div>
    </div>
  );
};

export default ScriptWriting;