'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusCircle, X, Loader2, Clock, User, Calendar, FileText, AlarmClock, ChevronDown, Search, TimerOff, RefreshCw } from 'lucide-react';
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Variants d'animation
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 }
};

export default function RetardListPage() {
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [usersList, setUserList] = useState([]);
  const [lateList, setLateList] = useState([]);
  const [newDelay, setNewDelay] = useState({ employe: '', date: '', minutes: '', motif: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsRefreshing(true);
    const userIdd = localStorage.getItem('userId');

    try {
      // Récupérer les agents
      const agentsResponse = await fetch('/gesperf/api/headside/agents/' + userIdd);
      if (!agentsResponse.ok) throw new Error('Erreur lors de la récupération des agents');
      const agentsData = await agentsResponse.json();
      setUserList(agentsData);

      // Récupérer les retards
      const retardsResponse = await fetch('/gesperf/api/headside/retards/' + userIdd);
      if (!retardsResponse.ok) throw new Error('Erreur lors de la récupération des retards');
      const retardsData = await retardsResponse.json();
      setLateList(retardsData);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleAddDelay = async () => {
    if (!newDelay.employe || !newDelay.date || !newDelay.minutes || !newDelay.motif) {
      toast.error('Veuillez remplir tous les champs.');
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/gesperf/api/headside/retards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newDelay),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de l\'ajout du retard');
      }

      await response.json();

      // Rafraîchir les données après l'ajout
      fetchData();

      toast.success('Retard ajouté avec succès');
      setShowModal(false);
      setNewDelay({ employe: '', date: '', minutes: '', motif: '' });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Formatage de la date pour affichage
  const formatDate = (dateString) => {
    if (!dateString) return '—';

    try {
      const options = { day: 'numeric', month: 'short', year: 'numeric' };
      return new Date(dateString).toLocaleDateString('fr-FR', options);
    } catch (error) {
      return dateString;
    }
  };

  const filteredLateList = lateList.filter(delay => {
    return delay.user?.nom_complet?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      delay.motif?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Total des minutes de retard
  const totalMinutes = lateList.reduce((total, delay) => {
    return total + (parseInt(delay.temps) || 0);
  }, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-6 p-8 bg-white rounded-2xl shadow-xl"
        >
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin"></div>
            <div className="absolute inset-0 bg-indigo-100/30 rounded-full blur-md -z-10"></div>
          </div>
          <h3 className="text-lg font-semibold text-gray-800">Chargement des données</h3>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <ToastContainer position="top-right" />

      {/* En-tête avec dégradé */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-md">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold flex items-center">
                <Clock className="w-6 h-6 mr-2" />
                Gestion des Retards
              </h1>
              <p className="mt-1 text-blue-100">Suivez et gérez les retards de vos employés</p>
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 bg-white text-blue-700 px-4 py-2 rounded-lg shadow-sm hover:bg-blue-50 transition-colors font-medium"
            >
              <PlusCircle className="w-5 h-5" />
              Déclarer un retard
            </motion.button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Cartes statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white p-5 rounded-xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-50 rounded-lg">
                <TimerOff className="h-6 w-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Total des retards</p>
                <h3 className="text-2xl font-bold text-gray-900">{lateList.length}</h3>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-5 rounded-xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-50 rounded-lg">
                <AlarmClock className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Minutes perdues</p>
                <h3 className="text-2xl font-bold text-gray-900">{totalMinutes} min</h3>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white p-5 rounded-xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-50 rounded-lg">
                <User className="h-6 w-6 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Employés concernés</p>
                <h3 className="text-2xl font-bold text-gray-900">
                  {[...new Set(lateList.map(delay => delay.user?.nom_complet))].length}
                </h3>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Barre de recherche */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-4 rounded-xl shadow-sm mb-6 flex flex-col sm:flex-row gap-4 border border-gray-100"
        >
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Rechercher un employé ou un motif..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>
          <motion.button
            whileHover={{ rotate: 180 }}
            transition={{ duration: 0.3 }}
            onClick={fetchData}
            disabled={isRefreshing}
            className="p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50 transition-all disabled:opacity-50 md:self-stretch md:flex md:items-center"
            aria-label="Rafraîchir"
          >
            {isRefreshing ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <RefreshCw className="h-5 w-5" />
            )}
          </motion.button>
        </motion.div>

        {/* Tableau des retards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
        >
          <div className="p-5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Liste des retards déclarés</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  <th scope="col" className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Employé
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Date
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Durée
                  </th>
                  <th scope="col" className="px-6 py-3.5 text-left text-xs font-medium text-gray-600 uppercase tracking-wider">
                    Motif
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredLateList.length > 0 ? (
                  filteredLateList.map((delay, index) => (
                    <motion.tr
                      key={delay.id || index}
                      variants={itemVariants}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-9 w-9 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center">
                            <User className="h-5 w-5" />
                          </div>
                          <div className="ml-3 text-sm font-medium text-gray-900">
                            {delay.user?.nom_complet || '—'}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="h-4 w-4 mr-1.5 text-gray-400" />
                          {formatDate(delay.date_retard)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <span className="px-2.5 py-1 text-xs font-medium rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                            {delay.temps} minutes
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600 max-w-xs">
                          {delay.motif || '—'}
                        </div>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="px-6 py-12">
                      <div className="text-center">
                        <div className="mx-auto h-16 w-16 bg-gray-100 flex items-center justify-center rounded-full mb-4">
                          <TimerOff className="h-8 w-8 text-gray-400" />
                        </div>
                        <h3 className="mt-2 text-base font-medium text-gray-900">Aucun retard trouvé</h3>
                        <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
                          {searchTerm ?
                            "Aucun résultat ne correspond à votre recherche." :
                            "Aucun retard n'a été déclaré pour le moment."}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>

      {/* Modal d'ajout de retard */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", damping: 25 }}
              className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center p-5 border-b border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 flex items-center">
                  <AlarmClock className="h-5 w-5 text-indigo-600 mr-2" />
                  Déclarer un retard
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Employé</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-gray-400" />
                    </div>
                    <select
                      value={newDelay.employe}
                      onChange={(e) => setNewDelay({ ...newDelay, employe: e.target.value })}
                      className="block w-full pl-10 pr-10 py-2.5 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                    >
                      <option value="">Sélectionner un employé</option>
                      {usersList.map(emp => (
                        <option key={emp.id_user} value={emp.id_user}>
                          {emp.nom_complet}
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                      <ChevronDown className="h-5 w-5 text-gray-400" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date du retard</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="date"
                      value={newDelay.date}
                      onChange={(e) => setNewDelay({ ...newDelay, date: e.target.value })}
                      className="block w-full pl-10 pr-3 py-2.5 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Durée (minutes)</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Clock className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="number"
                      placeholder="Ex: 15"
                      value={newDelay.minutes}
                      onChange={(e) => setNewDelay({ ...newDelay, minutes: e.target.value })}
                      className="block w-full pl-10 pr-3 py-2.5 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Motif du retard</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FileText className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      type="text"
                      placeholder="Raison du retard"
                      value={newDelay.motif}
                      onChange={(e) => setNewDelay({ ...newDelay, motif: e.target.value })}
                      className="block w-full pl-10 pr-3 py-2.5 bg-white border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-gray-50 px-5 py-4 border-t flex flex-col sm:flex-row-reverse gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddDelay}
                  disabled={isSubmitting}
                  className={`flex-1 px-4 py-2.5 rounded-lg flex items-center justify-center text-white text-sm font-medium ${isSubmitting ? 'bg-blue-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-sm'
                    } transition-colors`}
                >
                  {isSubmitting ? (
                    <Loader2 className="animate-spin h-5 w-5" />
                  ) : (
                    <>
                      <PlusCircle className="h-4 w-4 mr-2" />
                      Enregistrer le retard
                    </>
                  )}
                </motion.button>

                <button
                  onClick={() => setShowModal(false)}
                  disabled={isSubmitting}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors flex items-center justify-center"
                >
                  <X className="h-4 w-4 mr-2" />
                  Annuler
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
