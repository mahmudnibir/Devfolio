import React, { useContext, useMemo } from 'react';
import { DataContext } from '../contexts/DataContext';
// FIX: Import UseItem type to resolve typing errors.
import { UseItem } from '../types';
import Header from './Header';
import Footer from './Footer';
import { ComputerDesktopIcon } from './IconComponents';

const UsesPage: React.FC = () => {
    // FIX: Destructure usesItems from data, which now exists on the PortfolioData type.
    const { data: { usesItems } } = useContext(DataContext);

    const categorizedItems = useMemo(() => {
        return usesItems.reduce((acc, item) => {
            if (!acc[item.category]) {
                acc[item.category] = [];
            }
            acc[item.category].push(item);
            return acc;
        }, {} as Record<string, UseItem[]>);
    }, [usesItems]);

    // FIX: Strongly type categoryOrder to ensure type safety and resolve mapping errors.
    const categoryOrder: Array<UseItem['category']> = ['Hardware', 'Developer Tools', 'Software', 'Productivity'];

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-grow container mx-auto px-6 md:px-12 py-20">
                <div className="max-w-4xl mx-auto">
                    <header className="text-center mb-16">
                        <div className="inline-flex items-center justify-center bg-amber-100 rounded-full p-4 mb-4">
                            <ComputerDesktopIcon />
                        </div>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-stone-800">My Setup</h1>
                        <p className="mt-4 text-lg text-stone-600">
                            A curated list of the tools, software, and hardware I use to get things done.
                        </p>
                    </header>

                    <div className="space-y-16">
                        {categoryOrder.map(category => (
                            categorizedItems[category] && (
                                <section key={category}>
                                    <h2 className="text-2xl font-bold text-stone-700 border-b-2 border-amber-500 pb-2 mb-8">{category}</h2>
                                    <ul className="space-y-6">
                                        {categorizedItems[category].map(item => (
                                            <li key={item.id} className="p-4 rounded-lg bg-cream-100/50 border border-cream-200">
                                                <h3 className="font-semibold text-lg text-stone-800">{item.name}</h3>
                                                <p className="text-stone-600">{item.description}</p>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )
                        ))}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default UsesPage;
