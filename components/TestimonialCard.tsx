import React, { useState, useEffect, useRef } from 'react';
import { Testimonial } from '../types';

interface TestimonialCardProps {
  testimonial: Testimonial;
  index: number;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({ testimonial, index }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const QUOTE_LENGTH_LIMIT = 180; // characters
  const isLongQuote = testimonial.quote.length > QUOTE_LENGTH_LIMIT;
  
  const displayedQuote = isLongQuote && !isExpanded 
    ? `${testimonial.quote.substring(0, QUOTE_LENGTH_LIMIT)}...` 
    : testimonial.quote;

  return (
    <div
      className={`bg-cream-100 p-8 rounded-lg shadow-md transition-all duration-300 w-[24rem] h-full flex flex-col`}
    >
      <blockquote className="text-stone-600 italic mb-6 flex-grow">
        <svg className="w-8 h-8 text-cream-300 mb-4" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 18 14">
            <path d="M6 0H2a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4v1a3 3 0 0 1-3 3H2a1 1 0 0 0 0 2h1a5.006 5.006 0 0 0 5-5V2a2 2 0 0 0-2-2Zm10 0h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h4v1a3 3 0 0 1-3 3h-1a1 1 0 0 0 0 2h1a5.006 5.006 0 0 0 5-5V2a2 2 0 0 0-2-2Z"/>
        </svg>
        <p className="transition-all duration-300">"{displayedQuote}"</p>
      </blockquote>
      <footer className="text-right mt-auto pt-4">
        <p className="font-bold text-stone-800">{testimonial.author}</p>
        <p className="text-sm text-stone-500">{testimonial.title}</p>
        {isLongQuote && (
          <button 
            onClick={() => setIsExpanded(!isExpanded)} 
            className="text-amber-600 font-semibold text-sm mt-2 hover:underline focus:outline-none"
          >
            {isExpanded ? 'Show Less' : 'Show More'}
          </button>
        )}
      </footer>
    </div>
  );
};

export default TestimonialCard;
