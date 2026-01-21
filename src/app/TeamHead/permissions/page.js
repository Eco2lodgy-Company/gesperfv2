"use client";
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, Toaster } from 'sonner';
import { useRouter } from 'next/navigation';

import {
  Plus, Calendar, Clock, FileText, X, Check, XCircle, Loader2,
  Filter, Search, ChevronDown, RefreshCw, CalendarDays,
  ThumbsUp, ThumbsDown, AlertCircle, Info, CheckCircle, Trophy
} from 'lucide-react';
import { format, differenceInDays, isAfter, isBefore, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

// Composant bouton d'action pour une apparence cohérente
const ActionButton = ({ onClick, icon, label, variant = "primary", disabled = false }) => {
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white",
    success: "bg-emerald-600 hover:bg-emerald-700 text-white",
    danger: "bg-rose-600 hover:bg-rose-700 text-white",
    neutral: "bg-gray-100 hover:bg-gray-200 text-gray-700"
  };

  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all shadow-sm
        ${variants[variant]} ${disabled ? "opacity-60 cursor-not-allowed" : ""}
      `}
    >
      {icon}
      <span>{label}</span>
    </motion.button>
  );
};

// Composants pour les boutons d'actions dans le tableau
const ActionIconButton = ({ onClick, icon, color, tooltip }) => {
  return (
    <motion.button
      whileHover={{ scale: 1.15 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`p-2 rounded-full bg-${color}-50 text-${color}-600 hover:bg-${color}-100 hover:text-${color}-700 transition-all relative group`}
      aria-label={tooltip}
    >
      {icon}
      <span className="hidden group-hover:block absolute -top-10 left-1/2 transform -translate-x-1/2 px-2 py-1 bg-gray-800 text-white text-xs rounded pointer-events-none whitespace-nowrap">
        {tooltip}
      </span>
    </motion.button>
  );
};

export default function PermissionPage() {
  const [loading, setLoading] = useState(true);
  const [permissions, setPermissions] = useState([]);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isRejectFormOpen, setIsRejectFormOpen] = useState(false);
  const [rejectPermissionId, setRejectPermissionId] = useState(null);
  const [rejectMotif, setRejectMotif] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const [newPermission, setNewPermission] = useState({
    motif: '',
    datedebut: '',
    datefin: '',
    type: 'Congé annuel',
    id_user: ''
  });

  // Styles d'animation communs
  const fadeIn = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const userId = localStorage.getItem("userId");

      if (!userId) {
        router.push('/gesperf/login');
      }
    }
  }, [router]);

  const permissionTypes = [
    'Congé annuel',
    'Congé maladie',
    'Congé sans solde',
    'Permission exceptionnelle',
  ];

  useEffect(() => {
    const user = localStorage.getItem("userId");
    console.log("UserId from localStorage:", user);
    if (user) {
      setNewPermission((prevData) => ({
        ...prevData,
        id_user: user,
      }));
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const fetchLeaves = async () => {
        const userId = localStorage.getItem("userId");
        try {
          const response = await fetch('/gesperf/api/headside/permissions/' + userId);
          if (!response.ok) throw new Error('Erreur lors de la récupération des informations');
          const data = await response.json();
          setPermissions(data);
        } catch (error) {
          toast.error(error.message);
        } finally {
          setLoading(false);
        }
      };

      fetchLeaves();
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  const fetchLeaves = async () => {
    setLoading(true);
    const userId = localStorage.getItem("userId");
    try {
      const response = await fetch('/gesperf/api/headside/permissions/' + userId);
      if (!response.ok) throw new Error('Erreur lors de la récupération des informations');
      const data = await response.json();
      setPermissions(data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredPermissions = permissions.filter(permission => {
    const matchesSearch = permission.motif.toLowerCase().includes(searchTerm.toLowerCase()) ||
      permission.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      permission.user?.nom_complet?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || permission.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleRequestPermission = () => {
    setIsPopupOpen(true);
  };

  const validateDates = (debut, fin) => {
    const startDate = parseISO(debut);
    const endDate = parseISO(fin);

    if (isAfter(startDate, endDate)) {
      toast.error('La date de fin doit être postérieure à la date de début');
      return false;
    }

    if (isBefore(startDate, new Date())) {
      toast.error('La date de début ne peut pas être dans le passé');
      return false;
    }

    return true;
  };

  const handleSubmitPermission = async () => {
    if (!newPermission.motif || !newPermission.datedebut || !newPermission.datefin || !newPermission.type) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }

    if (!validateDates(newPermission.datedebut, newPermission.datefin)) {
      return;
    }

    setIsSubmitting(true);

    const duration = differenceInDays(
      parseISO(newPermission.datefin),
      parseISO(newPermission.datedebut)
    ) + 1;

    try {
      const response = await fetch('/gesperf/api/employees/permissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newPermission),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la soumission de la permission');
      }

      const data = await response.json();

      setIsPopupOpen(false);
      setNewPermission({ ...newPermission, motif: '', datedebut: '', datefin: '' });

      toast.success(
        <div className="flex flex-col">
          <span className="font-medium">Demande envoyée avec succès</span>
          <span className="text-sm text-green-100">Durée: {duration} jour{duration > 1 ? 's' : ''}</span>
        </div>
      );

      fetchLeaves();
    } catch (error) {
      toast.error('Erreur lors de la soumission de la permission');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  //Appel API pour mettre à jour la permission comme acceptée
  const handleAcceptPermission = async (permissionId) => {
    try {
      const response = await fetch(`/gesperf/api/headside/permissions/update/accorded/${permissionId}`, {
        method: "PUT",
        body: JSON.stringify({ status: "Accordé" }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error("Erreur lors de la mise à jour du statut");
      }

      toast.success(
        <div className="flex items-center gap-2">
          <CheckCircle className="h-4 w-4" />
          <span>Permission accordée avec succès</span>
        </div>
      );
      fetchLeaves();
    } catch (err) {
      console.error("Error updating task:", err);
      toast.error("Une erreur est survenue");
    }
  }

  //Appel API pour mettre à jour la permission comme refusée
  const handleRejectPermission = async (permissionId) => {
    if (!rejectMotif) {
      toast.error('Veuillez saisir un motif de refus');
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await fetch(`/gesperf/api/headside/permissions/update/rejected/${permissionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'Refusé',
          rejectMotif: rejectMotif,
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors du refus de la permission');
      }

      toast.success('Permission refusée avec succès');
      setIsRejectFormOpen(false);
      setRejectMotif('');
      fetchLeaves();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'En attente':
        return 'bg-amber-100 text-amber-800 border border-amber-200';
      case 'Accordé':
        return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
      case 'Refusé':
        return 'bg-rose-100 text-rose-800 border border-rose-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'En attente':
        return <Clock className="w-4 h-4 mr-1.5" />;
      case 'Accordé':
        return <Check className="w-4 h-4 mr-1.5" />;
      case 'Refusé':
        return <X className="w-4 h-4 mr-1.5" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-b from-blue-50 to-white">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-6 p-8 bg-white rounded-2xl shadow-lg"
        >
          <div className="relative">
            <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
            <motion.div
              animate={{
                opacity: [0.5, 1, 0.5],
                scale: [0.8, 1.1, 0.8],
                borderRadius: ["50%", "40%", "50%"]
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              className="absolute inset-0 bg-blue-100 -z-10 rounded-full"
            />
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-800">Chargement des permissions</h3>
            <p className="text-gray-500 mt-1">Veuillez patienter un instant...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Toaster position="top-right" richColors expand={true} />

      <div className="flex-1 flex flex-col">
        {/* Header avec dégradé */}
        <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold flex items-center">
                  <CalendarDays className="w-7 h-7 mr-3" />
                  Gestion des Permissions
                </h2>
                <p className="mt-1 text-blue-100">Gérez et suivez les demandes de congés et permissions</p>
              </div>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleRequestPermission}
                className="bg-white text-blue-700 hover:bg-blue-50 px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-sm transition-colors font-medium"
              >
                <Plus className="w-5 h-5" />
                Nouvelle demande
              </motion.button>
            </div>
          </div>
        </header>

        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Barre de recherche et filtres */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white p-4 rounded-xl shadow-sm mb-6 flex flex-col md:flex-row items-center gap-4"
          >
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher par motif ou type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <Filter className="text-gray-400 w-5 h-5 hidden md:block" />
              <div className="relative flex-1 w-full md:w-auto">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="En attente">En attente</option>
                  <option value="Accordé">Accordé</option>
                  <option value="Refusé">Refusé</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
              </div>

              <motion.button
                whileHover={{ rotate: 180 }}
                transition={{ duration: 0.3 }}
                onClick={() => fetchLeaves()}
                className="p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                title="Rafraîchir les données"
                aria-label="Rafraîchir"
              >
                <RefreshCw className="w-5 h-5" />
              </motion.button>
            </div>
          </motion.div>

          {/* Tableau des permissions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-xl shadow-sm overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agent</th>
                    <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Motif</th>
                    <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Période</th>
                    <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Durée</th>
                    <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                    <th className="px-6 py-3.5 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredPermissions.map((permission) => {
                    const duration = differenceInDays(
                      parseISO(permission.datefin),
                      parseISO(permission.datedebut)
                    ) + 1;

                    return (
                      <motion.tr
                        key={permission.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        whileHover={{ backgroundColor: "rgb(249 250 251)" }}
                        className="transition-all duration-200"
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-8 w-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-xs border border-indigo-200">
                              {permission.user?.nom_complet?.charAt(0).toUpperCase() || '?'}
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">{permission.user?.nom_complet || 'Inconnu'}</div>
                              <div className="text-xs text-gray-500">{permission.user?.matricule || ''}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-blue-50 text-blue-800 border border-blue-200">
                            {permission.type}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 truncate max-w-xs">
                          {permission.motif}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                            {format(parseISO(permission.datedebut), 'dd MMM yyyy', { locale: fr })}
                            {" - "}
                            {format(parseISO(permission.datefin), 'dd MMM yyyy', { locale: fr })}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-700">
                          {duration} jour{duration > 1 ? 's' : ''}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${getStatusColor(permission.status)}`}>
                            {getStatusIcon(permission.status)}
                            {permission.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {permission.status === 'En attente' ? (
                            <div className="flex items-center justify-center gap-3">
                              <motion.button
                                whileHover={{ scale: 1.1, y: -2 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handleAcceptPermission(permission.id)}
                                className="p-2 rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700 transition-all"
                              >
                                <ThumbsUp className="w-5 h-5" />
                                <span className="sr-only">Approuver</span>
                              </motion.button>

                              <motion.button
                                whileHover={{ scale: 1.1, y: -2 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => {
                                  setRejectPermissionId(permission.id);
                                  setIsRejectFormOpen(true);
                                }}
                                className="p-2 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700 transition-all"
                              >
                                <ThumbsDown className="w-5 h-5" />
                                <span className="sr-only">Refuser</span>
                              </motion.button>
                            </div>
                          ) : (
                            <div className="text-center text-sm text-gray-500">
                              {permission.status === 'Accordé' ? (
                                <span className="flex items-center justify-center text-emerald-600">
                                  <Trophy className="w-4 h-4 mr-1.5" />
                                  Approuvé
                                </span>
                              ) : (
                                <span className="flex items-center justify-center text-rose-600">
                                  <XCircle className="w-4 h-4 mr-1.5" />
                                  Refusé
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredPermissions.length === 0 && (
                <div className="text-center py-16">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col items-center"
                  >
                    <div className="bg-blue-50 p-4 rounded-full mb-4">
                      <FileText className="h-12 w-12 text-blue-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900">Aucune permission trouvée</h3>
                    <p className="mt-2 text-gray-500 max-w-md">
                      {permissions.length > 0
                        ? "Essayez d'ajuster votre recherche ou vos filtres pour trouver ce que vous cherchez."
                        : "Vous n'avez pas encore de demandes de permission."}
                    </p>
                    {permissions.length === 0 && (
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleRequestPermission}
                        className="mt-6 inline-flex items-center px-5 py-2.5 bg-blue-600 text-white rounded-lg shadow-sm hover:bg-blue-700 transition-colors"
                      >
                        <Plus className="w-5 h-5 mr-2" />
                        Créer votre première demande
                      </motion.button>
                    )}
                  </motion.div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Formulaire de refus modernisé */}
      <AnimatePresence>
        {isRejectFormOpen && (
          <motion.div
            {...fadeIn}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setIsRejectFormOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl"
            >
              <div className="flex justify-between items-center mb-5">
                <h3 className="text-lg font-bold text-gray-900 flex items-center">
                  <XCircle className="w-6 h-6 mr-2 text-rose-600" />
                  Motif du refus
                </h3>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    setIsRejectFormOpen(false);
                    setRejectMotif('');
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors rounded-full p-1 hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              <div className="space-y-5">
                <p className="text-gray-600 text-sm">
                  Veuillez indiquer la raison du refus de cette demande de permission. Cette information sera communiquée à l'employé.
                </p>

                <div className="relative">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Motif du refus <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    value={rejectMotif}
                    onChange={(e) => setRejectMotif(e.target.value)}
                    className="block w-full rounded-lg border border-gray-300 bg-gray-50 py-2.5 px-4 focus:border-rose-500 focus:ring focus:ring-rose-200 focus:ring-opacity-50 sm:text-sm transition-all"
                    rows="4"
                    placeholder="Saisissez le motif du refus..."
                  />
                  {!rejectMotif.trim() && (
                    <p className="mt-1.5 text-sm text-rose-600 flex items-center">
                      <AlertCircle size={14} className="mr-1.5 flex-shrink-0" />
                      Ce champ est requis pour continuer
                    </p>
                  )}
                </div>

                <div className="flex gap-3 pt-2">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setIsRejectFormOpen(false);
                      setRejectMotif('');
                    }}
                    className="flex-1 py-2.5 px-4 border border-gray-300 rounded-lg text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
                  >
                    Annuler
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleRejectPermission(rejectPermissionId)}
                    disabled={!rejectMotif.trim() || isSubmitting}
                    className={`flex-1 py-2.5 px-4 rounded-lg text-white text-sm font-medium shadow-sm ${!rejectMotif.trim() || isSubmitting
                      ? 'bg-rose-400 cursor-not-allowed'
                      : 'bg-rose-600 hover:bg-rose-700 transition-colors'
                      }`}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center">
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Traitement...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center">
                        <XCircle className="h-4 w-4 mr-2" />
                        Confirmer le refus
                      </span>
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Popup de demande de permission modernisé */}
      <AnimatePresence>
        {isPopupOpen && (
          <motion.div
            {...fadeIn}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setIsPopupOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              transition={{ type: "spring", damping: 25 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-900 flex items-center">
                  <CalendarDays className="w-6 h-6 mr-2 text-blue-600" />
                  Nouvelle demande
                </h3>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setIsPopupOpen(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors rounded-full p-1 hover:bg-gray-100"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              <div className="space-y-5">
                {/* Type de permission */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Type de permission</label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                      <FileText className="w-5 h-5" />
                    </div>
                    <select
                      value={newPermission.type}
                      onChange={(e) => setNewPermission({ ...newPermission, type: e.target.value })}
                      className="block w-full pl-10 pr-10 py-2.5 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none"
                    >
                      {permissionTypes.map((type) => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
                      <ChevronDown className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                {/* Motif */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Motif <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    value={newPermission.motif}
                    onChange={(e) => setNewPermission({ ...newPermission, motif: e.target.value })}
                    rows="3"
                    placeholder="Décrivez le motif de votre demande..."
                    className="block w-full rounded-lg border border-gray-300 bg-gray-50 py-2.5 px-4 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50 sm:text-sm transition-all"
                  />
                  {!newPermission.motif && (
                    <p className="mt-1.5 text-sm text-amber-600 flex items-center">
                      <Info size={14} className="mr-1.5 flex-shrink-0" />
                      Veuillez indiquer un motif pour votre demande
                    </p>
                  )}
                </div>

                {/* Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Date de début */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Date de début <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <input
                        type="date"
                        value={newPermission.datedebut}
                        onChange={(e) => setNewPermission({ ...newPermission, datedebut: e.target.value })}
                        className="block w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                  {/* Date de fin */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Date de fin <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                        <Calendar className="w-5 h-5" />
                      </div>
                      <input
                        type="date"
                        value={newPermission.datefin}
                        onChange={(e) => setNewPermission({ ...newPermission, datefin: e.target.value })}
                        className="block w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Info sur la durée si les dates sont valides */}
                {newPermission.datedebut && newPermission.datefin && validateDates(newPermission.datedebut, newPermission.datefin) && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 text-blue-800 px-4 py-3 rounded-lg flex items-start gap-3 text-sm"
                  >
                    <div className="bg-blue-100 rounded-full p-1 mt-0.5">
                      <Info size={16} className="text-blue-600" />
                    </div>
                    <div>
                      <span className="font-medium block mb-0.5">Durée totale de la demande : </span>
                      <span className="font-bold text-blue-700">
                        {differenceInDays(
                          parseISO(newPermission.datefin),
                          parseISO(newPermission.datedebut)
                        ) + 1} jour(s)
                      </span>
                    </div>
                  </motion.div>
                )}

                {/* Boutons d'actions */}
                <div className="flex gap-3 pt-4">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setIsPopupOpen(false)}
                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                  >
                    Annuler
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleSubmitPermission}
                    disabled={isSubmitting || !newPermission.motif || !newPermission.datedebut || !newPermission.datefin}
                    className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium text-white shadow-sm transition-all ${isSubmitting || !newPermission.motif || !newPermission.datedebut || !newPermission.datefin
                      ? 'bg-blue-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                      }`}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 size={18} className="animate-spin" />
                        Envoi en cours...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <Check size={18} />
                        Soumettre la demande
                      </span>
                    )}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Notification de confirmation modernisée (peut être ajoutée si nécessaire) */}
      <AnimatePresence>
        {/* Ce serait une popup pour confirmer les actions importantes, comme l'approbation */}
      </AnimatePresence>
    </div>
  );
}

