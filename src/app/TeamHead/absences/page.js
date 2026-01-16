"use client";
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PlusCircle, X, Loader2, Search, ChevronDown, Calendar, User,
  FileText, UserX, ArrowLeft, Filter, RefreshCw, Clock, AlertTriangle,
  Info, Check, CalendarDays, CheckCircle, BarChart2
} from 'lucide-react';
import { toast, Toaster } from "sonner";

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } }
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.2, ease: "easeOut" } },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.15, ease: "easeIn" } }
};

export default function AbsenceListPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({ currentAbsentees: [], statistics: [], absences: [], permissions: [] });
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newAbsence, setNewAbsence] = useState({ employe: '', date: '', raison: '' });
  const [agents, setAgents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const userIdd = localStorage.getItem('userId');
    if (!userIdd) return;

    try {
      setIsRefreshing(true);

      // 1. Fetch Agents for dropdown (keep existing agent fetch logic if needed for creating new absence)
      const agentsResponse = await fetch('/gesperf/api/headside/agents/' + userIdd);
      if (agentsResponse.ok) {
        setAgents(await agentsResponse.json());
      }

      // 2. Fetch Overview Data
      const overviewResponse = await fetch('/gesperf/api/headside/absences/overview/' + userIdd);
      if (!overviewResponse.ok) throw new Error('Erreur lors de la récupération des données');
      const overviewData = await overviewResponse.json();
      setData(overviewData);

    } catch (error) {
      toast.error("Erreur de chargement", { description: error.message });
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewAbsence({ ...newAbsence, [name]: value });
  };

  const handleAddAbsence = async () => {
    if (!newAbsence.employe || !newAbsence.date || !newAbsence.raison) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/gesperf/api/headside/absences/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAbsence),
      });

      if (!response.ok) throw new Error('Erreur API');

      toast.success('Absence enregistrée');
      setShowModal(false);
      setNewAbsence({ employe: '', date: '', raison: '' });
      fetchData(); // Refresh data
    } catch (error) {
      toast.error('Échec de l\'opération');
    } finally {
      setSubmitting(false);
    }
  };

  // Filter Logic for Statistics Table
  const filteredStats = useMemo(() => {
    if (!data.statistics) return [];
    return data.statistics.filter(stat =>
      stat.user.nom_complet.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [data.statistics, searchTerm]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-10">
      <Toaster richColors position="top-right" />

      {/* Header */}
      <header className="bg-gradient-to-r from-indigo-600 to-blue-500 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold flex items-center">
                <UserX className="w-7 h-7 mr-2" />
                Tableau de Bord des Absences
              </h1>
              <p className="mt-1 text-blue-100">Vue d'ensemble et statistiques</p>
            </div>
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={fetchData}
                className="bg-white/20 text-white px-3 py-2 rounded-lg hover:bg-white/30 transition-colors"
              >
                <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowModal(true)}
                className="bg-white text-indigo-600 px-4 py-2 rounded-lg font-medium shadow-sm flex items-center gap-2"
              >
                <PlusCircle className="w-5 h-5" />
                Déclarer une absence
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Section 1: Absents Aujourd'hui */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <div className="bg-red-100 p-2 rounded-full"><UserX className="w-5 h-5 text-red-600" /></div>
            <h2 className="text-lg font-bold text-gray-800">Absents Aujourd'hui</h2>
            <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-bold">{data.currentAbsentees?.length || 0}</span>
          </div>

          {(!data.currentAbsentees || data.currentAbsentees.length === 0) ? (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center text-gray-500">
              <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
              Tous les employés sont présents aujourd'hui !
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.currentAbsentees.map((absent, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white p-4 rounded-xl shadow-sm border-l-4 border-red-500 flex items-start gap-4"
                >
                  <div className="h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-600 flex-shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{absent.user?.nom_complet || 'Utilisateur'}</h3>
                    <p className="text-sm text-red-600 font-medium">{absent.type}</p>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-1">{absent.motif || 'Aucun motif'}</p>
                    <div className="mt-2 text-xs bg-gray-100 px-2 py-1 rounded inline-block">
                      {absent.date}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: Statistiques */}
        <section className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row justify-between items-center bg-gray-50 gap-4">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-bold text-gray-800">Statistiques des Absences</h2>
            </div>
            <div className="relative w-full md:w-auto">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Filtrer par employé..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none w-full"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-xs uppercase border-b">
                  <th className="px-6 py-3">Employé</th>
                  <th className="px-6 py-3">Poste</th>
                  <th className="px-6 py-3 text-center">Ce Mois (Jours)</th>
                  <th className="px-6 py-3 text-center">Cette Année (Jours)</th>
                  <th className="px-6 py-3 text-center">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredStats.map((stat) => (
                  <tr key={stat.user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{stat.user.nom_complet}</td>
                    <td className="px-6 py-4 text-gray-500 text-sm">{stat.user.poste || '-'}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`px-2 py-1 rounded text-xs font-bold ${stat.monthDays > 2 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {stat.monthDays}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center font-bold text-gray-700">{stat.yearDays}</td>
                    <td className="px-6 py-4 text-center">
                      {stat.monthDays === 0 ? (
                        <span className="text-xs text-green-600 flex items-center justify-center gap-1 font-medium"><CheckCircle className="w-3 h-3" /> Présence réguliére</span>
                      ) : (
                        <span className="text-xs text-orange-600 font-medium">Absences notées</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredStats.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-6 text-gray-500">Aucun enregistrement trouvé</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Modal Logic */}
        <AnimatePresence>
          {showModal && (
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowModal(false)}
            >
              <motion.div
                variants={modalVariants} initial="hidden" animate="visible" exit="exit"
                className="bg-white rounded-xl shadow-xl max-w-md w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-center p-5 border-b">
                  <h3 className="text-lg font-bold">Nouvelle Absence</h3>
                  <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-gray-500" /></button>
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Employé</label>
                    <select name="employe" value={newAbsence.employe} onChange={handleInputChange} className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none">
                      <option value="">Sélectionner un employé</option>
                      {Array.isArray(agents) && agents.map(a => <option key={a.id_user} value={a.id_user}>{a.nom_complet}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input type="date" name="date" value={newAbsence.date} onChange={handleInputChange} className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Motif</label>
                    <input type="text" name="raison" placeholder="Ex: Maladie" value={newAbsence.raison} onChange={handleInputChange} className="w-full border border-gray-300 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
                  </div>

                  <div className="flex gap-3 justify-end mt-4 pt-2">
                    <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">Annuler</button>
                    <button onClick={handleAddAbsence} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2" disabled={submitting}>
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      Enregistrer
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}
