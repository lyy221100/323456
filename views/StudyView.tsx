import React, { useState } from 'react';
import { FrenchLevel, ArgumentStance, ArgumentResponse, WordEntry } from '../types';
import TopicSelector from '../components/TopicSelector';
import { generateArguments } from '../services/geminiService';
import SelectableText from '../components/SelectableText';

interface StudyViewProps {
  onSaveWord: (word: WordEntry) => void;
}

const StudyView: React.FC<StudyViewProps> = ({ onSaveWord }) => {
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState<FrenchLevel>(FrenchLevel.B2);
  const [stance, setStance] = useState<ArgumentStance>(ArgumentStance.POUR);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ArgumentResponse | null>(null);
  const [expanded, setExpanded] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setResult(null);
    setExpanded(false);
    try {
      const data = await generateArguments(topic, level, stance);
      setResult(data);
    } catch (e) {
      console.error(e);
      alert("Une erreur est survenue lors de la génération. Veuillez réessayer.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 pb-24 max-w-3xl mx-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-slate-800 mb-1">Argumentation</h1>
        <p className="text-slate-500 text-sm">Préparez vos arguments pour le DELF/DALF</p>
      </header>

      {/* Input Section */}
      <div className="bg-white rounded-2xl shadow-sm p-4 border border-slate-100 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Sujet / Topic</label>
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Ex: Le télétravail..."
            className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Niveau</label>
                <div className="flex bg-slate-100 rounded-lg p-1">
                    {Object.values(FrenchLevel).map((l) => (
                        <button
                            key={l}
                            onClick={() => setLevel(l)}
                            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${level === l ? 'bg-white text-primary shadow-sm' : 'text-slate-500'}`}
                        >
                            {l}
                        </button>
                    ))}
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Position</label>
                <div className="flex bg-slate-100 rounded-lg p-1">
                    <button
                        onClick={() => setStance(ArgumentStance.POUR)}
                        className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center justify-center space-x-1 ${stance === ArgumentStance.POUR ? 'bg-white text-green-600 shadow-sm' : 'text-slate-500'}`}
                    >
                        <span>👍</span>
                        <span>Pour</span>
                    </button>
                    <button
                        onClick={() => setStance(ArgumentStance.CONTRE)}
                        className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center justify-center space-x-1 ${stance === ArgumentStance.CONTRE ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500'}`}
                    >
                        <span>👎</span>
                        <span>Contre</span>
                    </button>
                </div>
            </div>
        </div>

        <TopicSelector onSelectTopic={setTopic} currentLevel={level} />

        <button
          onClick={handleGenerate}
          disabled={loading || !topic}
          className={`w-full py-3 rounded-xl font-bold text-white shadow-md transition-transform active:scale-[0.98] ${
            loading || !topic ? 'bg-slate-300 cursor-not-allowed' : 'bg-primary hover:bg-blue-600'
          }`}
        >
          {loading ? 'Génération en cours...' : 'Générer les Arguments'}
        </button>
      </div>

      {/* Result Section */}
      {result && (
        <div className="mt-8 animate-fade-in">
          <div className="flex justify-between items-center mb-4">
             <h2 className="text-xl font-bold text-slate-800">Plan Détaillé</h2>
             <span className="text-xs font-medium px-2 py-1 bg-blue-100 text-blue-700 rounded-full">{level}</span>
          </div>
          
          <SelectableText onSaveWord={onSaveWord}>
            {/* Thesis Card */}
            <div className="bg-gradient-to-br from-white to-blue-50 border border-blue-100 p-5 rounded-2xl shadow-sm mb-6">
                <h3 className="text-xs font-bold text-blue-500 uppercase tracking-wider mb-2">Thèse Générale ({stance === ArgumentStance.POUR ? 'Pour' : 'Contre'})</h3>
                <p className="text-lg text-slate-800 font-medium leading-relaxed mb-2">{result.thesisFR}</p>
                <p className="text-sm text-slate-500 border-t border-blue-100 pt-2">{result.thesisCN}</p>
            </div>

            {/* Reveal Button */}
            {!expanded ? (
                <div className="text-center my-8">
                    <button 
                        onClick={() => setExpanded(true)}
                        className="bg-white border border-slate-200 text-slate-600 px-6 py-2 rounded-full shadow-sm hover:shadow-md transition-all flex items-center justify-center mx-auto space-x-2"
                    >
                        <span>💡 Voir les arguments détaillés</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                </div>
            ) : (
                <div className="space-y-4">
                    {result.arguments.map((arg, idx) => (
                        <div key={idx} className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center space-x-3 mb-3">
                                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-sm">
                                    {idx + 1}
                                </div>
                                <h4 className="font-semibold text-slate-800">{arg.pointFR}</h4>
                            </div>
                            <div className="pl-11">
                                <p className="text-slate-600 mb-2 leading-relaxed">{arg.elaborationFR}</p>
                                <div className="bg-slate-50 p-3 rounded-lg">
                                    <p className="text-xs text-slate-500 font-medium mb-1">{arg.pointCN}</p>
                                    <p className="text-xs text-slate-400">{arg.elaborationCN}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
          </SelectableText>
        </div>
      )}
    </div>
  );
};

export default StudyView;