import React, { useState, useMemo } from 'react';
import { WordEntry } from '../types';
import { generateStoryFromWords } from '../services/geminiService';

interface NotebookViewProps {
  words: WordEntry[];
}

type SortMethod = 'date' | 'alpha' | 'pos';

const NotebookView: React.FC<NotebookViewProps> = ({ words }) => {
  const [sortMethod, setSortMethod] = useState<SortMethod>('date');
  const [selectedWordIds, setSelectedWordIds] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [story, setStory] = useState<string | null>(null);
  const [loadingStory, setLoadingStory] = useState(false);

  // Sorting Logic
  const sortedWords = useMemo(() => {
    const sorted = [...words];
    if (sortMethod === 'date') return sorted.sort((a, b) => b.dateAdded - a.dateAdded);
    if (sortMethod === 'alpha') return sorted.sort((a, b) => a.lemma.localeCompare(b.lemma));
    if (sortMethod === 'pos') return sorted.sort((a, b) => a.pos.localeCompare(b.pos));
    return sorted;
  }, [words, sortMethod]);

  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedWordIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedWordIds(newSet);
  };

  const selectAll = () => {
    if (selectedWordIds.size === words.length) {
      setSelectedWordIds(new Set());
    } else {
      setSelectedWordIds(new Set(words.map(w => w.id)));
    }
  };

  const handleGenerateStory = async () => {
    if (selectedWordIds.size === 0) return;
    setLoadingStory(true);
    setStory(null);
    try {
      const selectedWords = words.filter(w => selectedWordIds.has(w.id)).map(w => w.lemma);
      const result = await generateStoryFromWords(selectedWords);
      setStory(result);
    } catch (e) {
      alert("Erreur lors de la génération de l'histoire.");
    } finally {
      setLoadingStory(false);
    }
  };

  // Helper to highlight words in the story
  const renderStory = () => {
    if (!story) return null;
    
    // Naive highlighting: split by space and check includes. 
    // Ideally requires regex for exact matching but lemmas differ from text.
    // We will just display the text for now, but style the container nicely.
    
    const selectedLemmas = words.filter(w => selectedWordIds.has(w.id)).map(w => w.lemma.toLowerCase());

    // Simple highlighting logic
    const parts = story.split(/(\s+)/);
    
    return (
      <div className="bg-amber-50 p-6 rounded-xl border border-amber-100 shadow-inner text-amber-900 leading-loose">
        {parts.map((part, i) => {
            const cleanPart = part.toLowerCase().replace(/[.,!?;:]/g, '');
            const isTarget = selectedLemmas.some(lemma => cleanPart.includes(lemma));
            return (
                <span key={i} className={isTarget ? "bg-amber-200 font-bold px-1 rounded text-amber-800" : ""}>
                    {part}
                </span>
            )
        })}
      </div>
    );
  };

  return (
    <div className="p-4 pb-24 max-w-3xl mx-auto h-full min-h-screen flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <div>
            <h1 className="text-3xl font-bold text-slate-800">Mon Carnet</h1>
            <p className="text-slate-500 text-sm">{words.length} mots enregistrés</p>
        </div>
        <button 
            onClick={() => { setIsSelectionMode(!isSelectionMode); setSelectedWordIds(new Set()); setStory(null); }}
            className={`text-sm font-medium px-3 py-1.5 rounded-full transition-colors ${isSelectionMode ? 'bg-primary text-white' : 'bg-slate-100 text-slate-600'}`}
        >
            {isSelectionMode ? 'Terminer' : 'Sélectionner'}
        </button>
      </header>

      {/* Controls */}
      <div className="flex flex-wrap gap-2 mb-4">
        <button onClick={() => setSortMethod('date')} className={`px-3 py-1 rounded-full text-xs font-semibold ${sortMethod === 'date' ? 'bg-slate-800 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>📅 Date</button>
        <button onClick={() => setSortMethod('alpha')} className={`px-3 py-1 rounded-full text-xs font-semibold ${sortMethod === 'alpha' ? 'bg-slate-800 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>Aa Zz</button>
        <button onClick={() => setSortMethod('pos')} className={`px-3 py-1 rounded-full text-xs font-semibold ${sortMethod === 'pos' ? 'bg-slate-800 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>🏷 Type</button>
      </div>

      {isSelectionMode && (
         <div className="bg-blue-50 p-3 rounded-lg mb-4 flex items-center justify-between sticky top-0 z-10 shadow-sm border border-blue-100">
             <div className="flex items-center space-x-3">
                 <button onClick={selectAll} className="text-xs font-bold text-blue-600 hover:underline">Tout sélectionner</button>
                 <span className="text-xs text-blue-800">{selectedWordIds.size} mots sélectionnés</span>
             </div>
             <button 
                onClick={handleGenerateStory} 
                disabled={loadingStory || selectedWordIds.size < 2}
                className="bg-blue-600 text-white px-3 py-1.5 rounded-md text-xs font-bold shadow hover:bg-blue-700 disabled:opacity-50"
            >
                {loadingStory ? '...' : '✨ Générer une histoire'}
             </button>
         </div>
      )}

      {/* Story Result */}
      {story && (
          <div className="mb-8 animate-fade-in">
              <div className="flex justify-between items-center mb-2">
                  <h3 className="font-bold text-amber-800">Histoire Mnémonique</h3>
                  <button onClick={() => setStory(null)} className="text-xs text-amber-600">Fermer</button>
              </div>
              {renderStory()}
          </div>
      )}

      {/* Word List */}
      <div className="space-y-3 flex-grow">
        {words.length === 0 ? (
            <div className="text-center py-20 text-slate-400">
                <p className="text-4xl mb-2">📒</p>
                <p>Aucun mot enregistré.</p>
                <p className="text-sm">Utilisez le mode Étude ou Recherche pour ajouter des mots.</p>
            </div>
        ) : (
            sortedWords.map((word) => (
            <div 
                key={word.id} 
                className={`bg-white rounded-xl p-4 shadow-sm border transition-all cursor-pointer ${
                    selectedWordIds.has(word.id) ? 'border-primary ring-1 ring-primary bg-blue-50/30' : 'border-slate-100 hover:border-slate-300'
                }`}
                onClick={() => isSelectionMode && toggleSelection(word.id)}
            >
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <div className="flex items-baseline space-x-2">
                            <h3 className="font-bold text-lg text-slate-800">{word.lemma}</h3>
                            <span className="text-xs text-slate-500 bg-slate-100 px-1.5 rounded">{word.pos}</span>
                        </div>
                        {word.original !== word.lemma && <p className="text-xs text-slate-400">vu comme: {word.original}</p>}
                    </div>
                    {isSelectionMode && (
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${selectedWordIds.has(word.id) ? 'bg-primary border-primary' : 'border-slate-300'}`}>
                            {selectedWordIds.has(word.id) && <span className="text-white text-xs">✓</span>}
                        </div>
                    )}
                </div>
                
                <p className="text-slate-700 text-sm mb-3">{word.definitionCN}</p>
                
                {word.examples && word.examples[0] && (
                    <div className="text-xs border-l-2 border-slate-200 pl-2 text-slate-500 italic">
                        "{word.examples[0].fr}"
                    </div>
                )}
            </div>
            ))
        )}
      </div>
    </div>
  );
};

export default NotebookView;
