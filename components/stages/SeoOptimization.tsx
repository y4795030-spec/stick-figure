import React, { useState, useEffect, useCallback } from 'react';
import { ProjectData, SEOData } from '../../types';
import { generateSEO } from '../../services/geminiService';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import Input from '../ui/Input';
import TextArea from '../ui/TextArea';
import Card from '../ui/Card';
import Select from '../ui/Select';

interface SeoOptimizationProps {
  projectData: ProjectData;
  updateProjectData: (data: Partial<ProjectData>) => void;
  goToNextStage: () => void;
}

const SeoOptimization: React.FC<SeoOptimizationProps> = ({ projectData, updateProjectData, goToNextStage }) => {
  const [seoData, setSeoData] = useState<SEOData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [language, setLanguage] = useState(projectData.script_language || 'Arabic');

  const fetchSEO = useCallback(async () => {
    setIsLoading(true);
    const result = await generateSEO(projectData, language);
    setSeoData(result);
    setIsLoading(false);
  }, [projectData, language]);

  useEffect(() => {
    fetchSEO();
  }, [fetchSEO]);

  const handleConfirm = () => {
    if (seoData) {
      updateProjectData({ seo: seoData, seo_language: language });
      goToNextStage();
    }
  };
  
  return (
    <div className="space-y-6">
        <Card>
            <div className="flex items-end gap-4">
                <Select 
                  id="seo_language" 
                  label="لغة العنوان والوصف" 
                  value={language} 
                  onChange={e => setLanguage(e.target.value)}
                  className="flex-grow"
                >
                  <option value="Arabic">العربية</option>
                  <option value="English">الإنجليزية</option>
                  <option value="French">الفرنسية</option>
                  <option value="Spanish">الإسبانية</option>
                </Select>
                <Button onClick={fetchSEO} isLoading={isLoading}>
                  {isLoading ? 'جاري التوليد...' : 'إعادة توليد'}
                </Button>
            </div>
        </Card>

        {isLoading ? <Spinner /> : !seoData ? (
          <p className="text-center text-red-400">لم يتمكن من توليد بيانات الـ SEO. حاول مرة أخرى.</p>
        ) : (
        <>
            <Card className="animate-fade-in">
                <h3 className="text-xl font-bold text-blue-400 mb-2">تحليل الجمهور المستهدف</h3>
                <p className="text-gray-300 whitespace-pre-wrap">{seoData.targetAudience || "جاري التحليل..."}</p>
            </Card>

            <Card className="animate-fade-in" style={{ animationDelay: '150ms' }}>
                <div className="space-y-4">
                <Input id="title" label="العنوان المقترح" value={seoData.title} onChange={e => setSeoData({...seoData, title: e.target.value})} />
                <TextArea id="description" label="الوصف المقترح" rows={5} value={seoData.description} onChange={e => setSeoData({...seoData, description: e.target.value})} />
                <div>
                    <label className="block mb-2 text-sm font-medium text-gray-300">الكلمات المفتاحية</label>
                    <div className="flex flex-wrap gap-2 p-3 bg-gray-700/50 border border-gray-600 rounded-lg">
                        {seoData.keywords.map((kw, i) => (
                            <span key={i} className="bg-blue-500/20 text-blue-300 text-sm font-medium px-3 py-1 rounded-full">{kw}</span>
                        ))}
                    </div>
                </div>
                </div>
            </Card>

            <div className="pt-4 border-t border-gray-700 flex justify-end">
                <Button onClick={handleConfirm}>
                تأكيد والانتقال للصورة المصغرة
                </Button>
            </div>
        </>
        )}
    </div>
  );
};

export default SeoOptimization;