import React, { useContext, useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { marked } from 'marked';
import { DataContext } from '../contexts/DataContext';
import { BlogPost } from '../types';
import Header from './Header';
import Footer from './Footer';
import Link from './Link';
import NotFoundPage from './NotFoundPage';

interface BlogPostPageProps {
  slug: string;
}

const BlogPostPage: React.FC<BlogPostPageProps> = ({ slug }) => {
  const { data } = useContext(DataContext);
  const [post, setPost] = useState<BlogPost | null>(null);

  useEffect(() => {
    const foundPost = data.blogPosts.find((p) => p.slug === slug) || null;
    setPost(foundPost);
    if (foundPost) {
      document.title = `${foundPost.title} | Nibir Mahmud`;
    }
    window.scrollTo(0, 0);
  }, [slug, data.blogPosts]);

  if (!post) {
    return (
      <NotFoundPage
        path={`/blog/${slug}`}
        heading="Article Not Found"
        message="We couldn't find that blog post. It may have been renamed or removed."
      />
    );
  }

  const getHTML = (markdown: string) => {
    const rawMarkup = marked.parse(markdown);
    return { __html: rawMarkup as string };
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-6 md:px-12 py-16 md:py-20">
        <article
          data-xray-component="BlogPostPage"
          data-xray-file="components/BlogPostPage.tsx"
          data-xray-note="Markdown article view parsed via marked.js inside a constrained max-w-4xl reading container."
          className="max-w-4xl mx-auto"
        >
          <div className="mb-8">
            <Link
              to="/#blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-600 hover:underline whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Articles</span>
            </Link>
          </div>

          <header className="mb-10 text-center">
            <p className="text-sm font-xray-mono text-stone-500 mb-3">{post.publishedDate}</p>
            <h1 className="text-3xl md:text-5xl font-extrabold text-stone-800 leading-tight">
              {post.title}
            </h1>
            <div className="flex justify-center flex-wrap gap-2 mt-5">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="bg-cream-200 text-stone-700 text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap"
                >
                  {tag}
                </span>
              ))}
            </div>
          </header>

          {post.imageUrl && (
            <img
              src={post.imageUrl}
              alt={post.title}
              className="w-full h-auto max-h-[480px] object-cover rounded-lg mb-10 border-2 border-stone-900"
            />
          )}

          <div
            className="prose prose-lg max-w-none prose-headings:text-stone-900 prose-a:text-amber-600 hover:prose-a:text-amber-700 prose-code:text-amber-700"
            dangerouslySetInnerHTML={getHTML(post.content)}
          />
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default BlogPostPage;