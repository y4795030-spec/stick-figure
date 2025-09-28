import React, { useState } from 'react';
import { ProjectData, NicheInfo } from '../../types';
import { searchNiches, analyzeChannelImage, suggestChannelNames, generateChannelAssets, generateLogo, generateBanner, analyzeNicheIdea } from '../../services/geminiService';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { SearchIcon } from '../icons/SearchIcon';
import Spinner from '../ui/Spinner';
import Card from '../ui/Card';
import { UploadIcon } from '../icons/UploadIcon';
import Select from '../ui/Select';
import TextArea from '../ui/TextArea';

interface NicheSelectionProps {
  projectData: ProjectData;
  updateProjectData: (data: Partial<ProjectData>) => void;
  goToNextStage: () => void;
  skipToStage: (stageIndex: number) => void;
}

type Mode = 'search' | 'analyze' | 'idea';
type AnalyzeStep = 1 | 2 | 3 | 4;

const NicheSelection: React.FC<NicheSelectionProps> = ({ updateProjectData, goToNextStage, skipToStage }) => {
  const [mode, setMode] = useState<Mode>('search');
  
  // State for 'search' and 'idea' modes
  const [country, setCountry] = useState('السعودية');
  const [competition, setCompetition] = useState('any');
  const [niches, setNiches] = useState<NicheInfo[]>([]);
  const [selectedNiche, setSelectedNiche] = useState<NicheInfo | null>(null);
  const [nicheIdea, setNicheIdea] = useState('');

  // State for 'analyze' mode
  const [step, setStep] = useState<AnalyzeStep>(1);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [language, setLanguage] = useState('Arabic');
  const [analysisResult, setAnalysisResult] = useState('');
  const [nameSuggestions, setNameSuggestions] = useState<string[]>([]);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [channelAssets, setChannelAssets] = useState<{description: string, keywords: string[], logoPrompt: string, bannerPrompt: string} | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!country) return;
    setIsLoading(true);
    setError(null);
    setNiches([]);
    setSelectedNiche(null);
    try {
      const foundNiches = await searchNiches(country, competition);
      if (foundNiches.length === 0) {
        setError("لم يتم العثور على نيتشات مناسبة. حاول تغيير الدولة أو البحث مرة أخرى.");
      }
      setNiches(foundNiches);
    } catch(e: any) {
      setError(`حدث خطأ أثناء البحث: ${e.message}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleAnalyzeIdea = async () => {
    if (!nicheIdea || !country) return;
    setIsLoading(true);
    setError(null);
    setNiches([]);
    setSelectedNiche(null);
    try {
        const foundNiches = await analyzeNicheIdea(nicheIdea, country);
        if (foundNiches.length === 0) {
            setError("لم يتمكن الذكاء الاصطناعي من تحليل هذه الفكرة. حاول أن تكون أكثر تحديداً أو جرب فكرة أخرى.");
        }
        setNiches(foundNiches);
    } catch(e: any) {
        setError(`حدث خطأ أثناء التحليل: ${e.message}`);
    } finally {
        setIsLoading(false);
    }
  };

  const handleSaveNiche = () => {
    if (!selectedNiche) return;
    updateProjectData({ saved_niche: selectedNiche, target_country: country });
    goToNextStage();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyzeImage = async () => {
    if (!imageFile) return;
    setIsLoading(true);
    setError(null);
    const analysis = await analyzeChannelImage(imageFile);
    setAnalysisResult(analysis);
    const names = await suggestChannelNames(analysis, language);
    setNameSuggestions(names);
    setIsLoading(false);
    setStep(2);
  };
  
  const handleSelectName = async (name: string) => {
      setSelectedName(name);
      setIsLoading(true);
      setError(null);
      const assets = await generateChannelAssets(analysisResult, name, language);
      setChannelAssets(assets);
      
      const [logo, banner] = await Promise.all([
          generateLogo(assets.logoPrompt),
          generateBanner(assets.bannerPrompt)
      ]);
      setLogoUrl(logo.url);
      setBannerUrl(banner.url);
      
      setIsLoading(false);
      setStep(3);
  };

  const handleConfirmAndFinish = () => {
      if (!selectedName || !channelAssets || !logoUrl || !bannerUrl) return;
      
      const nicheInfo: NicheInfo = {
          name: analysisResult.split('\n')[0],
          original_name: '',
          description: channelAssets.description.split('---')[0],
          rpm: 'N/A',
          view_potential: 'N/A',
          cross_country_potential: 'N/A',
          competition_level: 'N/A',
      };

      updateProjectData({
          saved_niche: nicheInfo,
          channelDescription: channelAssets.description,
          channelKeywords: channelAssets.keywords,
          channelLogoUrl: logoUrl,
          channelBannerUrl: bannerUrl,
      });
      skipToStage(2); 
  };
  
  const getRpmColor = (rpm: string) => {
    if (rpm.includes("مرتفع جدا")) return "bg-green-500/20 text-green-300";
    if (rpm.includes("مرتفع")) return "bg-emerald-500/20 text-emerald-300";
    return "bg-yellow-500/20 text-yellow-300";
  }
  
  const getViewPotentialColor = (potential: string) => {
      if (potential.includes("ضخم")) return "bg-indigo-500/20 text-indigo-300";
      if (potential.includes("كبير")) return "bg-purple-500/20 text-purple-300";
      return "bg-gray-500/20 text-gray-300";
  }

  const getCompetitionColor = (level: string) => {
    if (!level) return "bg-gray-500/20 text-gray-300";
    if (level.includes("منخفضة")) return "bg-green-500/20 text-green-300";
    if (level.includes("متوسطة")) return "bg-yellow-500/20 text-yellow-300";
    return "bg-red-500/20 text-red-300";
  }

  const renderNicheResults = () => (
    <>
        {isLoading && <Spinner />}
        {error && <p className="text-center text-red-400">{error}</p>}
        {niches.length > 0 && !isLoading && (
            <div className="space-y-4 pt-6">
                <h3 className="text-xl font-bold text-white">النتائج (مرتبة بالأفضلية):</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {niches.map((niche, index) => (
                        <button
                            key={index}
                            onClick={() => setSelectedNiche(niche)}
                            className={`p-5 rounded-xl border-2 text-right transition-all duration-300 space-y-3 transform hover:-translate-y-1 flex flex-col items-start ${
                                selectedNiche?.name === niche.name
                                    ? 'bg-blue-600/20 border-blue-500 shadow-lg shadow-blue-500/20'
                                    : 'bg-gray-700/50 border-gray-600 hover:border-gray-500'
                            }`}
                        >
                            <div className="w-full">
                                <div className="flex justify-between items-start">
                                    <span className="text-3xl font-black text-gray-700">#{index+1}</span>
                                    <div>
                                        <h4 className="text-lg font-bold text-white">{niche.name}</h4>
                                        {niche.original_name && niche.original_name !== niche.name && <p className="text-sm text-gray-400 font-mono">{niche.original_name}</p>}
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${getRpmColor(niche.rpm)}`}>الأرباح: {niche.rpm}</span>
                                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${getViewPotentialColor(niche.view_potential)}`}>المشاهدات: {niche.view_potential}</span>
                                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${getCompetitionColor(niche.competition_level)}`}>المنافسة: {niche.competition_level}</span>
                                </div>
                            </div>
                            <p className="text-gray-300 text-sm text-start">{niche.description}</p>
                            <div className="pt-3 border-t border-gray-600 w-full text-start">
                                <p className="text-xs text-teal-300"><span className='font-bold'>إمكانية التوسع:</span> {niche.cross_country_potential}</p>
                            </div>
                        </button>
                    ))}
                </div>
            </div>
          )}
            
          <div className="pt-4 border-t border-gray-700 flex justify-end">
            <Button onClick={handleSaveNiche} disabled={!selectedNiche}>
                تأكيد النيتش والانتقال لتحليل المنافسين
            </Button>
          </div>
    </>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center bg-gray-700/50 rounded-lg p-1 max-w-2xl mx-auto mb-6">
        <button
          onClick={() => setMode('search')}
          className={`w-full py-2 px-4 rounded-md transition-colors duration-200 ${mode === 'search' ? 'bg-blue-600 text-white shadow' : 'text-gray-300'}`}
        >
          بحث عن نيتش
        </button>
         <button
          onClick={() => setMode('idea')}
          className={`w-full py-2 px-4 rounded-md transition-colors duration-200 ${mode === 'idea' ? 'bg-blue-600 text-white shadow' : 'text-gray-300'}`}
        >
          تحليل فكرة نيتش
        </button>
        <button
          onClick={() => setMode('analyze')}
          className={`w-full py-2 px-4 rounded-md transition-colors duration-200 ${mode === 'analyze' ? 'bg-blue-600 text-white shadow' : 'text-gray-300'}`}
        >
          تحليل قناة بصورة
        </button>
      </div>

      {mode === 'search' && (
        <div className="space-y-6 animate-fade-in">
          <div className='flex flex-wrap items-end gap-4'>
            <div className="flex-grow" style={{ minWidth: '200px' }}>
              <Input
                  id="target_country"
                  label="الدولة المستهدفة"
                  placeholder="مثال: مصر، ألمانيا، USA"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
              />
            </div>
            <div className="flex-grow sm:flex-grow-0" style={{ minWidth: '150px' }}>
              <Select id="competition_level" label="مستوى المنافسة" value={competition} onChange={e => setCompetition(e.target.value)}>
                  <option value="any">الكل</option>
                  <option value="منخفضة">منخفضة</option>
                  <option value="متوسطة">متوسطة</option>
                  <option value="عالية">عالية</option>
              </Select>
            </div>
            <Button onClick={handleSearch} isLoading={isLoading} disabled={!country}>
                <SearchIcon />
                ابحث عن نيتشات
            </Button>
          </div>
          {renderNicheResults()}
        </div>
      )}

      {mode === 'idea' && (
        <div className="space-y-6 animate-fade-in">
            <Card>
                <p className="text-gray-300 mb-4">
                    أدخل فكرتك عن نيتش معين، وسيقوم الذكاء الاصطناعي بتحليلها، تقييمها، والبحث عن إمكاناتها وأرباحها المحتملة.
                </p>
                <div className="flex flex-wrap items-end gap-4">
                    <div className="flex-grow">
                        <Input
                            id="target_country_idea"
                            label="الدولة المستهدفة"
                            placeholder="مثال: مصر، ألمانيا، USA"
                            value={country}
                            onChange={(e) => setCountry(e.target.value)}
                        />
                    </div>
                </div>
                <div className="mt-4">
                    <TextArea
                    id="niche_idea"
                    label="صف فكرة النيتش هنا"
                    placeholder="مثال: قناة عن تاريخ الألعاب الإلكترونية القديمة وكيف أثرت على الصناعة اليوم."
                    value={nicheIdea}
                    onChange={(e) => setNicheIdea(e.target.value)}
                    rows={4}
                    />
                </div>
                <div className="mt-4 flex justify-end">
                    <Button onClick={handleAnalyzeIdea} isLoading={isLoading} disabled={!nicheIdea || !country}>
                        <SearchIcon />
                        حلّل الفكرة
                    </Button>
                </div>
            </Card>
            {renderNicheResults()}
        </div>
      )}

      {mode === 'analyze' && (
        <div className="space-y-6 animate-fade-in">
          <Card className="bg-gradient-to-br from-blue-600/20 to-gray-800/20 border-blue-500/50">
                <h3 className="text-xl font-bold text-white mb-2">ورشة عمل تأسيس القناة</h3>
                <p className="text-gray-300 leading-relaxed">
                    تخيل بناء هوية كاملة وفريدة لقناتك الجديدة في دقائق! هذا القسم المتقدم ليس مجرد بحث عن فكرة، بل هو ورشة عمل متكاملة لتأسيس قناتك على يوتيوب بأساس احترافي. كل ما عليك هو رفع صورة لقناة ناجحة في النيتش الذي تستهدفه، وسيقوم خبيرنا في YouTube Automation بتحليلها بعمق لفهم استراتيجيتها ونقاط قوتها في السوق. بناءً على هذا التحليل للسوق — ودون تقليد أسلوب القناة الأصلية — سيقترح عليك 10 أسماء جديدة ومبتكرة لقناتك باللغة التي تختارها. بعد ذلك، سيكتب لك وصفاً جذاباً باللغتين العربية والإنجليزية، ويزودك بقائمة من الكلمات المفتاحية المحسنة لمحركات البحث (SEO) لضمان انتشارك. ولإكمال الهوية البصرية، سيقوم النظام بتصميم شعار وبانر احترافيين جديدين كلياً وفريدين، وجاهزين للاستخدام فوراً. هذه العملية توفر عليك أسابيع من التخطيط والتصميم، وبمجرد موافقتك على الهوية الجديدة، ستنتقل بسلاسة مباشرة إلى مرحلة تنسيق المحتوى لتطلق قناتك بثقة.
                </p>
          </Card>
          
          {step === 1 && (
            <Card>
              <h3 className="text-xl font-bold mb-2">الخطوة 1: تحليل القناة المنافسة</h3>
              <div className="grid md:grid-cols-2 gap-6 items-center">
                <div>
                  <label htmlFor="file-upload" className="block text-sm font-medium text-gray-300 mb-2">
                    ارفع صورة (لقطة شاشة) للقناة التي تريد تحليلها
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                      <UploadIcon className="mx-auto h-12 w-12 text-gray-500" />
                      <div className="flex text-sm text-gray-400">
                        <label htmlFor="file-upload" className="relative cursor-pointer bg-gray-800 rounded-md font-medium text-blue-400 hover:text-blue-500 focus-within:outline-none">
                          <span>اختر ملفاً</span>
                          <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} />
                        </label>
                        <p className="pl-1">أو اسحبه وأفلته هنا</p>
                      </div>
                      <p className="text-xs text-gray-500">PNG, JPG, WEBP</p>
                    </div>
                  </div>
                  <Select id="language" label="لغة المحتوى الذي ستقدمه" value={language} onChange={e => setLanguage(e.target.value)} className="mt-4">
                    <option value="Arabic">العربية</option>
                    <option value="English">الإنجليزية</option>
                    <option value="French">الفرنسية</option>
                    <option value="Spanish">الإسبانية</option>
                  </Select>
                </div>
                {imagePreview && (
                  <div className="text-center">
                      <p className="text-sm font-medium text-gray-300 mb-2">معاينة الصورة:</p>
                      <img src={imagePreview} alt="Preview" className="mx-auto rounded-lg max-h-48" />
                  </div>
                )}
              </div>
               <div className="mt-6 flex justify-end">
                <Button onClick={handleAnalyzeImage} isLoading={isLoading} disabled={!imageFile}>
                  حلّل واقترح الأسماء
                </Button>
              </div>
            </Card>
          )}

          {step === 2 && (
            <Card>
                <h3 className="text-xl font-bold mb-2">الخطوة 2: اختر اسم قناتك الجديد</h3>
                {isLoading ? <Spinner /> : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {nameSuggestions.map(name => (
                            <button key={name} onClick={() => handleSelectName(name)} className="p-4 bg-gray-700/50 rounded-lg text-center font-bold text-white hover:bg-blue-600/50 hover:border-blue-500 border-2 border-gray-600 transition-all transform hover:scale-105">
                                {name}
                            </button>
                        ))}
                    </div>
                )}
            </Card>
          )}

          {step === 3 && (
            <Card>
                <h3 className="text-xl font-bold mb-4">الخطوة 3: هوية قناتك جاهزة!</h3>
                {isLoading ? <Spinner /> : (
                    <div className="space-y-6">
                        <div>
                            <h4 className="font-bold text-blue-400 mb-2">الوصف المقترح للقناة:</h4>
                            <div className="p-4 bg-gray-900 rounded-md whitespace-pre-wrap text-gray-300">{channelAssets?.description}</div>
                        </div>
                        <div>
                            <h4 className="font-bold text-blue-400 mb-2">الكلمات المفتاحية (SEO):</h4>
                            <div className="flex flex-wrap gap-2">
                                {channelAssets?.keywords.map(kw => <span key={kw} className="bg-gray-700 text-gray-300 text-sm font-medium px-3 py-1 rounded-full">{kw}</span>)}
                            </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6 items-start">
                            <div>
                                <h4 className="font-bold text-blue-400 mb-2">الشعار (Logo):</h4>
                                {logoUrl ? <img src={logoUrl} alt="Generated Logo" className="rounded-full w-48 h-48 object-cover border-4 border-gray-700" /> : <Spinner />}
                            </div>
                             <div>
                                <h4 className="font-bold text-blue-400 mb-2">البانر (Banner):</h4>
                                {bannerUrl ? <img src={bannerUrl} alt="Generated Banner" className="rounded-lg w-full object-cover border-4 border-gray-700" /> : <Spinner />}
                            </div>
                        </div>
                        <div className="pt-6 border-t border-gray-700 flex justify-end">
                            <Button onClick={handleConfirmAndFinish}>
                                رائع! أكمل وانتقل لتنسيق المحتوى
                            </Button>
                        </div>
                    </div>
                )}
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default NicheSelection;