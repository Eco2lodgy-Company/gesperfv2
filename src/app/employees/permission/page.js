"use client";

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, Toaster } from 'sonner';
import { useRouter } from 'next/navigation';
import { format, differenceInDays, isAfter, isBefore, parseISO, addDays } from 'date-fns';
import { fr } from 'date-fns/locale';

import { 
  Plus, 
  Calendar, 
  Loader2, 
  Search, 
  ChevronDown, 
  X, 
  Info, 
  AlertCircle, 
  Check 
} from 'lucide-react';

// Types de permissions disponibles
const PERMISSION_TYPES = [
  'Congé annuel',
  'Congé maladie',
  'Congé sans solde',
  'Permission exceptionnelle'
];

// État initial du formulaire
const INITIAL_FORM_STATE = {
  motif: '',
  datedebut: '',
  datefin: '',
  type: 'Congé annuel',
  id_user: ''
};

export default function PermissionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [permissions, setPermissions] = useState([]);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [newPermission, setNewPermission] = useState(INITIAL_FORM_STATE);
  const [formErrors, setFormErrors] = useState({});
  
  // Vérifier l'authentification
  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId) {
      router.push('/gesperf/login');
      return;
    }

    // Mettre à jour l'ID utilisateur dans le formulaire
    setNewPermission(prev => ({
      ...prev,
      id_user: userId,
    }));

    // Charger les permissions
    fetchPermissions();
  }, [router]); // Dépendance corrigée

  // Fonction pour récupérer les permissions
  const fetchPermissions = async () => {
    setLoading(true);
    try {
      const userId = localStorage.getItem("userId");
      if (!userId) return;
      
      const response = await fetch(`/gesperf/api/employees/permissions/${userId}`);
      if (!response.ok) throw new Error("Erreur lors de la récupération des permissions");
      
      const data = await response.json();
      setPermissions(data);
    } catch (error) {
      console.error(error);
      toast.error("Impossible de charger vos permissions");
    } finally {
      setLoading(false);
    }
  };

  // Reste du code conservé identique...


  // Filtrage des permissions (avec useMemo pour optimiser les performances)
  const filteredPermissions = useMemo(() => {
    return permissions.filter(permission => {
      const matchesSearch = 
        permission.motif?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        permission.type?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = 
        filterStatus === 'all' || 
        permission.status === filterStatus;
      
      return matchesSearch && matchesStatus;
    });
  }, [permissions, searchTerm, filterStatus]);

  // Valider les dates
  const validateDates = (debut, fin) => {
    const errors = {};
    
    if (!debut) {
      errors.datedebut = "La date de début est requise";
    }
    
    if (!fin) {
      errors.datefin = "La date de fin est requise";
    }
    
    if (debut && fin) {
      const startDate = new Date(debut);
      const endDate = new Date(fin);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (startDate < today) {
        errors.datedebut = "La date de début ne peut pas être dans le passé";
      }
      
      if (endDate < startDate) {
        errors.datefin = "La date de fin doit être postérieure à la date de début";
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Gérer la soumission du formulaire
  const handleSubmitPermission = async () => {
    if (!newPermission.motif) {
      setFormErrors(prev => ({ ...prev, motif: "Le motif est requis" }));
      return;
    }
    
    if (!validateDates(newPermission.datedebut, newPermission.datefin)) {
      return;
    }
    
    setSubmitting(true);
    
    try {
      const response = await fetch('/gesperf/api/employees/permissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPermission),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erreur lors de la soumission de la permission");
      }
      
      // Calculer la durée pour le message
      const duration = differenceInDays(
        parseISO(newPermission.datefin),
        parseISO(newPermission.datedebut)
      ) + 1;
      
      setIsPopupOpen(false);
      setNewPermission(INITIAL_FORM_STATE);
      setNewPermission(prev => ({ ...INITIAL_FORM_STATE, id_user: prev.id_user }));
      setFormErrors({});
      
      // Afficher le message de succès
      toast.success(
        <div className="flex flex-col">
          <span className="font-semibold">Demande envoyée avec succès</span>
          <span className="text-sm">Durée: {duration} jour{duration > 1 ? 's' : ''}</span>
        </div>
      );
      
      // Rafraîchir la liste
      fetchPermissions();
      
    } catch (error) {
      console.error(error);
      toast.error(error.message || "Erreur lors de la soumission de la demande");
    } finally {
      setSubmitting(false);
    }
  };

  // Obtenir la couleur en fonction du statut
  const getStatusColor = (status) => {
    switch (status) {
      case 'En attente':
        return 'bg-yellow-500 text-white';
      case 'Accordé':
        return 'bg-green-500 text-white';
      case 'Refusé':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  // Réinitialiser le formulaire
  const resetForm = () => {
    setNewPermission(prev => ({ ...INITIAL_FORM_STATE, id_user: prev.id_user }));
    setFormErrors({});
  };
  
  // Ouvrir le formulaire de nouvelle demande
  const handleRequestPermission = () => {
    resetForm();
    setIsPopupOpen(true);
  };

  // Gérer les changements dans le formulaire
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    
    // Effacer l'erreur pour ce champ
    if (formErrors[name]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    
    // Pour les dates, vérifier automatiquement la validité
    if ((name === 'datedebut' || name === 'datefin') && newPermission.datedebut && newPermission.datefin) {
      validateDates(
        name === 'datedebut' ? value : newPermission.datedebut,
        name === 'datefin' ? value : newPermission.datefin
      );
    }
    
    setNewPermission(prev => ({ ...prev, [name]: value }));
  };

  // Afficher un état de chargement
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
          <p className="text-gray-600 font-medium">Chargement des permissions...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Toaster position="top-right" richColors />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between p-6 bg-white shadow-sm">
          <div className="mb-4 md:mb-0">
            <h2 className="text-2xl font-bold text-gray-800">Gestion des Permissions</h2>
            <p className="text-gray-500 mt-1">Gérez vos demandes de congés et permissions</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleRequestPermission}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
          >
            <Plus className="w-5 h-5" />
            Nouvelle demande
          </motion.button>
        </header>

        {/* Contenu principal */}
        <div className="p-6 overflow-auto">
          {/* Filtres et recherche */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Rechercher par motif ou type..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="relative">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="appearance-none bg-white w-full md:w-auto border border-gray-200 rounded-lg px-4 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">Tous les statuts</option>
                <option value="En attente">En attente</option>
                <option value="Accordé">Accordé</option>
                <option value="Refusé">Refusé</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
            </div>
          </div>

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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Motif</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Période</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Durée</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredPermissions.map((permission) => {
                    const startDate = parseISO(permission.datedebut);
                    const endDate = parseISO(permission.datefin);
                    const duration = differenceInDays(endDate, startDate) + 1;
                    
                    return (
                      <motion.tr
                        key={permission.id || permission.id_user}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        whileHover={{ backgroundColor: "rgb(249 250 251)" }}
                        className="transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {permission.type}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500 truncate max-w-xs">
                          {permission.motif}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {format(startDate, 'dd MMM yyyy', { locale: fr })} - {format(endDate, 'dd MMM yyyy', { locale: fr })}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {duration} jour{duration > 1 ? 's' : ''}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(permission.status)}`}>
                            {permission.status}
                          </span>
                        </td>
                      </motion.tr>
                    );
                  })}
                </tbody>
              </table>
              
              {/* État vide */}
              {filteredPermissions.length === 0 && (
                <div className="text-center py-12">
                  <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune permission trouvée</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    {permissions.length > 0 
                      ? "Essayez d'ajuster votre recherche ou vos filtres."
                      : "Vous n'avez pas encore de demandes de permission."}
                  </p>
                  {permissions.length === 0 && (
                    <button
                      onClick={handleRequestPermission}
                      className="mt-4 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      <Plus className="-ml-1 mr-2 h-5 w-5" />
                      Créer votre première demande
                    </button>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Popup de création de permission */}
      <AnimatePresence>
        {isPopupOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={(e) => e.target === e.currentTarget && setIsPopupOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className="bg-white rounded-lg p-6 w-full max-w-md text-gray-800"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-semibold text-gray-800">Nouvelle demande de permission</h3>
                <button 
                  onClick={() => setIsPopupOpen(false)} 
                  className="text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-5">
                {/* Type de permission */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type de permission</label>
                  <select
                    name="type"
                    value={newPermission.type}
                    onChange={handleFormChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                  >
                    {PERMISSION_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                
                {/* Motif */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Motif <span className="text-red-500">*</span></label>
                  <textarea
                    name="motif"
                    value={newPermission.motif}
                    onChange={handleFormChange}
                    rows="2"
                    className={`block w-full rounded-md shadow-sm sm:text-sm ${
                      formErrors.motif ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                    }`}
                    placeholder="Décrivez le motif de votre demande..."
                  />
                  {formErrors.motif && (
                    <p className="mt-1 text-sm text-red-600 flex items-center">
                      <AlertCircle size={14} className="mr-1" />
                      {formErrors.motif}
                    </p>
                  )}
                </div>
                
                {/* Dates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Date de début */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date de début <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="datedebut"
                      value={newPermission.datedebut}
                      onChange={handleFormChange}
                      min={format(addDays(new Date(), 1), 'yyyy-MM-dd')}
                      className={`block w-full rounded-md shadow-sm sm:text-sm ${
                        formErrors.datedebut ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                      }`}
                    />
                    {formErrors.datedebut && (
                      <p className="mt-1 text-sm text-red-600 flex items-center">
                        <AlertCircle size={14} className="mr-1" />
                        {formErrors.datedebut}
                      </p>
                    )}
                  </div>
                  
                  {/* Date de fin */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date de fin <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="datefin"
                      value={newPermission.datefin}
                      onChange={handleFormChange}
                      min={newPermission.datedebut || format(addDays(new Date(), 1), 'yyyy-MM-dd')}
                      className={`block w-full rounded-md shadow-sm sm:text-sm ${
                        formErrors.datefin ? 'border-red-500 focus:border-red-500 focus:ring-red-500' : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                      }`}
                    />
                    {formErrors.datefin && (
                      <p className="mt-1 text-sm text-red-600 flex items-center">
                        <AlertCircle size={14} className="mr-1" />
                        {formErrors.datefin}
                      </p>
                    )}
                  </div>
                </div>
                
                {/* Info sur la durée */}
                {newPermission.datedebut && newPermission.datefin && !formErrors.datedebut && !formErrors.datefin && (
                  <div className="bg-blue-50 text-blue-800 px-4 py-2 rounded-md flex items-start gap-2 text-sm">
                    <Info size={16} className="mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-medium">Durée totale: </span>
                      {differenceInDays(
                        parseISO(newPermission.datefin),
                        parseISO(newPermission.datedebut)
                      ) + 1} jour(s)
                    </div>
                  </div>
                )}
                
                {/* Boutons d'actions */}
                <div className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsPopupOpen(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitPermission}
                    disabled={submitting || Object.keys(formErrors).length > 0}
                    className={`flex-1 px-4 py-2 rounded-md text-sm font-medium text-white ${
                      submitting || Object.keys(formErrors).length > 0 
                        ? 'bg-blue-400 cursor-not-allowed' 
                        : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                    }`}
                  >
                    {submitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 size={16} className="animate-spin" /> Envoi en cours...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <Check size={16} /> Soumettre la demande
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
