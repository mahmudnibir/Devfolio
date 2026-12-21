import React, { useContext, useEffect, useState } from 'react';
import { marked } from 'marked';
import { DataContext } from '../contexts/DataContext';
import { BlogPost } from '../types';
import Header from './Header';
import Footer from './Footer';
import Link from './Link';

interface BlogPostPageProps {
  slug: string;
}

const BlogPostPage: React.FC<BlogPostPageProps> = ({ slug }) => {
  const { data } = useContext(DataContext);
  const [post, setPost] = useState<BlogPost | null>(null);

  useEffect(() => {
    const foundPost = data.blogPosts.find(p => p.slug === slug) || null;
    setPost(foundPost);
    window.scrollTo(0, 0);
  }, [slug, data.blogPosts]);

  if (!post) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-6 md:px-12 py-20 text-center">
            <h1 className="text-4xl font-bold text-stone-800">Post not found</h1>
            <p className="mt-4">Sorry, we couldn't find the blog post you're looking for.</p>
            <Link to="#" className="mt-8 inline-block bg-amber-500 text-white font-semibold py-3 px-6 rounded-md hover:bg-amber-600 transition-all duration-300">
                Back to Home
            </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const getHTML = (markdown: string) => {
    // FIX: The `mangle` option is not a valid option in the current `marked` version, resolving the TypeScript error. It has been removed.
    const rawMarkup = marked.parse(markdown);
    return { __html: rawMarkup as string };
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-6 md:px-12 py-20">
        <article
          data-xray-component="BlogPostPage"
          data-xray-file="components/BlogPostPage.tsx"
          data-xray-note="Markdown article view parsed via marked.js inside a constrained max-w-4xl reading container."
          className="max-w-4xl mx-auto"
        >
            <header className="mb-12 text-center">
                <p className="text-stone-500 mb-2">{post.publishedDate}</p>
                <h1 className="text-4xl md:text-5xl font-extrabold text-stone-800">{post.title}</h1>
                <div className="flex justify-center flex-wrap gap-2 mt-4">
                    {post.tags.map(tag => (
                        <span key={tag} className="bg-cream-200 text-stone-600 text-xs font-semibold px-2.5 py-1 rounded-full">{tag}</span>
                    ))}
                </div>
            </header>
            <img src={post.imageUrl} alt={post.title} className="w-full h-auto max-h-[500px] object-cover rounded-lg shadow-lg mb-12" />

            <div 
                className="prose prose-lg lg:prose-xl max-w-none prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl prose-a:text-amber-600 hover:prose-a:text-amber-700"
                dangerouslySetInnerHTML={getHTML(post.content)}
            />
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default BlogPostPage;