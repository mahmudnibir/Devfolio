
import React, { useContext, useState } from 'react';
import { DataContext } from '../../contexts/DataContext';
import { Project } from '../../types';
import { slugify } from '../../utils/slugify';

const emptyProject: Project = { id: '', slug: '', title: '', description: '', tags: [], imageUrl: '', repoUrl: '', liveUrl: '', iframeUrl: '', displayType: 'image', caseStudy: { problem: '', process: '', challenges: '', solution: ''} };

const ProjectEditor: React.FC = () => {
  const { data, updateData, saving, error } = useContext(DataContext);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const handleSelectProject = (project: Project) => {
    const projectWithCaseStudy = { ...project, caseStudy: project.caseStudy || { problem: '', process: '', challenges: '', solution: '' } };
    setEditingProject(projectWithCaseStudy);
  };

  const handleAddNew = () => {
    setEditingProject({ ...emptyProject, id: `proj-${Date.now()}` });
  };
  
  const handleCancel = () => {
    setEditingProject(null);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    if (!editingProject) return;
    const { name, value } = e.target;
    
    let updatedProject = { ...editingProject };

    if (name === 'tags') {
      updatedProject.tags = value.split(',').map(tag => tag.trim());
    } else if (name.startsWith('caseStudy.')) {
        const field = name.split('.')[1] as keyof Project['caseStudy'];
        updatedProject.caseStudy = { ...updatedProject.caseStudy!, [field]: value };
    } else {
      updatedProject = { ...updatedProject, [name]: value };
    }
    
    if(name === 'title') {
        updatedProject.slug = slugify(value);
    }
    setEditingProject(updatedProject);
  };

  const handleSave = async () => {
    if (!editingProject) return;
    const existing = data.projects.find(p => p.id === editingProject.id);
    let newProjects;
    if (existing) {
      newProjects = data.projects.map(p => p.id === editingProject.id ? editingProject : p);
    } else {
      newProjects = [...data.projects, editingProject];
    }
    await updateData({ ...data, projects: newProjects });
    setEditingProject(null);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      const newProjects = data.projects.filter(p => p.id !== id);
      updateData({ ...data, projects: newProjects });
    }
  };

  if (editingProject) {
    return (
      <div>
        <h2 className="text-2xl font-bold mb-4 text-stone-700">{editingProject.title ? `Editing: ${editingProject.title}` : 'Add New Project'}</h2>
        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">{error}</div>}
        <div className="space-y-6">
            <div className="bg-cream-100 p-6 rounded-lg shadow-md border border-cream-200">
                <h3 className="text-lg font-semibold mb-4 text-stone-700">Core Details</h3>
                <div className="space-y-4">
                    <input name="title" value={editingProject.title} onChange={handleChange} placeholder="Title" className="w-full form-input bg-white" />
                    <input name="slug" value={editingProject.slug} onChange={handleChange} placeholder="URL Slug" className="w-full form-input bg-cream-200" readOnly />
                    <textarea name="description" value={editingProject.description} onChange={handleChange} placeholder="Description" className="w-full form-textarea bg-white" rows={4} />
                    <input name="imageUrl" value={editingProject.imageUrl} onChange={handleChange} placeholder="Image URL" className="w-full form-input bg-white" />
                    <input name="tags" value={editingProject.tags.join(', ')} onChange={handleChange} placeholder="Tags (comma-separated)" className="w-full form-input bg-white" />
                     <div>
                      <label htmlFor="displayType" className="block text-sm font-medium text-stone-600">Display Type</label>
                      <select
                        id="displayType"
                        name="displayType"
                        value={editingProject.displayType || 'image'}
                        onChange={handleChange}
                        className="w-full form-select bg-white mt-1"
                      >
                        <option value="image">Image Only</option>
                        <option value="live-demo">Live Demo Button</option>
                        <option value="live-preview">Live Preview (iFrame)</option>
                      </select>
                      <p className="text-xs text-stone-500 mt-1">
                        Controls the main interaction on the project card. Ensure the corresponding URL is set below.
                      </p>
                    </div>
                </div>
            </div>

            <div className="bg-cream-100 p-6 rounded-lg shadow-md border border-cream-200">
                <h3 className="text-lg font-semibold mb-4 text-stone-700">Links</h3>
                <div className="space-y-4">
                    <input name="repoUrl" value={editingProject.repoUrl} onChange={handleChange} placeholder="Repo URL" className="w-full form-input bg-white" />
                    <input name="liveUrl" value={editingProject.liveUrl} onChange={handleChange} placeholder="Live URL (optional)" className="w-full form-input bg-white" />
                    <input name="iframeUrl" value={editingProject.iframeUrl} onChange={handleChange} placeholder="iFrame URL for Live Preview (optional)" className="w-full form-input bg-white" />
                </div>
            </div>

            <div className="bg-cream-100 p-6 rounded-lg shadow-md border border-cream-200">
              <h3 className="text-lg font-semibold mb-4 text-stone-700">Case Study (Optional)</h3>
              <div className="space-y-4">
                <textarea name="caseStudy.problem" value={editingProject.caseStudy?.problem} onChange={handleChange} placeholder="Problem Statement" className="w-full form-textarea bg-white" rows={3} />
                <textarea name="caseStudy.process" value={editingProject.caseStudy?.process} onChange={handleChange} placeholder="Process" className="w-full form-textarea bg-white" rows={5} />
                <textarea name="caseStudy.challenges" value={editingProject.caseStudy?.challenges} onChange={handleChange} placeholder="Challenges" className="w-full form-textarea bg-white" rows={3} />
                <textarea name="caseStudy.solution" value={editingProject.caseStudy?.solution} onChange={handleChange} placeholder="Solution" className="w-full form-textarea bg-white" rows={5} />
              </div>
          </div>

          <div className="flex justify-end space-x-4 pt-4">
            <button onClick={handleCancel} className="px-4 py-2 rounded-md bg-stone-200 hover:bg-stone-300 text-stone-700">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-semibold disabled:bg-stone-400 disabled:cursor-not-allowed">
              {saving ? 'Saving...' : 'Save Project'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-stone-800">Projects</h1>
        <button onClick={handleAddNew} className="px-4 py-2 rounded-md bg-amber-500 hover:bg-amber-600 text-white font-semibold">Add New Project</button>
      </div>
       {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-6" role="alert">{error}</div>}
      <div className="space-y-4">
        {data.projects.map(project => (
          <div key={project.id} className="bg-cream-100 p-4 rounded-lg shadow-md border border-cream-200 flex justify-between items-center">
            <div>
              <p className="font-semibold text-stone-800">{project.title}</p>
              <div className="flex flex-wrap gap-1 mt-1">
                  {project.tags.slice(0, 4).map(tag => (
                      <span key={tag} className="text-xs bg-cream-200 text-stone-600 px-2 py-0.5 rounded-full">{tag}</span>
                  ))}
              </div>
            </div>
            <div className="space-x-2 flex-shrink-0">
              <button onClick={() => handleSelectProject(project)} className="px-3 py-1 text-sm rounded-md bg-stone-200 hover:bg-stone-300 text-stone-700">Edit</button>
              <button onClick={() => handleDelete(project.id)} className="px-3 py-1 text-sm rounded-md bg-red-500/10 hover:bg-red-500/20 text-red-600">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProjectEditor;
