import React, { useState, useEffect } from 'react';
import { AppTab, WordEntry } from './types';
import BottomNav from './components/BottomNav';
import StudyView from './views/StudyView';
import NotebookView from './views/NotebookView';
import SearchView from './views/SearchView';

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<AppTab>(AppTab.STUDY);
  const [savedWords, setSavedWords] = useState<WordEntry[]>([]);

  // Load from local storage on mount
  useEffect(() => {
    const stored = localStorage.getItem('arguefrench_notebook');
    if (stored) {
      try {
        setSavedWords(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse notebook storage");
      }
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    localStorage.setItem('arguefrench_notebook', JSON.stringify(savedWords));
  }, [savedWords]);

  const handleSaveWord = (word: WordEntry) => {
    // Prevent duplicates based on ID or Lemma
    setSavedWords((prev) => {
      if (prev.some(w => w.lemma === word.lemma)) return prev;
      return [word, ...prev];
    });
  };

  const renderView = () => {
    switch (currentTab) {
      case AppTab.STUDY:
        return <StudyView onSaveWord={handleSaveWord} />;
      case AppTab.NOTEBOOK:
        return <NotebookView words={savedWords} />;
      case AppTab.SEARCH:
        return <SearchView onSaveWord={handleSaveWord} />;
      default:
        return <StudyView onSaveWord={handleSaveWord} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <main className="w-full">
        {renderView()}
      </main>
      <BottomNav currentTab={currentTab} onTabChange={setCurrentTab} />
    </div>
  );
};

export default App;
