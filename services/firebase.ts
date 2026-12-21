// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";
import { PortfolioData } from "../types";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCBOBmmdMPWAjLsE26gMP3YG7FdCDJOzN8",
  authDomain: "anonym-chat-31850.firebaseapp.com",
  projectId: "anonym-chat-31850",
  storageBucket: "anonym-chat-31850.firebasestorage.app",
  messagingSenderId: "860978129250",
  appId: "1:860978129250:web:21478371be60b23a55243b",
  measurementId: "G-N3LY8DNZ23"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const analytics = getAnalytics(app);
const db = getFirestore(app);

const portfolioDocRef = doc(db, 'portfolio', 'main');

export const getPortfolioData = async (): Promise<PortfolioData | null> => {
    try {
        const docSnap = await getDoc(portfolioDocRef);
        if (docSnap.exists()) {
            return docSnap.data() as PortfolioData;
        } else {
            console.log("No such document! Seeding initial data.");
            return null;
        }
    } catch (error) {
        console.error("Error getting document:", error);
        throw error;
    }
};

export const savePortfolioData = async (data: PortfolioData): Promise<void> => {
    try {
        await setDoc(portfolioDocRef, data, { merge: true });
        console.log("Document successfully written!");
    } catch (error) {
        console.error("Error writing document: ", error);
        throw error;
    }
};

export const seedInitialData = async (seedData: PortfolioData): Promise<void> => {
    try {
        await setDoc(portfolioDocRef, seedData);
        console.log("Initial data seeded successfully!");
    } catch (error) {
        console.error("Error seeding data: ", error);
        throw error;
    }
};
