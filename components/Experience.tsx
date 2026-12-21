import React, { useContext } from 'react';
import Section from './Section';
import ExperienceItem from './ExperienceItem';
import { DataContext } from '../contexts/DataContext';
import { BriefcaseIcon } from './IconComponents';

const Experience: React.FC = () => {
  const { data } = useContext(DataContext);
  const { experiences } = data;
  
  return (
    <Section id="experience" title="Work Experience" icon={<BriefcaseIcon />}>
      <div
        data-xray-component="Experience"
        data-xray-file="components/Experience.tsx"
        data-xray-note="Vertical chronological career timeline rendered from DataContext experiences array with expandable role details."
        className="relative border-l-2 border-cream-200 ml-4 sm:ml-5 md:ml-2"
      >
        {experiences.map((exp, index) => (
          <ExperienceItem key={exp.id} experience={exp} index={index} />
        ))}
      </div>
    </Section>
  );
};

export default Experience;