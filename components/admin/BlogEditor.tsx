
import React, { useContext, useState } from 'react';
import { DataContext } from '../../contexts/DataContext';
import { BlogPost } from '../../types';
import { slugify } from '../../utils/slugify';

const emptyPost: BlogPost = { id: '', slug: '', title: '', summary: '', content: '', tags: [], imageUrl: '', publishedDate: new Date().toISOString().split('T')[0] };

const BlogEditor: React.FC = () => {
  const { data, updateData, saving, error } = useContext(DataContext);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);

  const handleSelectPost = (post: BlogPost) => {
    setEditingPost({ ...post });
  };
  
  const handleAddNew = () => {
    setEditingPost({ ...emptyPost, id: `blog-${Date.now()}` });
  };

  const handleCancel = () => {
    setEditingPost(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (!editingPost) return;
    const { name, value } = e.target;
    
    let updatedPost = { ...editingPost };

    if (name === 'tags') {
      updatedPost = { ...updatedPost, tags: value.split(',').map(tag => tag.trim()) };
    } else {
      updatedPost = { ...updatedPost, [name]: value };
    }
    
    if (name === 'title') {
      updatedPost.slug = slugify(value);
    }
    
    setEditingPost(updatedPost);
  };

  const handleSave = async () => {
    if (!editingPost) return;
    const existing = data.blogPosts.find(p => p.id === editingPost.id);
    let newPosts;
    if (existing) {
      newPosts = data.blogPosts.map(p => p.id === editingPost.id ? editingPost : p);
    } else {
      newPosts = [...data.blogPosts, editingPost];
    }
    await updateData({ ...data, blogPosts: newPosts });
    setEditingPost(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this blog post?')) {
      const newPosts = data.blogPosts.filter(p => p.id !== id);
      updateData({ ...data, blogPosts: newPosts });
    }
  };

  if (editingPost) {
    return (
      <div>
        <h2 className="text-2xl font-bold mb-4 text-stone-700">{editingPost.title ? `Editing: ${editingPost.title}` : 'Add New Post'}</h2>
        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">{error}</div>}
        <div className="bg-cream-100 p-6 rounded-lg shadow-md border border-cream-200 space-y-4">
          <input name="title" value={editingPost.title} onChange={handleChange} placeholder="Post Title" className="w-full form-input bg-white" />
          <input name="slug" value={editingPost.slug} onChange={handleChange} placeholder="URL Slug" className="w-full form-input bg-cream-200" readOnly />
          <textarea name="summary" value={editingPost.summary} onChange={handleChange} placeholder="Summary for preview card" className="w-full form-textarea bg-white" rows={3} />
          <textarea name="content" value={editingPost.content} onChange={handleChange} placeholder="Main Content (Markdown supported)" className="w-full form-textarea bg-white" rows={20} />
          <input name="imageUrl" value={editingPost.imageUrl} onChange={handleChange} placeholder="Image URL" className="w-full form-input bg-white" />
          <input name="tags" value={editingPost.tags.join(', ')} onChange={handleChange} placeholder="Tags (comma-separated)" className="w-full form-input bg-white" />
          <input name="publishedDate" value={editingPost.publishedDate} onChange={handleChange} type="date" className="w-full form-input bg-white" />
          <div className="flex justify-end space-x-4">
            <button onClick={handleCancel} className="px-4 py-2 rounded-md bg-stone-200 hover:bg-stone-300 text-stone-700">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-semibold disabled:bg-stone-400 disabled:cursor-not-allowed">
              {saving ? 'Saving...' : 'Save Post'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-stone-800">Blog Posts</h1>
        <button onClick={handleAddNew} className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-semibold">Add New Post</button>
      </div>
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">{error}</div>}
      <div className="space-y-4">
        {data.blogPosts.map(post => (
          <div key={post.id} className="bg-cream-100 p-4 rounded-lg shadow-md border border-cream-200 flex justify-between items-center">
            <div>
              <p className="font-semibold text-stone-800">{post.title}</p>
              <p className="text-sm text-stone-500">{post.publishedDate}</p>
            </div>
            <div className="space-x-2 flex-shrink-0">
              <button onClick={() => handleSelectPost(post)} className="px-3 py-1 text-sm rounded-md bg-stone-200 hover:bg-stone-300 text-stone-700">Edit</button>
              <button onClick={() => handleDelete(post.id)} className="px-3 py-1 text-sm rounded-md bg-red-500/10 hover:bg-red-500/20 text-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default BlogEditor;
