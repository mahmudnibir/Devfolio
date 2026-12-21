import React, { useState } from 'react';

type Status = 'idle' | 'loading' | 'success' | 'error';

const NewsletterSignup: React.FC = () => {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<Status>('idle');
    const [message, setMessage] = useState('');

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setStatus('loading');
        setMessage('');

        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));

        if (email.includes('@') && Math.random() > 0.1) {
            setStatus('success');
            setMessage("Thanks for subscribing! Please check your inbox to confirm.");
            setEmail('');
        } else {
            setStatus('error');
            setMessage("Something went wrong. Please try again.");
        }
    };

    if (status === 'success') {
        return (
            <div className="bg-green-100 border border-green-300 text-green-800 text-center p-4 rounded-lg">
                <h4 className="font-semibold">Success!</h4>
                <p>{message}</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 w-full">
            <label htmlFor="newsletter-email" className="sr-only">Email address</label>
            <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
                className="flex-grow form-input py-3"
            />
            <button
                type="submit"
                disabled={status === 'loading'}
                className="bg-amber-500 text-white font-semibold py-3 px-6 rounded-md hover:bg-amber-600 transition-all duration-300 disabled:bg-stone-400 disabled:cursor-not-allowed flex items-center justify-center shadow-lg shadow-amber-500/30 transform hover:-translate-y-0.5"
            >
                {status === 'loading' ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Subscribing...
                    </>
                ) : 'Subscribe'}
            </button>
            {status === 'error' && <p className="text-red-500 text-sm w-full sm:w-auto sm:col-span-2">{message}</p>}
        </form>
    );
};

export default NewsletterSignup;