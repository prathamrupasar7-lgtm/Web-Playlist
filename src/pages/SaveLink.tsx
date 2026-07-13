import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { useLinks } from '../hooks/useLinks';
import LinkForm from '../components/links/LinkForm';

export default function SaveLink() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addLink } = useLinks();
  const [saved, setSaved] = useState(false);
  const defaultCollectionId = Number(searchParams.get('collectionId')) || undefined;

  const handleSave = async (data: Parameters<typeof addLink>[0]) => {
    const id = await addLink(data);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    return id;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-2xl mx-auto px-6 py-8">
        <Link to="/" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 mb-6">
          <ArrowLeft size={16} />
          Back
        </Link>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Save Link</h1>

        {saved && (
          <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-2 text-green-700 dark:text-green-400">
            <CheckCircle size={18} />
            Link saved successfully!
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <LinkForm
            defaultCollectionId={defaultCollectionId}
            onSave={handleSave}
            onCancel={() => navigate('/')}
          />
        </div>
      </div>
    </div>
  );
}
