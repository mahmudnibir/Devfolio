import React, { useState, useEffect, useRef } from 'react';

interface SectionProps {
  id: string;
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({ id, title, icon, children }) => {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(sectionRef.current!);
        }
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  return (
    <section id={id} data-xray-section={id} ref={sectionRef} className="py-14 sm:py-20 md:py-28">
      <div className={`relative text-center mb-10 sm:mb-16 transition-all duration-700 ease-out ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-stone-800 flex flex-wrap items-center justify-center gap-3 sm:gap-4 px-1">
          {icon && <span className="text-amber-500 shrink-0">{icon}</span>}
          <span>{title}</span>
        </h2>
        <div className="absolute left-1/2 -translate-x-1/2 bottom-[-10px] h-1 bg-amber-500/30 rounded-full overflow-hidden">
          <div className={`h-full bg-amber-500 ${isVisible ? 'animate-draw-line' : 'w-0'}`} />
        </div>
      </div>
      {children}
    </section>
  );
};

export default Section;