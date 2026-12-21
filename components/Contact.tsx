import React, { useState, useContext } from 'react';
import Section from './Section';
import { GitHubIcon, LinkedInIcon, MailIcon, UserIcon, PencilSquareIcon, CheckCircleIcon, EnvelopeIcon, FiverrIcon } from './IconComponents';
import { DataContext } from '../contexts/DataContext';

type FormStatus = 'idle' | 'sending' | 'success' | 'error';

const Contact: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState<FormStatus>('idle');
  const { data } = useContext(DataContext);
  const { contact } = data.content;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus('sending');
    setTimeout(() => {
      if (Math.random() > 0.1) {
        setStatus('success');
        setFormData({ name: '', email: '', message: '' });
      } else {
        setStatus('error');
      }
    }, 2000);
  };

  const directContactInfo = [
    { 
      icon: <MailIcon />,
      label: 'Email',
      value: contact.email,
      href: `mailto:${contact.email}`
    },
    { 
      icon: <GitHubIcon />,
      label: 'GitHub',
      value: contact.github.replace('https://', ''),
      href: contact.github
    },
    { 
      icon: <LinkedInIcon />,
      label: 'LinkedIn',
      value: contact.linkedin.replace('https://', ''),
      href: contact.linkedin
    },
    { 
      icon: <FiverrIcon />,
      label: 'Fiverr',
      value: contact.fiverr.replace('https://', ''),
      href: contact.fiverr
    },
  ];

  return (
    <Section id="contact" title="Get In Touch" icon={<EnvelopeIcon />}>
      <div
        data-xray-component="Contact"
        data-xray-file="components/Contact.tsx"
        data-xray-note="2-column layout combining direct social contact channels with a controlled React state machine form (idle / sending / success / error)."
        className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-start"
      >
        
        {/* Left Column: Info */}
        <div className="text-lg">
          <h3 className="text-2xl font-bold text-stone-800 mb-4">Let's Connect</h3>
          <p className="mb-8">
            I'm currently available for freelance work and open to discussing new projects. Whether you have a question or just want to say hi, feel free to reach out. The best way to get in touch is by using the form on this page or through my social channels.
          </p>
          <div className="space-y-6">
            {directContactInfo.map(item => (
              <a key={item.label} href={item.href} target="_blank" rel="noopener noreferrer" className="flex items-center group">
                <span className="p-3 bg-cream-100 rounded-full mr-4 transition-colors group-hover:bg-amber-100">
                  {React.cloneElement(item.icon, { className: 'w-6 h-6 text-amber-600' })}
                </span>
                <div>
                  <h4 className="font-semibold text-stone-700">{item.label}</h4>
                  <p className="text-stone-500 group-hover:text-amber-600 transition-colors">{item.value}</p>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Right Column: Form */}
        <div className="bg-cream-100/50 p-8 rounded-lg shadow-lg border border-cream-200 w-full">
          {status === 'success' ? (
            <div className="text-center text-green-600 py-8">
              <CheckCircleIcon />
              <h3 className="text-2xl font-bold mb-2">Message Sent!</h3>
              <p>Thanks for reaching out. I'll be in touch shortly.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative">
                <label htmlFor="name" className="sr-only">Name</label>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                   <UserIcon />
                </div>
                <input type="text" name="name" id="name" required value={formData.name} onChange={handleChange} placeholder="Your Name" className="w-full bg-cream-200 border border-cream-300 rounded-md pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 transition" />
              </div>
              <div className="relative">
                <label htmlFor="email" className="sr-only">Email</label>
                 <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                   <MailIcon className="w-5 h-5" />
                </div>
                <input type="email" name="email" id="email" required value={formData.email} onChange={handleChange} placeholder="Your Email" className="w-full bg-cream-200 border border-cream-300 rounded-md pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 transition" />
              </div>
              <div className="relative">
                <label htmlFor="message" className="sr-only">Message</label>
                <div className="absolute top-4 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                   <PencilSquareIcon />
                </div>
                <textarea name="message" id="message" rows={5} required value={formData.message} onChange={handleChange} placeholder="Your Message" className="w-full bg-cream-200 border border-cream-300 rounded-md pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 transition"></textarea>
              </div>
              <div>
                <button type="submit" disabled={status === 'sending'} className="w-full bg-amber-500 text-white font-semibold py-3 px-6 rounded-md hover:bg-amber-600 transition-all duration-300 disabled:bg-stone-400 disabled:cursor-not-allowed flex items-center justify-center shadow-lg shadow-amber-500/30 transform hover:-translate-y-0.5">
                  {status === 'sending' ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Sending...
                    </>
                  ) : (
                    'Send Message'
                  )}
                </button>
              </div>
              {status === 'error' && <p className="text-red-500 mt-4 text-sm text-center">Something went wrong. Please try again.</p>}
            </form>
          )}
        </div>
      </div>
    </Section>
  );
};

export default Contact;