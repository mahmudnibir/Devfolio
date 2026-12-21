
import React, { useContext, useState } from 'react';
import { DataContext } from '../../contexts/DataContext';
import { EditableContent } from '../../types';

const ContentEditor: React.FC = () => {
  const { data, updateData, saving, error } = useContext(DataContext);
  const [content, setContent] = useState<EditableContent>(data.content);
  const [hasChanges, setHasChanges] = useState(false);

  const handleContentChange = (section: keyof EditableContent, field: string, value: string) => {
    const newContent = {
      ...content,
      [section]: {
        ...content[section],
        [field]: value,
      },
    };
    setContent(newContent);
    if (!hasChanges) {
      setHasChanges(true);
    }
  };
  
  const handleSave = async () => {
    await updateData({ ...data, content });
    setHasChanges(false);
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-stone-800">Content Editor</h1>
        <button 
          onClick={handleSave} 
          disabled={saving || !hasChanges} 
          className="px-5 py-2 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-semibold disabled:bg-stone-400 disabled:cursor-not-allowed transition-colors"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
       {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">{error}</div>}
      
      <div className="space-y-8">
        {/* Hero Section */}
        <div className="bg-cream-100 p-6 rounded-lg shadow-md border border-cream-200">
          <h2 className="text-xl font-semibold mb-4 border-b border-cream-200 pb-2 text-stone-700">Hero Section</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-600">Greeting</label>
              <input type="text" value={content.hero.greeting} onChange={e => handleContentChange('hero', 'greeting', e.target.value)} className="mt-1 block w-full form-input bg-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-600">Name</label>
              <input type="text" value={content.hero.name} onChange={e => handleContentChange('hero', 'name', e.target.value)} className="mt-1 block w-full form-input bg-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-600">Title</label>
              <input type="text" value={content.hero.title} onChange={e => handleContentChange('hero', 'title', e.target.value)} className="mt-1 block w-full form-input bg-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-600">Subtitle</label>
              <textarea value={content.hero.subtitle} onChange={e => handleContentChange('hero', 'subtitle', e.target.value)} className="mt-1 block w-full form-textarea bg-white" rows={3}></textarea>
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="bg-cream-100 p-6 rounded-lg shadow-md border border-cream-200">
          <h2 className="text-xl font-semibold mb-4 border-b border-cream-200 pb-2 text-stone-700">About Section</h2>
          <div className="space-y-4">
              <div>
                  <label className="block text-sm font-medium text-stone-600">Paragraph 1</label>
                  <textarea value={content.about.p1} onChange={e => handleContentChange('about', 'p1', e.target.value)} className="mt-1 block w-full form-textarea bg-white" rows={4}></textarea>
              </div>
              <div>
                  <label className="block text-sm font-medium text-stone-600">Paragraph 2</label>
                  <textarea value={content.about.p2} onChange={e => handleContentChange('about', 'p2', e.target.value)} className="mt-1 block w-full form-textarea bg-white" rows={4}></textarea>
              </div>
              <div>
                  <label className="block text-sm font-medium text-stone-600">Personal Story</label>
                  <textarea value={content.about.story} onChange={e => handleContentChange('about', 'story', e.target.value)} className="mt-1 block w-full form-textarea bg-white" rows={4} placeholder="A short, personal story..."></textarea>
              </div>
              <div>
                  <label className="block text-sm font-medium text-stone-600">Profile Image URL</label>
                  <input type="text" value={content.about.profileImageUrl} onChange={e => handleContentChange('about', 'profileImageUrl', e.target.value)} className="mt-1 block w-full form-input bg-white" />
              </div>
          </div>
        </div>

        {/* Contact Section */}
        <div className="bg-cream-100 p-6 rounded-lg shadow-md border border-cream-200">
          <h2 className="text-xl font-semibold mb-4 border-b border-cream-200 pb-2 text-stone-700">Contact Information</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-600">Email Address</label>
              <input type="email" value={content.contact.email} onChange={e => handleContentChange('contact', 'email', e.target.value)} className="mt-1 block w-full form-input bg-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-600">GitHub URL</label>
              <input type="url" value={content.contact.github} onChange={e => handleContentChange('contact', 'github', e.target.value)} className="mt-1 block w-full form-input bg-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-600">LinkedIn URL (optional)</label>
              <input type="url" value={content.contact.linkedin || ''} onChange={e => handleContentChange('contact', 'linkedin', e.target.value)} className="mt-1 block w-full form-input bg-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-600">Facebook URL (optional)</label>
              <input type="url" value={content.contact.facebook || ''} onChange={e => handleContentChange('contact', 'facebook', e.target.value)} className="mt-1 block w-full form-input bg-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-600">Website URL (optional)</label>
              <input type="url" value={content.contact.website || ''} onChange={e => handleContentChange('contact', 'website', e.target.value)} className="mt-1 block w-full form-input bg-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-600">Fiverr URL</label>
              <input type="url" value={content.contact.fiverr || ''} onChange={e => handleContentChange('contact', 'fiverr', e.target.value)} className="mt-1 block w-full form-input bg-white" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentEditor;
