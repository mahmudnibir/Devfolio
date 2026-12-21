import React, { useState, useEffect, useRef } from 'react';
import type { ExperienceItem as ExperienceItemType } from '../types';
import { BriefcaseIcon } from './IconComponents';

interface ExperienceItemProps {
  experience: ExperienceItemType;
  index: number;
}

const ExperienceItem: React.FC<ExperienceItemProps> = ({ experience, index }) => {
  const { role, company, period, tasks } = experience;
  const [isVisible, setIsVisible] = useState(false);
  const itemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(itemRef.current!);
        }
      },
      { threshold: 0.2 }
    );

    if (itemRef.current) {
      observer.observe(itemRef.current);
    }

    return () => {
      if (itemRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        observer.unobserve(itemRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={itemRef}
      className={`mb-10 transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-5'}`}
      style={{ transitionDelay: `${index * 150}ms` }}
    >
      <span className="absolute flex items-center justify-center w-8 h-8 bg-amber-100 rounded-full -left-[17px] ring-4 ring-cream-50 text-amber-600">
        <BriefcaseIcon />
      </span>
      <div className="ml-7 sm:ml-10 min-w-0">
        <h3 className="flex flex-wrap items-center gap-2 mb-1.5 text-base sm:text-lg font-semibold text-stone-800 leading-snug">
          <span>{role}</span>
          <span className="text-amber-700 text-xs sm:text-sm font-medium px-2.5 py-0.5 rounded bg-amber-100 whitespace-nowrap">
            {company}
          </span>
        </h3>
        <time className="block mb-2 text-sm font-normal leading-none text-stone-500">{period}</time>
        <ul className="mt-3 sm:mt-4 space-y-2 list-disc list-inside text-stone-600 break-words">
          {tasks.map((task, index) => (
            <li key={index}>{task}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ExperienceItem;