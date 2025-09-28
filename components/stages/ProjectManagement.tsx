
import React from 'react';
import { ProjectData } from '../../types';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { DownloadIcon } from '../icons/DownloadIcon';
import { NewVideoIcon } from '../icons/NewVideoIcon';
import { NewProjectIcon } from '../icons/NewProjectIcon';

interface ProjectManagementProps {
  projectData: ProjectData;
  resetWorkflow: () => void;
}

const ProjectManagement: React.FC<ProjectManagementProps> = ({ projectData, resetWorkflow }) => {

  const handleDownload = () => {
    const dataStr = JSON.stringify(projectData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);
    const exportFileDefaultName = 'youtube_project.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };
  
  const handleNewProject = () => {
    // In a real app this would likely use something like react-router or window.location.reload()
    window.location.reload();
  }

  return (
    <div className="text-center space-y-8">
      <h2 className="text-3xl font-extrabold text-white">اكتمل المشروع بنجاح!</h2>
      <p className="text-lg text-gray-400 max-w-2xl mx-auto">
        لقد أكملت جميع مراحل إنشاء الفيديو. يمكنك الآن تنزيل جميع أصول المشروع، أو البدء في فيديو جديد في نفس النيتش للاستفادة من البحث الذي قمت به.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
        <Card className="flex flex-col items-center justify-center p-8">
          <DownloadIcon className="w-12 h-12 mb-4 text-blue-400" />
          <h3 className="text-xl font-bold mb-2">تنزيل أصول المشروع</h3>
          <p className="text-gray-400 mb-4 text-sm">حفظ كل شيء (سكريبت، SEO، ...) في ملف واحد.</p>
          <Button onClick={handleDownload}>تنزيل الآن</Button>
        </Card>
        <Card className="flex flex-col items-center justify-center p-8 border-green-500/50">
          <NewVideoIcon className="w-12 h-12 mb-4 text-green-400" />
          <h3 className="text-xl font-bold mb-2">فيديو جديد (نفس النيتش)</h3>
          <p className="text-gray-400 mb-4 text-sm">ابدأ من مرحلة "تنسيق المحتوى" مع الاحتفاظ بالنيتش.</p>
          <Button onClick={resetWorkflow} className="bg-green-600 hover:bg-green-700 focus:ring-green-500">
            ابدأ فيديو جديد
          </Button>
        </Card>
        <Card className="flex flex-col items-center justify-center p-8">
          <NewProjectIcon className="w-12 h-12 mb-4 text-gray-400" />
          <h3 className="text-xl font-bold mb-2">مشروع جديد تماماً</h3>
          <p className="text-gray-400 mb-4 text-sm">ابدأ من الصفر مع بحث جديد عن نيتش مختلف.</p>
          <Button onClick={handleNewProject} variant="secondary">
            مشروع جديد
          </Button>
        </Card>
      </div>
    </div>
  );
};

export default ProjectManagement;
