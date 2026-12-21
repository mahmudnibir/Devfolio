import React, { useContext, useMemo, useState } from 'react';
import Section from './Section';
import BlogCard from './BlogCard';
import { DataContext } from '../contexts/DataContext';
import { DocumentTextIcon } from './IconComponents';

const Blog: React.FC = () => {
  const { data } = useContext(DataContext);
  const { blogPosts } = data;
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const allCategories = useMemo(() => {
    const categories = new Set<string>();
    blogPosts.forEach(p => p.tags.forEach(tag => categories.add(tag)));
    return ['All', ...Array.from(categories)];
  }, [blogPosts]);

  const filteredPosts = useMemo(() => {
    return blogPosts
      .filter(post => 
        activeCategory === 'All' || post.tags.includes(activeCategory)
      )
      .filter(post => 
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        post.summary.toLowerCase().includes(searchTerm.toLowerCase())
      );
  }, [blogPosts, searchTerm, activeCategory]);

  return (
    <Section id="blog" title="From My Blog" icon={<DocumentTextIcon />}>
      <div className="max-w-xl mx-auto mb-10 sm:mb-12">
        <div className="mb-6 sm:mb-8">
            <input 
              type="search"
              placeholder="Search articles..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full min-h-[44px] bg-white border border-cream-200 rounded-full px-5 py-3 text-base sm:text-sm text-stone-700 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500 shadow-sm transition-shadow focus:shadow-md"
            />
        </div>
        <div className="flex justify-center flex-wrap gap-2">
          {allCategories.map(category => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold rounded-full transition-all duration-300 whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 focus:ring-offset-cream-50 ${
                activeCategory === category
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'text-stone-500 bg-cream-100 hover:bg-cream-200 hover:text-stone-700'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {filteredPosts.length > 0 ? (
        <div
          data-xray-component="Blog"
          data-xray-file="components/Blog.tsx"
          data-xray-note="Client-side memoized search and tag filtering feeding a responsive 1/2/3-column CSS Grid of Markdown-backed articles."
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {filteredPosts.map((post, index) => (
            <BlogCard key={post.id} post={post} index={index} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
            <h3 className="text-xl font-semibold">No posts found</h3>
            <p className="text-stone-500 mt-2">Try adjusting your search or filter.</p>
        </div>
      )}
    </Section>
  );
};

export default Blog;
