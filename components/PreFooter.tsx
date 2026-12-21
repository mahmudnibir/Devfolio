import React from 'react';
import NewsletterSignup from './NewsletterSignup';

const PreFooter: React.FC = () => {
  return (
    <section className="bg-cream-100/50 py-20">
      <div className="container mx-auto px-6 md:px-12">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div className="text-center md:text-left">
            <h2 className="text-3xl md:text-4xl font-bold text-stone-800 mb-4">
              Stay Updated
            </h2>
            <p className="text-lg text-stone-600">
              Join my newsletter to receive updates on new projects, blog posts, and tech insights directly in your inbox.
            </p>
          </div>
          <div className="w-full">
            <NewsletterSignup />
          </div>
        </div>
      </div>
    </section>
  );
};

export default PreFooter;