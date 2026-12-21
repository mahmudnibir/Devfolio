
import React, { useContext, useState } from 'react';
import { DataContext } from '../../contexts/DataContext';
import { Skill } from '../../types';

const emptySkill: Skill = { id: '', name: '', iconSource: '', description: '', details: [] };

const SkillEditor: React.FC = () => {
  const { data, updateData, saving, error } = useContext(DataContext);
  const [editingItem, setEditingItem] = useState<Skill | null>(null);

  const handleSelectItem = (item: Skill) => {
    setEditingItem({ ...item });
  };
  
  const handleAddNew = () => {
    setEditingItem({ ...emptySkill, id: `skill-${Date.now()}` });
  };

  const handleCancel = () => {
    setEditingItem(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    if (!editingItem) return;
    const { name, value } = e.target;
    if (name === 'details') {
      setEditingItem({ ...editingItem, details: value.split('\n').filter(d => d.trim() !== '') });
    } else {
      setEditingItem({ ...editingItem, [name]: value });
    }
  };

  const handleSave = async () => {
    if (!editingItem) return;
    const existing = data.skills.find(p => p.id === editingItem.id);
    let newItems;
    if (existing) {
      newItems = data.skills.map(p => p.id === editingItem.id ? editingItem : p);
    } else {
      newItems = [...data.skills, editingItem];
    }
    await updateData({ ...data, skills: newItems });
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this skill?')) {
      const newItems = data.skills.filter(p => p.id !== id);
      updateData({ ...data, skills: newItems });
    }
  };
  
  const iconNameOptions = ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Node.js', 'Tailwind CSS', 'Python', 'AWS', 'Docker', 'Git'];

  if (editingItem) {
    return (
      <div>
        <h2 className="text-2xl font-bold mb-4 text-stone-700">{editingItem.name ? `Editing: ${editingItem.name}` : 'Add New Skill'}</h2>
        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">{error}</div>}
        <div className="bg-cream-100 p-6 rounded-lg shadow-md border border-cream-200 space-y-4">
          <input name="name" value={editingItem.name} onChange={handleChange} placeholder="Skill Name" className="w-full form-input bg-white" />
          <div>
            <label className="block text-sm font-medium text-stone-600">Icon Source (Name or URL)</label>
            <input 
              name="iconSource" 
              value={editingItem.iconSource} 
              onChange={handleChange} 
              placeholder="e.g., React or https://.../icon.svg" 
              className="w-full form-input bg-white mt-1" 
            />
            <p className="text-xs text-stone-500 mt-1">
              Enter a URL or a name. Available names: {iconNameOptions.join(', ')}.
            </p>
          </div>
          <textarea name="description" value={editingItem.description} onChange={handleChange} placeholder="Short Description for modal" className="w-full form-textarea bg-white" rows={3} />
          <textarea name="details" value={editingItem.details.join('\n')} onChange={handleChange} placeholder="Experience Details (one per line)" className="w-full form-textarea bg-white" rows={5} />
          <div className="flex justify-end space-x-4">
            <button onClick={handleCancel} className="px-4 py-2 rounded-md bg-stone-200 hover:bg-stone-300 text-stone-700">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-semibold disabled:bg-stone-400 disabled:cursor-not-allowed">
              {saving ? 'Saving...' : 'Save Skill'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-stone-800">Skills</h1>
        <button onClick={handleAddNew} className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-semibold">Add New Skill</button>
      </div>
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">{error}</div>}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {data.skills.map(item => (
          <div key={item.id} className="bg-cream-100 p-4 rounded-lg shadow-md border border-cream-200 text-center">
            <p className="font-semibold text-stone-800 mb-4">{item.name}</p>
            <div className="space-x-2">
              <button onClick={() => handleSelectItem(item)} className="px-3 py-1 text-sm rounded-md bg-stone-200 hover:bg-stone-300 text-stone-700">Edit</button>
              <button onClick={() => handleDelete(item.id)} className="px-3 py-1 text-sm rounded-md bg-red-500/10 hover:bg-red-500/20 text-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SkillEditor;
