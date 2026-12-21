import React, { useContext, useState } from 'react';
import { DataContext } from '../../contexts/DataContext';
// FIX: Import UseItem type to resolve typing errors.
import { UseItem } from '../../types';

const emptyItem: UseItem = { id: '', name: '', description: '', category: 'Software' };

const UsesEditor: React.FC = () => {
  const { data, updateData } = useContext(DataContext);
  const [editingItem, setEditingItem] = useState<UseItem | null>(null);

  const handleSelectItem = (item: UseItem) => {
    setEditingItem({ ...item });
  };
  
  const handleAddNew = () => {
    setEditingItem({ ...emptyItem, id: `use-${Date.now()}` });
  };

  const handleCancel = () => {
    setEditingItem(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    if (!editingItem) return;
    const { name, value } = e.target;
    setEditingItem({ ...editingItem, [name]: value });
  };

  const handleSave = () => {
    if (!editingItem) return;
    // FIX: Access usesItems from data object.
    const existing = data.usesItems.find(p => p.id === editingItem.id);
    let newItems;
    if (existing) {
      // FIX: Access usesItems from data object.
      newItems = data.usesItems.map(p => p.id === editingItem.id ? editingItem : p);
    } else {
      // FIX: Access usesItems from data object.
      newItems = [...data.usesItems, editingItem];
    }
    // FIX: Add usesItems to the updated data object.
    updateData({ ...data, usesItems: newItems });
    setEditingItem(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      // FIX: Access usesItems from data object.
      const newItems = data.usesItems.filter(p => p.id !== id);
      // FIX: Add usesItems to the updated data object.
      updateData({ ...data, usesItems: newItems });
    }
  };

  const categories: UseItem['category'][] = ['Hardware', 'Software', 'Developer Tools', 'Productivity'];

  if (editingItem) {
    return (
      <div>
        <h2 className="text-2xl font-bold mb-4">{editingItem.id ? 'Edit Item' : 'Add New Item'}</h2>
        <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-md space-y-4">
          <input name="name" value={editingItem.name} onChange={handleChange} placeholder="Item Name" className="w-full form-input" />
          <textarea name="description" value={editingItem.description} onChange={handleChange} placeholder="Description" className="w-full form-textarea" rows={3} />
          <select name="category" value={editingItem.category} onChange={handleChange} className="w-full form-select">
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <div className="flex justify-end space-x-4">
            <button onClick={handleCancel} className="px-4 py-2 rounded-md bg-slate-200 dark:bg-slate-600">Cancel</button>
            <button onClick={handleSave} className="px-4 py-2 rounded-md bg-sky-500 text-white">Save Item</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-100">/uses Page Editor</h1>
        <button onClick={handleAddNew} className="px-4 py-2 rounded-md bg-sky-500 text-white">Add New Item</button>
      </div>
      <div className="space-y-4">
        {/* FIX: Access usesItems from data object. */}
        {data.usesItems.map(item => (
          <div key={item.id} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-md flex justify-between items-center">
            <div>
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm text-slate-500">{item.category}</p>
            </div>
            <div className="space-x-2">
              <button onClick={() => handleSelectItem(item)} className="px-3 py-1 text-sm rounded-md bg-slate-200 dark:bg-slate-600">Edit</button>
              <button onClick={() => handleDelete(item.id)} className="px-3 py-1 text-sm rounded-md bg-red-500 text-white">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default UsesEditor;
