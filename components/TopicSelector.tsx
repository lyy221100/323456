import React, { useState } from 'react';
import { TopicCategory, FrenchLevel } from '../types';
import { generateFreshTopics } from '../services/geminiService';

interface TopicSelectorProps {
  onSelectTopic: (topic: string) => void;
  currentLevel: FrenchLevel;
}

const initialCategories: TopicCategory[] = [
  {
    id: 'tech',
    name: 'Tech & Innovation',
    icon: '💻',
    topics: [
      { fr: 'Télétravail', cn: '远程办公' },
      { fr: 'Télémédecine', cn: '远程医疗' },
      { fr: 'Intelligence Artificielle à l\'école', cn: '学校里的人工智能' },
      { fr: 'Réseaux sociaux et jeunes', cn: '社交媒体与年轻人' },
      { fr: 'Surveillance numérique', cn: '数字监控' }
    ]
  },
  {
    id: 'health',
    name: 'Santé & Bien-être',
    icon: '🏥',
    topics: [
      { fr: 'Congé paternité', cn: '陪产假' },
      { fr: 'Droit à la déconnexion', cn: '离线权' },
      { fr: 'Fast-food et santé publique', cn: '快餐与公共健康' },
      { fr: 'Médecine alternative', cn: '替代医学' },
      { fr: 'Vaccination obligatoire', cn: '强制疫苗接种' }
    ]
  },
  {
    id: 'env',
    name: 'Environnement',
    icon: '🌱',
    topics: [
      { fr: 'Nucléaire vs Renouvelable', cn: '核能与可再生能源' },
      { fr: 'Tourisme de masse', cn: '大众旅游' },
      { fr: 'Végétarisme', cn: '素食主义' },
      { fr: 'Mode éthique', cn: '道德时尚' },
      { fr: 'Voitures électriques', cn: '电动汽车' }
    ]
  },
  {
    id: 'soc',
    name: 'Société',
    icon: '👥',
    topics: [
      { fr: 'Inégalités salariales', cn: '工资不平等' },
      { fr: 'Revenu universel', cn: '全民基本收入' },
      { fr: 'Mondialisation', cn: '全球化' },
      { fr: 'Système éducatif', cn: '教育体系' },
      { fr: 'Migration', cn: '移民' }
    ]
  },
];

const TopicSelector: React.FC<TopicSelectorProps> = ({ onSelectTopic, currentLevel }) => {
  const [categories, setCategories] = useState<TopicCategory[]>(initialCategories);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const newTopicsMap = await generateFreshTopics(currentLevel);
      
      setCategories(prev => prev.map(cat => ({
        ...cat,
        topics: newTopicsMap[cat.id] || cat.topics // Fallback to old topics if API misses one
      })));
      
    } catch (e) {
      console.error("Failed to refresh topics", e);
      alert("Impossible de rafraîchir les sujets pour le moment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-4 space-y-2">
      <div className="flex justify-between items-center mb-2 px-1">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Sujets Recommandés ({currentLevel})</h3>
        <button 
          onClick={handleRefresh}
          disabled={loading}
          className="text-primary hover:text-blue-700 text-xs font-bold flex items-center space-x-1 transition-colors bg-blue-50 px-2 py-1 rounded-full border border-blue-100"
        >
          {loading ? (
             <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          ) : (
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
          )}
          <span>Rafraîchir</span>
        </button>
      </div>

      {categories.map((cat) => (
        <div key={cat.id} className="border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
          <button
            onClick={() => toggleExpand(cat.id)}
            className="w-full flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <span className="text-xl">{cat.icon}</span>
              <span className="font-medium text-slate-700">{cat.name}</span>
            </div>
            <span className={`transform transition-transform ${expandedId === cat.id ? 'rotate-180' : ''} text-slate-400`}>
              ▼
            </span>
          </button>
          
          {expandedId === cat.id && (
            <div className="p-2 grid grid-cols-1 gap-2 bg-white animate-fade-in">
              {cat.topics.map((topic, index) => (
                <button
                  key={`${cat.id}-${index}`}
                  onClick={() => onSelectTopic(topic.fr)}
                  className="text-left p-2.5 rounded hover:bg-blue-50 transition-colors group border border-transparent hover:border-blue-100"
                >
                  <div className="text-sm font-semibold text-slate-700 group-hover:text-primary mb-0.5">
                    {topic.fr}
                  </div>
                  <div className="text-xs text-slate-400 group-hover:text-blue-400">
                    {topic.cn}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default TopicSelector;