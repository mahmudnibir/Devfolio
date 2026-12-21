
import React, { useContext, useState } from 'react';
import { DataContext } from '../../contexts/DataContext';
import { ExperienceItem } from '../../types';

const emptyExperience: ExperienceItem = { id: '', role: '', company: '', period: '', description: '', tasks: [] };

const ExperienceEditor: React.FC = () => {
  const { data, updateData, saving, error } = useContext(DataContext);
  const [editingItem, setEditingItem] = useState<ExperienceItem | null>(null);

  const handleSelectItem = (item: ExperienceItem) => {
    setEditingItem({ ...item });
  };
  
  const handleAddNew = () => {
    setEditingItem({ ...emptyExperience, id: `exp-${Date.now()}` });
  };

  const handleCancel = () => {
    setEditingItem(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!editingItem) return;
    const { name, value } = e.target;
    if (name === 'tasks') {
      setEditingItem({ ...editingItem, tasks: value.split('\n').filter(t => t.trim() !== '') });
    } else {
      setEditingItem({ ...editingItem, [name]: value });
    }
  };

  const handleSave = async () => {
    if (!editingItem) return;
    const existing = data.experiences.find(p => p.id === editingItem.id);
    let newItems;
    if (existing) {
      newItems = data.experiences.map(p => p.id === editingItem.id ? editingItem : p);
    } else {
      newItems = [...data.experiences, editingItem];
    }
    // Sort experiences by period if possible (simple reverse chronological)
    newItems.sort((a, b) => b.period.localeCompare(a.period));
    await updateData({ ...data, experiences: newItems });
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this experience item?')) {
      const newItems = data.experiences.filter(p => p.id !== id);
      updateData({ ...data, experiences: newItems });
    }
  };

  if (editingItem) {
    return (
      <div>
        <h2 className="text-2xl font-bold mb-4 text-stone-700">{editingItem.role ? `Editing: ${editingItem.role}` : 'Add New Experience'}</h2>
        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">{error}</div>}
        <div className="bg-cream-100 p-6 rounded-lg shadow-md border border-cream-200 space-y-4">
          <input name="role" value={editingItem.role} onChange={handleChange} placeholder="Role" className="w-full form-input bg-white" />
          <input name="company" value={editingItem.company} onChange={handleChange} placeholder="Company" className="w-full form-input bg-white" />
          <input name="period" value={editingItem.period} onChange={handleChange} placeholder="Period (e.g., 2021 - Present)" className="w-full form-input bg-white" />
          <textarea name="description" value={editingItem.description} onChange={handleChange} placeholder="Short Description" className="w-full form-textarea bg-white" rows={2} />
          <textarea name="tasks" value={editingItem.tasks.join('\n')} onChange={handleChange} placeholder="Tasks (one per line)" className="w-full form-textarea bg-white" rows={5} />
          <div className="flex justify-end space-x-4">
            <button onClick={handleCancel} className="px-4 py-2 rounded-md bg-stone-200 hover:bg-stone-300 text-stone-700">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-semibold disabled:bg-stone-400 disabled:cursor-not-allowed">
              {saving ? 'Saving...' : 'Save Experience'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-stone-800">Experience</h1>
        <button onClick={handleAddNew} className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-semibold">Add New Experience</button>
      </div>
       {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">{error}</div>}
      <div className="space-y-4">
        {data.experiences.map(item => (
          <div key={item.id} className="bg-cream-100 p-4 rounded-lg shadow-md border border-cream-200 flex justify-between items-center">
            <div>
                <p className="font-semibold text-stone-800">{item.role}</p>
                <p className="text-sm text-stone-500">{item.company} &bull; {item.period}</p>
            </div>
            <div className="space-x-2 flex-shrink-0">
              <button onClick={() => handleSelectItem(item)} className="px-3 py-1 text-sm rounded-md bg-stone-200 hover:bg-stone-300 text-stone-700">Edit</button>
              <button onClick={() => handleDelete(item.id)} className="px-3 py-1 text-sm rounded-md bg-red-500/10 hover:bg-red-500/20 text-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ExperienceEditor;
