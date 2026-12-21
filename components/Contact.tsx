import React, { useState, useContext } from 'react';
import { Globe } from 'lucide-react';
import Section from './Section';
import {
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
  UserIcon,
  PencilSquareIcon,
  CheckCircleIcon,
  EnvelopeIcon,
} from './IconComponents';
import { DataContext } from '../contexts/DataContext';

const Contact: React.FC = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const { data } = useContext(DataContext);
  const { contact } = data.content;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio inquiry from ${formData.name.trim() || 'a visitor'}`);
    const body = encodeURIComponent(
      `Name: ${formData.name.trim()}\nEmail: ${formData.email.trim()}\n\n${formData.message.trim()}`
    );
    const mailtoUrl = `mailto:${contact.email}?subject=${subject}&body=${body}`;
    window.location.href = mailtoUrl;
    setSubmitted(true);
  };

  const directContactInfo = [
    contact.email && {
      icon: <MailIcon />,
      label: 'Email',
      value: contact.email,
      href: `mailto:${contact.email}`,
      external: false,
    },
    contact.github && {
      icon: <GitHubIcon />,
      label: 'GitHub',
      value: contact.github.replace(/^https?:\/\//, ''),
      href: contact.github,
      external: true,
    },
    contact.linkedin && {
      icon: <LinkedInIcon />,
      label: 'LinkedIn',
      value: contact.linkedin.replace(/^https?:\/\//, ''),
      href: contact.linkedin,
      external: true,
    },
    contact.facebook && {
      icon: <Globe />,
      label: 'Facebook',
      value: contact.facebook.replace(/^https?:\/\/(www\.)?/, ''),
      href: contact.facebook,
      external: true,
    },
  ].filter(Boolean) as Array<{
    icon: React.ReactElement<{ className?: string }>;
    label: string;
    value: string;
    href: string;
    external: boolean;
  }>;

  return (
    <Section id="contact" title="Get In Touch" icon={<EnvelopeIcon />}>
      <div
        data-xray-component="Contact"
        data-xray-file="components/Contact.tsx"
        data-xray-note="2-column layout combining verified direct contact channels with a real mailto draft composer (no fake submission timer)."
        className="max-w-6xl mx-auto grid md:grid-cols-2 gap-10 md:gap-16 items-start"
      >
        <div className="text-base sm:text-lg min-w-0">
          <h3 className="text-2xl font-bold text-stone-800 mb-4">Let's Connect</h3>
          <p className="mb-8">
            I'm open to freelance builds, collaborations, and interesting software or game ideas. Reach out directly by email or through any of my real profiles below.
          </p>
          <div className="space-y-5">
            {directContactInfo.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                className="flex items-center group min-w-0 min-h-[44px]"
              >
                <span className="p-3 bg-cream-100 rounded-full mr-4 shrink-0 transition-colors group-hover:bg-amber-100">
                  {React.cloneElement(item.icon, { className: 'w-6 h-6 text-amber-600' })}
                </span>
                <div className="min-w-0">
                  <h4 className="font-semibold text-stone-700">{item.label}</h4>
                  <p className="text-sm sm:text-base text-stone-500 group-hover:text-amber-600 transition-colors break-all sm:break-words">
                    {item.value}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>

        <div className="bg-cream-100/50 p-5 sm:p-8 rounded-lg border border-cream-200 w-full min-w-0">
          {submitted ? (
            <div className="text-center py-8 space-y-3">
              <CheckCircleIcon className="w-14 h-14 mx-auto text-emerald-600" />
              <h3 className="text-2xl font-bold text-stone-800">Draft Ready in Your Mail App</h3>
              <p className="text-sm text-stone-600">
                Your message was pre-filled for{' '}
                <a href={`mailto:${contact.email}`} className="font-semibold text-amber-600 hover:underline">
                  {contact.email}
                </a>
                .
              </p>
              <button
                type="button"
                data-project-control="true"
                onClick={() => {
                  setSubmitted(false);
                  setFormData({ name: '', email: '', message: '' });
                }}
                className="mt-2 inline-flex items-center justify-center px-4 py-2 text-xs font-semibold rounded-md border border-stone-300 bg-cream-50 text-stone-800 hover:bg-cream-200 whitespace-nowrap"
              >
                Write Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="relative">
                <label htmlFor="name" className="sr-only">Name</label>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                  <UserIcon />
                </div>
                <input
                  type="text"
                  name="name"
                  id="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your Name"
                  className="w-full text-base bg-cream-200 border border-cream-300 rounded-md pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 transition"
                />
              </div>
              <div className="relative">
                <label htmlFor="email" className="sr-only">Email</label>
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                  <MailIcon className="w-5 h-5" />
                </div>
                <input
                  type="email"
                  name="email"
                  id="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Your Email"
                  className="w-full text-base bg-cream-200 border border-cream-300 rounded-md pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 transition"
                />
              </div>
              <div className="relative">
                <label htmlFor="message" className="sr-only">Message</label>
                <div className="absolute top-4 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                  <PencilSquareIcon />
                </div>
                <textarea
                  name="message"
                  id="message"
                  rows={5}
                  required
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Your Message"
                  className="w-full text-base bg-cream-200 border border-cream-300 rounded-md pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500 transition"
                />
              </div>
              <div>
                <button
                  type="submit"
                  className="w-full min-h-[44px] bg-amber-500 text-white font-semibold py-3 px-6 rounded-md hover:bg-amber-600 transition-all duration-300 flex items-center justify-center active:scale-[0.98]"
                >
                  Open in Email Client
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </Section>
  );
};

export default Contact;