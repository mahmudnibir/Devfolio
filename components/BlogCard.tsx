import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, ArrowUpRight } from 'lucide-react';
import type { BlogPost } from '../types';
import Link from './Link';

interface BlogCardProps {
  post: BlogPost;
  index: number;
}

const BlogCoverPlaceholder: React.FC<{ title: string; tag?: string }> = ({ title, tag }) => (
  <div
    className="w-full aspect-video bg-cream-200 border-b border-cream-300 flex flex-col items-center justify-center gap-2.5 p-6 text-center select-none"
    style={{
      backgroundImage:
        'linear-gradient(to right, rgba(31, 27, 46, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(31, 27, 46, 0.06) 1px, transparent 1px)',
      backgroundSize: '14px 14px',
    }}
    role="img"
    aria-label={title}
  >
    <div className="w-12 h-12 rounded-md bg-amber-500/20 border-2 border-stone-900 flex items-center justify-center text-amber-700">
      <BookOpen className="w-6 h-6" />
    </div>
    <span className="font-xray-mono text-[11px] font-bold uppercase tracking-wider text-stone-700">
      {tag || 'Article'}
    </span>
  </div>
);

const BlogCard: React.FC<BlogCardProps> = ({ post, index }) => {
  const { title, summary, tags, imageUrl, slug, publishedDate } = post;
  const [isVisible, setIsVisible] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [imageUrl]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.unobserve(el);
  }, []);

  const showImage = Boolean(imageUrl && imageUrl.trim()) && !imgFailed;

  return (
    <article
      ref={cardRef}
      className={`group min-w-0 bg-cream-100 rounded-lg overflow-hidden border border-cream-300/80 transition-all duration-300 ease-out flex flex-col hover:-translate-y-1 ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
      }`}
      style={{ transitionDelay: `${Math.min(index, 6) * 60}ms` }}
    >
      <Link to={`/blog/${slug}`} className="block overflow-hidden aspect-video bg-cream-200">
        {showImage ? (
          <img
            src={imageUrl}
            alt={title}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <BlogCoverPlaceholder title={title} tag={tags[0]} />
        )}
      </Link>
      <div className="p-5 sm:p-6 flex flex-col flex-grow min-w-0">
        <p className="font-xray-mono text-xs text-stone-500 mb-2">{publishedDate}</p>
        <h3 className="text-lg font-bold text-stone-800 mb-2 leading-snug transition-colors duration-200 group-hover:text-amber-600">
          <Link to={`/blog/${slug}`}>{title}</Link>
        </h3>
        <p className="text-sm text-stone-600 leading-relaxed mb-4 flex-grow">{summary}</p>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {tags.map((tag) => (
            <span
              key={tag}
              className="bg-cream-200 text-stone-700 text-[11px] font-semibold px-2.5 py-0.5 rounded-full whitespace-nowrap"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="mt-auto pt-4 border-t border-cream-200">
          <Link
            to={`/blog/${slug}`}
            className="inline-flex items-center gap-1 text-amber-600 font-semibold text-sm hover:text-amber-700 transition-colors whitespace-nowrap"
          >
            <span>Read Article</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default BlogCard;