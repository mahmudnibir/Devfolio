
import React, { createContext, useState, useEffect } from 'react';
import { PortfolioData, VisitorData } from '../types';
import { seedData } from '../data/initialData';
import { getPortfolioData, savePortfolioData, seedInitialData } from '../services/firebase';

interface DataContextType {
  data: PortfolioData;
  loading: boolean;
  saving: boolean;
  error: string | null;
  updateData: (newData: PortfolioData) => Promise<void>;
  updateVisitorData: (newVisitorData: VisitorData) => void;
}

export const DataContext = createContext<DataContextType>({
  data: seedData,
  loading: true,
  saving: false,
  error: null,
  updateData: async () => {},
  updateVisitorData: () => {},
});


export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PortfolioData>(seedData);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        let fetchedData = await getPortfolioData();
        if (!fetchedData) {
          await seedInitialData(seedData);
          fetchedData = seedData;
        }
        setData(fetchedData);
      } catch (error) {
        console.error("Failed to fetch or seed portfolio data:", error);
        setData(seedData);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const updateData = async (newData: PortfolioData) => {
    setSaving(true);
    setError(null);
    try {
        await savePortfolioData(newData);
        setData(newData); // Update state only on successful save
    } catch (err) {
        console.error("Failed to save data:", err);
        setError("Failed to save changes. Your security rules might be blocking writes. Please check and try again.");
    } finally {
        setSaving(false);
    }
  };
  
  const updateVisitorData = (newVisitorData: VisitorData) => {
    const newData = { ...data, visitorData: newVisitorData };
    updateData(newData);
  };

  return (
    <DataContext.Provider value={{ data, loading, saving, error, updateData, updateVisitorData }}>
      {children}
    </DataContext.Provider>
  );
};
