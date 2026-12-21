
import React, { useContext, useState } from 'react';
import { DataContext } from '../../contexts/DataContext';
import { Testimonial } from '../../types';

const emptyTestimonial: Testimonial = { id: '', quote: '', author: '', title: '' };

const TestimonialEditor: React.FC = () => {
  const { data, updateData, saving, error } = useContext(DataContext);
  const [editingItem, setEditingItem] = useState<Testimonial | null>(null);

  const handleSelectItem = (item: Testimonial) => {
    setEditingItem({ ...item });
  };
  
  const handleAddNew = () => {
    setEditingItem({ ...emptyTestimonial, id: `test-${Date.now()}` });
  };

  const handleCancel = () => {
    setEditingItem(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!editingItem) return;
    const { name, value } = e.target;
    setEditingItem({ ...editingItem, [name]: value });
  };

  const handleSave = async () => {
    if (!editingItem) return;
    const existing = data.testimonials.find(p => p.id === editingItem.id);
    let newItems;
    if (existing) {
      newItems = data.testimonials.map(p => p.id === editingItem.id ? editingItem : p);
    } else {
      newItems = [...data.testimonials, editingItem];
    }
    await updateData({ ...data, testimonials: newItems });
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this testimonial?')) {
      const newItems = data.testimonials.filter(p => p.id !== id);
      updateData({ ...data, testimonials: newItems });
    }
  };

  if (editingItem) {
    return (
      <div>
        <h2 className="text-2xl font-bold mb-4 text-stone-700">{editingItem.author ? `Editing: ${editingItem.author}` : 'Add New Testimonial'}</h2>
        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">{error}</div>}
        <div className="bg-cream-100 p-6 rounded-lg shadow-md border border-cream-200 space-y-4">
          <textarea name="quote" value={editingItem.quote} onChange={handleChange} placeholder="Quote" className="w-full form-textarea bg-white" rows={5} />
          <input name="author" value={editingItem.author} onChange={handleChange} placeholder="Author" className="w-full form-input bg-white" />
          <input name="title" value={editingItem.title} onChange={handleChange} placeholder="Author's Title (e.g., Lead Engineer)" className="w-full form-input bg-white" />
          <div className="flex justify-end space-x-4">
            <button onClick={handleCancel} className="px-4 py-2 rounded-md bg-stone-200 hover:bg-stone-300 text-stone-700">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-semibold disabled:bg-stone-400 disabled:cursor-not-allowed">
              {saving ? 'Saving...' : 'Save Testimonial'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-stone-800">Testimonials</h1>
        <button onClick={handleAddNew} className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-semibold">Add New Testimonial</button>
      </div>
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">{error}</div>}
      <div className="space-y-4">
        {data.testimonials.map(item => (
          <div key={item.id} className="bg-cream-100 p-4 rounded-lg shadow-md border border-cream-200 flex justify-between items-center">
            <div>
                <p className="font-semibold italic text-stone-700">"{item.quote.substring(0, 60)}..."</p>
                <p className="text-sm text-stone-500 mt-1">- {item.author}</p>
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

export default TestimonialEditor;
