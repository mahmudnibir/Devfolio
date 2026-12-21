import React, { useContext, useEffect, useState } from 'react';
import { ArrowLeft, BookOpen } from 'lucide-react';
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
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const foundPost = data.blogPosts.find((p) => p.slug === slug) || null;
    setPost(foundPost);
    setImgFailed(false);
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

  const showImage = Boolean(post.imageUrl && post.imageUrl.trim()) && !imgFailed;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 sm:px-6 md:px-12 py-10 sm:py-16 md:py-20">
        <article
          data-xray-component="BlogPostPage"
          data-xray-file="components/BlogPostPage.tsx"
          data-xray-note="Markdown article view parsed via marked.js inside a constrained max-w-4xl reading container."
          className="max-w-4xl mx-auto min-w-0"
        >
          <div className="mb-6 sm:mb-8">
            <Link
              to="/#blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-600 hover:underline whitespace-nowrap min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Articles</span>
            </Link>
          </div>

          <header className="mb-8 sm:mb-10 text-center">
            <p className="text-xs sm:text-sm font-xray-mono text-stone-500 mb-3">{post.publishedDate}</p>
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-extrabold text-stone-800 leading-tight break-words">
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

          {showImage ? (
            <img
              src={post.imageUrl}
              alt={post.title}
              onError={() => setImgFailed(true)}
              className="w-full aspect-video object-cover rounded-lg mb-10 border-2 border-stone-900"
            />
          ) : (
            <div
              className="w-full aspect-video rounded-lg mb-10 bg-cream-200 border-2 border-stone-900 flex flex-col items-center justify-center gap-3 p-8 text-center"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(31, 27, 46, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(31, 27, 46, 0.06) 1px, transparent 1px)',
                backgroundSize: '16px 16px',
              }}
              role="img"
              aria-label={post.title}
            >
              <div className="w-16 h-16 rounded-md bg-amber-500/20 border-2 border-stone-900 flex items-center justify-center text-amber-700">
                <BookOpen className="w-8 h-8" />
              </div>
              <span className="font-xray-mono text-xs font-bold uppercase tracking-wider text-stone-700">
                {post.tags[0] || 'Article'}
              </span>
            </div>
          )}

          <div
            className="prose prose-base sm:prose-lg max-w-none min-w-0 overflow-x-hidden break-words prose-headings:text-stone-900 prose-a:text-amber-600 hover:prose-a:text-amber-700 prose-code:text-amber-700 prose-pre:overflow-x-auto prose-pre:max-w-full"
            dangerouslySetInnerHTML={getHTML(post.content)}
          />
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default BlogPostPage;