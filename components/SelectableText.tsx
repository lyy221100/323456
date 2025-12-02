import React, { useState, useRef, useEffect, ReactNode } from 'react';
import { lookupWordOrPhrase } from '../services/geminiService';
import { WordEntry } from '../types';

interface SelectableTextProps {
  children: ReactNode;
  onSaveWord: (word: WordEntry) => void;
}

const SelectableText: React.FC<SelectableTextProps> = ({ children, onSaveWord }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectionRect, setSelectionRect] = useState<DOMRect | null>(null);
  const [selectedText, setSelectedText] = useState<string>('');
  const [showPopup, setShowPopup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState<Omit<WordEntry, 'id' | 'dateAdded'> | null>(null);

  // Handle selection logic
  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      if (!selection || selection.isCollapsed) {
        if (!lookupResult) { 
           // Only hide if we aren't showing a result. 
           // If result is shown, user might click inside the popup (handled by click outside logic)
           setShowPopup(false);
        }
        return;
      }

      const range = selection.getRangeAt(0);
      const text = selection.toString().trim();
      
      // Ensure selection is inside our container
      if (containerRef.current && containerRef.current.contains(range.commonAncestorContainer) && text.length > 0) {
        const rect = range.getBoundingClientRect();
        setSelectionRect(rect);
        setSelectedText(text);
        if (!lookupResult) {
            setShowPopup(true);
        }
      }
    };

    // Use specific event listeners for better mobile/desktop handling
    document.addEventListener('mouseup', handleSelectionChange);
    document.addEventListener('touchend', handleSelectionChange); // Mobile selection end

    return () => {
      document.removeEventListener('mouseup', handleSelectionChange);
      document.removeEventListener('touchend', handleSelectionChange);
    };
  }, [lookupResult]);

  const handleLookup = async () => {
    if (!selectedText) return;
    setLoading(true);
    // Clear selection UI temporarily but keep popup visible
    try {
      // Pass the surrounding text as context if possible (simplified here to just selection)
      const result = await lookupWordOrPhrase(selectedText, containerRef.current?.innerText.substring(0, 200));
      const entry: WordEntry = {
          ...result,
          id: crypto.randomUUID(),
          original: selectedText,
          dateAdded: Date.now()
      };
      setLookupResult(entry);
    } catch (e) {
      console.error(e);
      alert("Erreur de connexion au dictionnaire AI.");
      setShowPopup(false);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setShowPopup(false);
    setLookupResult(null);
    setSelectionRect(null);
    window.getSelection()?.removeAllRanges();
  };

  const handleSave = () => {
    if (lookupResult) {
        // Reconstruct the full entry since lookupResult is missing some fields in state typing
        const entry: WordEntry = {
            id: crypto.randomUUID(),
            dateAdded: Date.now(),
            original: selectedText,
            lemma: lookupResult.lemma,
            pos: lookupResult.pos,
            definitionCN: lookupResult.definitionCN,
            examples: lookupResult.examples,
            synonyms: lookupResult.synonyms,
            antonyms: lookupResult.antonyms,
            note: lookupResult.note,
            category: lookupResult.pos
        }
      onSaveWord(entry);
      handleClose();
    }
  };

  return (
    <div ref={containerRef} className="relative select-text">
      {children}

      {/* Popup Menu */}
      {showPopup && selectionRect && (
        <div
          className="fixed z-50 bg-white shadow-2xl rounded-xl border border-slate-100 overflow-hidden w-72 md:w-80 flex flex-col"
          style={{
            top: `${selectionRect.bottom + window.scrollY + 10}px`,
            left: `${Math.min(window.innerWidth - 300, Math.max(10, selectionRect.left))}px`, // Prevent overflow
          }}
        >
          {loading ? (
             <div className="p-4 flex items-center justify-center text-primary">
                <svg className="animate-spin h-6 w-6 mr-2" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-sm font-medium">Analyse en cours...</span>
             </div>
          ) : !lookupResult ? (
            <button
              onClick={handleLookup}
              className="bg-slate-800 text-white px-4 py-2 text-sm font-medium hover:bg-slate-700 w-full text-left flex items-center justify-between"
            >
              <span>🔍 Chercher: <span className="italic">"{selectedText.length > 15 ? selectedText.substring(0,12) + '...' : selectedText}"</span></span>
            </button>
          ) : (
            <div className="flex flex-col max-h-80 overflow-y-auto no-scrollbar">
              <div className="bg-slate-50 p-3 border-b border-slate-100 flex justify-between items-start">
                 <div>
                    <h4 className="font-bold text-lg text-slate-800">{lookupResult.lemma}</h4>
                    <span className="text-xs text-slate-500 bg-slate-200 px-1.5 py-0.5 rounded">{lookupResult.pos}</span>
                    {lookupResult.lemma !== selectedText && <span className="text-xs text-slate-400 ml-2">(Orig: {selectedText})</span>}
                 </div>
                 <button onClick={handleClose} className="text-slate-400 hover:text-slate-600">✕</button>
              </div>
              
              <div className="p-3 space-y-3">
                  <div>
                      <p className="text-slate-700 font-medium">{lookupResult.definitionCN}</p>
                  </div>
                  
                  {( (lookupResult.synonyms && lookupResult.synonyms.length > 0) || (lookupResult.antonyms && lookupResult.antonyms.length > 0) ) && (
                      <div className="flex flex-wrap gap-2">
                        {lookupResult.synonyms && lookupResult.synonyms.length > 0 && (
                            <div className="text-xs">
                                <span className="text-green-700 font-bold mr-1">Syn:</span>
                                <span className="text-slate-600">{lookupResult.synonyms.join(', ')}</span>
                            </div>
                        )}
                        {lookupResult.antonyms && lookupResult.antonyms.length > 0 && (
                            <div className="text-xs">
                                <span className="text-red-700 font-bold mr-1">Ant:</span>
                                <span className="text-slate-600">{lookupResult.antonyms.join(', ')}</span>
                            </div>
                        )}
                      </div>
                  )}

                  {lookupResult.examples && lookupResult.examples.length > 0 && (
                      <div className="space-y-2">
                          <p className="text-xs font-semibold text-slate-400 uppercase">Exemples</p>
                          {lookupResult.examples.map((ex, i) => (
                              <div key={i} className="text-sm border-l-2 border-primary pl-2">
                                  <p className="text-slate-800">{ex.fr}</p>
                                  <p className="text-slate-500 text-xs">{ex.cn}</p>
                              </div>
                          ))}
                      </div>
                  )}

                  {lookupResult.note && (
                      <div className="bg-yellow-50 p-2 rounded-lg text-sm text-yellow-800 border border-yellow-100">
                          <span className="mr-1">💡</span> {lookupResult.note}
                      </div>
                  )}

                  <button 
                    onClick={handleSave}
                    className="w-full mt-2 bg-primary text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors shadow-sm"
                  >
                    + Ajouter au carnet
                  </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SelectableText;