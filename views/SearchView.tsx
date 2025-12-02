import React, { useState } from 'react';
import { WordEntry } from '../types';
import { lookupWordOrPhrase } from '../services/geminiService';

interface SearchViewProps {
  onSaveWord: (word: WordEntry) => void;
}

const SearchView: React.FC<SearchViewProps> = ({ onSaveWord }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<WordEntry | null>(null);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    setResult(null);
    try {
      const data = await lookupWordOrPhrase(query);
      const entry: WordEntry = {
        ...data,
        id: crypto.randomUUID(),
        original: query,
        dateAdded: Date.now(),
        category: data.pos
      };
      setResult(entry);
    } catch (err) {
      alert("Désolé, je n'ai pas pu trouver ce mot.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (result) {
      onSaveWord(result);
      alert("Mot ajouté au carnet !");
    }
  };

  return (
    <div className="p-4 pb-24 max-w-3xl mx-auto min-h-screen flex flex-col">
      <header className="mb-8 mt-4 text-center">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Dictionnaire AI</h1>
        <p className="text-slate-500">Posez n'importe quelle question linguistique.</p>
      </header>

      <form onSubmit={handleSearch} className="relative mb-8">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Entrez un mot, une phrase..."
          className="w-full p-4 pl-5 pr-12 rounded-full border border-slate-200 shadow-sm focus:shadow-md focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all text-lg"
        />
        <button
          type="submit"
          disabled={loading || !query}
          className="absolute right-2 top-2 bottom-2 bg-primary text-white rounded-full w-12 h-12 flex items-center justify-center hover:bg-blue-600 disabled:bg-slate-300 transition-colors"
        >
          {loading ? (
             <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          ) : (
            <span>➜</span>
          )}
        </button>
      </form>

      {result && (
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden animate-fade-in flex-grow max-h-min mb-4">
          <div className="bg-slate-800 p-6 text-white flex justify-between items-start">
            <div>
              <h2 className="text-3xl font-bold mb-1">{result.lemma}</h2>
              <div className="flex items-center space-x-3">
                  <span className="bg-slate-700 px-2 py-0.5 rounded text-sm font-mono text-blue-200">{result.pos}</span>
                  {result.original.toLowerCase() !== result.lemma.toLowerCase() && (
                      <span className="text-slate-400 text-sm italic">Recherche: {result.original}</span>
                  )}
              </div>
            </div>
            <button 
                onClick={handleSave}
                className="bg-white/10 hover:bg-white/20 p-2 rounded-lg text-white transition-colors"
                title="Ajouter au carnet"
            >
                <span className="text-xl">⭐</span>
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Definition */}
            <div>
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Définition</h3>
              <p className="text-lg text-slate-800 font-medium">{result.definitionCN}</p>
            </div>

             {/* Synonyms & Antonyms */}
             {( (result.synonyms && result.synonyms.length > 0) || (result.antonyms && result.antonyms.length > 0) ) && (
                <div className="grid grid-cols-2 gap-4">
                    {result.synonyms && result.synonyms.length > 0 && (
                        <div className="bg-green-50 p-3 rounded-lg border border-green-100">
                             <h4 className="text-xs font-bold text-green-700 uppercase mb-1">Synonymes</h4>
                             <div className="flex flex-wrap gap-1">
                                {result.synonyms.map((s, i) => (
                                    <span key={i} className="text-sm text-green-800 bg-white px-2 py-0.5 rounded border border-green-200">{s}</span>
                                ))}
                             </div>
                        </div>
                    )}
                    {result.antonyms && result.antonyms.length > 0 && (
                        <div className="bg-red-50 p-3 rounded-lg border border-red-100">
                             <h4 className="text-xs font-bold text-red-700 uppercase mb-1">Antonymes</h4>
                             <div className="flex flex-wrap gap-1">
                                {result.antonyms.map((s, i) => (
                                    <span key={i} className="text-sm text-red-800 bg-white px-2 py-0.5 rounded border border-red-200">{s}</span>
                                ))}
                             </div>
                        </div>
                    )}
                </div>
            )}

            {/* Examples */}
            <div>
               <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Exemples</h3>
               <div className="space-y-4">
                   {result.examples.map((ex, i) => (
                       <div key={i} className="pl-4 border-l-4 border-blue-100">
                           <p className="text-slate-800 text-lg mb-1 font-serif">"{ex.fr}"</p>
                           <p className="text-slate-500 text-sm">{ex.cn}</p>
                       </div>
                   ))}
               </div>
            </div>

            {/* Chatty Note */}
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-xl border border-yellow-100">
                <div className="flex items-center mb-2">
                    <span className="text-xl mr-2">💬</span>
                    <h3 className="text-sm font-bold text-yellow-800 uppercase">Le saviez-vous ?</h3>
                </div>
                <p className="text-slate-700 text-sm leading-relaxed">
                    {result.note}
                </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchView;