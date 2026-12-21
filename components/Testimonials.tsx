import React, { useContext } from 'react';
import Section from './Section';
import TestimonialCard from './TestimonialCard';
import { DataContext } from '../contexts/DataContext';
import { ChatBubbleLeftRightIcon } from './IconComponents';

const Testimonials: React.FC = () => {
  const { data } = useContext(DataContext);
  const { testimonials } = data;
  
  if (!testimonials || testimonials.length === 0) {
    return null;
  }
  
  return (
    <Section id="testimonials" title="What Others Say" icon={<ChatBubbleLeftRightIcon />}>
      <div
        data-xray-component="Testimonials"
        data-xray-file="components/Testimonials.tsx"
        data-xray-note="Cloned dual-track CSS marquee displaying equal-height testimonial cards with masked horizontal fade edges."
        className="relative group [mask-image:linear-gradient(to_right,transparent,white_10%,white_90%,transparent)] -mx-6 overflow-hidden"
      >
        <div className="flex">
          <div className="flex flex-shrink-0 items-stretch animate-marquee-slow group-hover:[animation-play-state:paused]">
            {testimonials.map((testimonial, index) => (
                <div key={testimonial.id} className="px-4 py-4">
                    <TestimonialCard testimonial={testimonial} index={index} />
                </div>
            ))}
          </div>
          <div className="flex flex-shrink-0 items-stretch animate-marquee-slow group-hover:[animation-play-state:paused]" aria-hidden="true">
             {testimonials.map((testimonial, index) => (
                <div key={`${testimonial.id}-clone`} className="px-4 py-4">
                    <TestimonialCard testimonial={testimonial} index={index} />
                </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
};

export default Testimonials;