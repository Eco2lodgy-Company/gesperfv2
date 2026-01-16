"use client";
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  PlusCircle, X, Loader2, Search, Confirm,
  UserX, RefreshCw, CheckCircle, BarChart2, User,
  CalendarDays, Download
} from 'lucide-react';
import { toast, Toaster } from "sonner";
import { useRouter } from 'next/navigation';

// Animation variants (reused)
const modalVariants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.2, ease: "easeOut" } },
  exit: { opacity: 0, scale: 0.96, transition: { duration: 0.15, ease: "easeIn" } }
};

export default function AdminAbsencePage() {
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
    try {
      setIsRefreshing(true);

      // 1. Fetch All Employees
      const agentsResponse = await fetch('/gesperf/api/users/list?role=employe');
      if (agentsResponse.ok) {
        setAgents(await agentsResponse.json());
      }

      // 2. Fetch Admin Overview Data
      const overviewResponse = await fetch('/gesperf/api/absences/overview');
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
      // Reusing the generic POST endpoint
      const response = await fetch('/gesperf/api/headside/absences/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newAbsence),
      });

      if (!response.ok) throw new Error('Erreur API');

      toast.success('Absence enregistrée');
      setShowModal(false);
      setNewAbsence({ employe: '', date: '', raison: '' });
      fetchData();
    } catch (error) {
      toast.error('Échec de l\'opération');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredStats = useMemo(() => {
    if (!data.statistics) return [];
    return data.statistics.filter(stat =>
      stat.user.nom_complet.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [data.statistics, searchTerm]);

  const exportToPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Rapport Global des Absences", 14, 22);
    doc.setFontSize(11);
    doc.text(`Date du rapport: ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);

    const tableColumn = ["Employé", "Département", "Ce Mois (J)", "Cette Année (J)"];
    const tableRows = [];

    filteredStats.forEach(stat => {
      const row = [
        stat.user.nom_complet,
        stat.user.departement?.titre || 'N/A',
        stat.monthDays,
        stat.yearDays
      ];
      tableRows.push(row);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] }
    });

    doc.save(`absences_global_${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success("PDF téléchargé");
  };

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
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold flex items-center text-gray-900">
                <UserX className="w-7 h-7 mr-2 text-indigo-600" />
                Gestion Globale des Absences
              </h1>
              <p className="mt-1 text-gray-500">Administration et statistiques</p>
            </div>
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={exportToPDF}
                className="bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                <Download className="w-5 h-5" />
                <span className="hidden md:inline">PDF</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={fetchData}
                className="bg-gray-100 text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                title="Actualiser"
              >
                <RefreshCw className={`w-5 h-5 ${isRefreshing ? 'animate-spin' : ''}`} />
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowModal(true)}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium shadow-sm flex items-center gap-2 hover:bg-indigo-700"
              >
                <PlusCircle className="w-5 h-5" />
                <span className="hidden md:inline">Déclarer</span>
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
            <h2 className="text-lg font-bold text-gray-800">Absents Aujourd'hui (Tout l'entreprise)</h2>
            <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-bold">{data.currentAbsentees?.length || 0}</span>
          </div>

          {(!data.currentAbsentees || data.currentAbsentees.length === 0) ? (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 text-center text-gray-500">
              <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
              Aucun employé absent aujourd'hui.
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
              <h2 className="text-lg font-bold text-gray-800">Statistiques Globales</h2>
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
                  <th className="px-6 py-3">Département</th>
                  <th className="px-6 py-3 text-center">Ce Mois (Jours)</th>
                  <th className="px-6 py-3 text-center">Cette Année (Jours)</th>
                  <th className="px-6 py-3 text-center">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredStats.map((stat) => (
                  <tr key={stat.user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900">{stat.user.nom_complet}</td>
                    <td className="px-6 py-4 text-gray-500 text-sm">{stat.user.departement?.titre || 'Non spécifié'}</td>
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
