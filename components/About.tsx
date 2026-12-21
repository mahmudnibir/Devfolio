import React, { useContext } from 'react';
import Section from './Section';
import { DataContext } from '../contexts/DataContext';
import { GlobeAltIcon, ChatBubbleBottomCenterTextIcon } from './IconComponents';

const About: React.FC = () => {
  const { data } = useContext(DataContext);
  const { about } = data.content;

  return (
    <Section id="about" title="About Me" icon={<GlobeAltIcon />}>
      <div
        data-xray-component="About"
        data-xray-file="components/About.tsx"
        data-xray-note="Responsive 2-column narrative layout paired with a centered circular avatar container and secondary story block driven by DataContext."
        className="p-1"
      >
      <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
        <div className="text-base sm:text-lg leading-relaxed space-y-4 min-w-0">
          <p>{about.p1}</p>
          <p>{about.p2}</p>
        </div>
        <div className="relative w-full flex items-center justify-center mt-4 md:mt-0">
            <div className="relative w-56 h-56 sm:w-72 sm:h-72 md:w-80 md:h-80">
                <div className="absolute inset-0 rounded-full bg-amber-500/10 blur-2xl animate-pulse"></div>
                <img
                    src={about.profileImageUrl}
                    alt="Nibir Mahmud"
                    className="relative w-full h-full object-cover rounded-full shadow-lg ring-4 ring-cream-100"
                />
            </div>
        </div>
      </div>
      
      {/* Story section moved below the main grid for better layout */}
      <div className="mt-12 md:mt-20 max-w-4xl mx-auto">
        <div className="bg-cream-100/50 p-5 sm:p-6 rounded-lg border-2 border-dashed border-cream-300">
          <h3 className="flex items-center justify-center gap-2.5 sm:gap-3 font-bold text-lg sm:text-xl text-stone-700 mb-3">
            <ChatBubbleBottomCenterTextIcon className="w-6 h-6 sm:w-7 sm:h-7 text-amber-500 flex-shrink-0" />
            <span>A Little Story</span>
          </h3>
          <p className="text-stone-600 italic text-center">
            {about.story}
          </p>
        </div>
      </div>
      </div>
    </Section>
  );
};

export default About;