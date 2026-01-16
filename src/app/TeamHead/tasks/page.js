'use client';
import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, X, Edit2, Trash2, Calendar, Search, ChevronDown, RefreshCw,
  Clock, CheckCircle, XCircle, AlertTriangle, LayoutGrid, ClipboardList,
  Briefcase, Users, Target, Calendar as CalendarIcon, Clock as ClockIcon,
  ArrowUp, ArrowDown, Info, Loader2, CheckSquare, Tag, BarChart4
} from 'lucide-react';
import { toast, Toaster } from 'sonner';

// Composant Badge pour les statuts
const StatusBadge = ({ status }) => {
  const statusConfig = {
    pending: {
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-700',
      label: 'En attente',
      icon: <Clock className="w-3.5 h-3.5 mr-1" />
    },
    'in progress': {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-700',
      label: 'En cours',
      icon: <BarChart4 className="w-3.5 h-3.5 mr-1" />
    },
    done: {
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      text: 'text-emerald-700',
      label: 'Terminé',
      icon: <CheckSquare className="w-3.5 h-3.5 mr-1" />
    },
    canceled: {
      bg: 'bg-rose-50',
      border: 'border-rose-200',
      text: 'text-rose-700',
      label: 'Annulé',
      icon: <XCircle className="w-3.5 h-3.5 mr-1" />
    }
  };

  const config = statusConfig[status] || statusConfig.pending;

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${config.bg} ${config.border} ${config.text}`}>
      {config.icon}
      {config.label}
    </span>
  );
};

// Composant Badge pour les niveaux de difficulté
const DifficultyBadge = ({ level }) => {
  let config;

  if (level === 1 || level === '1') {
    config = {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-700',
      label: 'Facile',
      icon: <ArrowDown className="w-3.5 h-3.5 mr-1" />
    };
  } else if (level === 2 || level === '2') {
    config = {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-700',
      label: 'Moyen',
      icon: <Target className="w-3.5 h-3.5 mr-1" />
    };
  } else {
    config = {
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      text: 'text-orange-700',
      label: 'Difficile',
      icon: <ArrowUp className="w-3.5 h-3.5 mr-1" />
    };
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${config.bg} ${config.border} ${config.text}`}>
      {config.icon}
      {config.label}
    </span>
  );
};

// Composant Badge pour les priorités
const PriorityBadge = ({ level }) => {
  const priorityConfig = {
    '1': {
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-700',
      label: 'Basse',
      icon: <ArrowDown className="w-3.5 h-3.5 mr-1" />
    },
    '2': {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-700',
      label: 'Moyenne',
      icon: <Target className="w-3.5 h-3.5 mr-1" />
    },
    '3': {
      bg: 'bg-rose-50',
      border: 'border-rose-200',
      text: 'text-rose-700',
      label: 'Haute',
      icon: <ArrowUp className="w-3.5 h-3.5 mr-1" />
    }
  };

  const config = priorityConfig[level] || priorityConfig['1'];

  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${config.bg} ${config.border} ${config.text}`}>
      {config.icon}
      {config.label}
    </span>
  );
};

// Sample data for dropdowns
const difficultyLevels = [
  { id: 1, name: 'Facile' },
  { id: 2, name: 'Moyen' },
  { id: 3, name: 'Difficile' },
];

// Fonction pour formater les dates
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('fr-FR').format(date);
};

export default function TaskManagementPage() {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [departements, setDepartements] = useState([]);
  const [newTask, setNewTask] = useState({
    libelle: '',
    niveau: '',
    id_user: '',
    id_projet: '',
    departement: '',
    echeance: '',
    datedebut: '',
    status: 'pending',
    priorite: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Animation variants
  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
    exit: { opacity: 0, y: 20, transition: { duration: 0.2 } }
  };

  const popup = {
    hidden: { opacity: 0, scale: 0.9 },
    visible: { opacity: 1, scale: 1, transition: { type: "spring", damping: 25 } },
    exit: { opacity: 0, scale: 0.9, transition: { duration: 0.2 } }
  };

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    const fetchData = async () => {
      try {
        setLoading(true);
        const [employeesRes, projectsRes, departementsRes, tasksRes] = await Promise.all([
          fetch(`/gesperf/api/headside/agents/${userId}`).then((res) => res.json()),
          fetch(`/gesperf/api/headside/projets/listes/${userId}`).then((res) => res.json()),
          fetch('/gesperf/api/departement').then((res) => res.json()),
          fetch(`/gesperf/api/tasks/list/${userId}`).then((res) => res.json()),
        ]);

        setEmployees(employeesRes);
        setProjects(projectsRes);
        setDepartements(departementsRes);
        setTasks(tasksRes);
      } catch (error) {
        toast.error('Erreur lors du chargement des données');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleCreateTask = () => {
    setNewTask({
      libelle: '',
      niveau: '',
      id_user: '',
      id_projet: '',
      departement: '',
      echeance: '',
      datedebut: '',
      status: 'pending',
      priorite: '',
    });
    setIsEditing(false);
    setIsPopupOpen(true);
  };

  const handleSubmitTask = async (e) => {
    e.preventDefault();

    // Validation simple
    if (!newTask.libelle || !newTask.niveau || !newTask.id_user ||
      !newTask.id_projet || !newTask.departement || !newTask.echeance ||
      !newTask.datedebut || !newTask.priorite) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setIsSubmitting(true);

    try {
      let response;

      if (isEditing) {
        response = await fetch(`/gesperf/api/tache/update/${newTask.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTask),
        });
      } else {
        response = await fetch('/gesperf/api/tache/add/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTask),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || 'Erreur lors de l\'enregistrement de la tâche');
      }

      // Handle successful response
      const result = data.task || data; // API might return { task: ... } or just task object

      if (!result) {
        // Fallback if APIs return different structures
        // We might just refresh data to be safe, but let's try to update local state
        // If result is empty, assume success and use newTask + id
      }


      if (isEditing) {
        setTasks(tasks.map(task => task.id === newTask.id ? result : task));
        toast.success('Tâche mise à jour avec succès !');
      } else {
        setTasks([...tasks, result]);
        toast.success('Tâche ajoutée avec succès !');
      }

      setIsPopupOpen(false);
      setNewTask({
        libelle: '',
        niveau: '',
        id_user: '',
        id_projet: '',
        departement: '',
        echeance: '',
        datedebut: '',
        status: 'pending',
        priorite: '',
      });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditTask = (taskId) => {
    const taskToEdit = tasks.find((task) => task.id === taskId);
    if (taskToEdit) {
      // Formater la date pour l'input type="date" (YYYY-MM-DD)
      let formattedDate = '';
      if (taskToEdit.datedebut) {
        const date = new Date(taskToEdit.datedebut);
        if (!isNaN(date.getTime())) {
          formattedDate = date.toISOString().split('T')[0];
        }
      }

      setNewTask({
        ...taskToEdit,
        departement: taskToEdit.departementId || taskToEdit.departement, // Gérer departementId vs departement
        datedebut: formattedDate,
        id_user: taskToEdit.id_user,
        id_projet: taskToEdit.id_projet,
      });
      setIsEditing(true);
      setIsPopupOpen(true);
    }
  };

  const handleOpenDeleteConfirm = (taskId) => {
    setTaskToDelete(taskId);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteTask = async () => {
    if (!taskToDelete) return;

    try {
      setIsSubmitting(true);
      // Ici, vous pouvez ajouter l'appel API pour supprimer réellement la tâche

      // Simulation de la suppression
      setTasks((prev) => prev.filter((task) => task.id !== taskToDelete));
      toast.success('Tâche supprimée avec succès');
      setIsDeleteConfirmOpen(false);
    } catch (error) {
      toast.error("Erreur lors de la suppression de la tâche");
    } finally {
      setIsSubmitting(false);
      setTaskToDelete(null);
    }
  };

  const refreshData = async () => {
    try {
      setLoading(true);
      const userId = localStorage.getItem('userId');
      const response = await fetch(`/gesperf/api/tasks/list/${userId}`);
      if (!response.ok) throw new Error('Erreur lors du rafraîchissement des données');
      const data = await response.json();
      setTasks(data);
      toast.success('Données rafraîchies');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les tâches
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const libelle = task.libelle ? task.libelle.toLowerCase() : '';
      const matchesSearch = libelle.includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || task.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [tasks, searchTerm, filterStatus]);

  // Paginer les résultats
  const paginatedTasks = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredTasks.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredTasks, currentPage]);

  const totalPages = Math.ceil(filteredTasks.length / itemsPerPage);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-6 bg-white p-8 rounded-2xl shadow-xl"
        >
          <div className="relative">
            <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
            <motion.div
              animate={{
                opacity: [0.5, 1, 0.5],
                scale: [0.8, 1.1, 0.8],
              }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 bg-blue-100 rounded-full -z-10"
            />
          </div>
          <div className="text-center">
            <h3 className="text-xl font-bold text-gray-800 mb-1">Chargement des données</h3>
            <p className="text-gray-500">Préparation de vos tâches et projets...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-right" expand={false} richColors closeButton />

      <div className="flex-1 flex flex-col">
        {/* Header avec dégradé */}
        <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold flex items-center">
                  <ClipboardList className="w-7 h-7 mr-3" />
                  Gestion des Tâches
                </h1>
                <p className="mt-1 text-blue-100">Planifiez, assignez et suivez les tâches de votre équipe</p>
              </div>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleCreateTask}
                className="bg-white text-blue-700 hover:bg-blue-50 px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-sm transition-colors font-medium"
              >
                <Plus className="w-5 h-5" />
                Nouvelle Tâche
              </motion.button>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Barre de filtres */}
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            className="bg-white p-4 rounded-xl shadow-sm mb-6 flex flex-col md:flex-row items-stretch md:items-center gap-4"
          >
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Rechercher une tâche..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm transition-colors"
              />
            </div>

            <div className="flex items-center gap-3">
              <div className="relative min-w-[180px]">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="appearance-none bg-gray-50 border border-gray-300 text-gray-700 py-2.5 pl-4 pr-10 rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full text-sm transition-colors"
                >
                  <option value="all">Tous les statuts</option>
                  <option value="pending">En attente</option>
                  <option value="in progress">En cours</option>
                  <option value="done">Terminé</option>
                  <option value="canceled">Annulé</option>
                </select>
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <ChevronDown className="h-5 w-5 text-gray-400" />
                </div>
              </div>

              <motion.button
                whileHover={{ rotate: 180 }}
                transition={{ duration: 0.3 }}
                onClick={refreshData}
                className="p-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-500 hover:text-blue-600 hover:border-blue-300 hover:bg-blue-50 transition-all"
                aria-label="Rafraîchir les données"
              >
                <RefreshCw className="h-5 w-5" />
              </motion.button>
            </div>
          </motion.div>

          {/* Tableau de tâches */}
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            className="bg-white rounded-xl shadow-sm overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Tâche
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Niveau
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Assigné à
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Projet
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Priorité
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Statut
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Échéance
                    </th>
                    <th scope="col" className="px-6 py-3.5 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedTasks.map((task) => (
                    <motion.tr
                      key={task.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      whileHover={{ backgroundColor: "rgb(249 250 251)" }}
                      className="group transition-colors duration-150"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 mt-0.5">
                            <Tag className="h-5 w-5 text-gray-400" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{task.libelle}</div>
                            <div className="text-xs text-gray-500">Dép. {task.nom_departement}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <DifficultyBadge level={task.niveau} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center">
                            {task.nom_utilisateur ? task.nom_utilisateur.charAt(0).toUpperCase() : 'U'}
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">{task.nom_utilisateur}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex items-center">
                          <Briefcase className="h-4 w-4 text-gray-400 mr-2" />
                          <span>{task.nom_projet || "Non assigné"}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <PriorityBadge level={task.priorite} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={task.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex items-center">
                          <CalendarIcon className="h-4 w-4 text-gray-400 mr-2" />
                          <span className="text-gray-500">
                            {formatDate(task.datedebut)}
                            <span className="ml-2 text-xs px-1.5 py-0.5 bg-gray-100 text-gray-700 rounded">
                              {task.echeance} j
                            </span>
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleEditTask(task.id)}
                            className="p-1.5 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleOpenDeleteConfirm(task.id)}
                            className="p-1.5 bg-rose-50 text-rose-600 rounded-md hover:bg-rose-100 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>

              {filteredTasks.length === 0 && (
                <div className="py-16 text-center">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col items-center"
                  >
                    <div className="bg-blue-50 p-4 rounded-full mb-4">
                      <ClipboardList className="h-12 w-12 text-blue-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">Aucune tâche trouvée</h3>
                    <p className="text-gray-500 max-w-md mx-auto mb-6">
                      {tasks.length > 0
                        ? "Aucune tâche ne correspond à vos critères de recherche. Essayez d'ajuster vos filtres."
                        : "Vous n'avez pas encore créé de tâches. Commencez par créer votre première tâche."}
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={handleCreateTask}
                      className="inline-flex items-center px-5 py-2.5 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 transition-colors"
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      Créer une tâche
                    </motion.button>
                  </motion.div>
                </div>
              )}

              {/* Pagination */}
              {filteredTasks.length > 0 && totalPages > 1 && (
                <div className="border-t border-gray-200 px-6 py-4 flex items-center justify-between">
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Affichage de <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> à{' '}
                        <span className="font-medium">
                          {Math.min(currentPage * itemsPerPage, filteredTasks.length)}
                        </span>{' '}
                        sur <span className="font-medium">{filteredTasks.length}</span> résultats
                      </p>
                    </div>
                    <div>
                      <nav className="flex items-center space-x-2" aria-label="Pagination">
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                          disabled={currentPage === 1}
                          className={`relative inline-flex items-center px-3 py-2 border rounded-md text-sm font-medium ${currentPage === 1
                            ? 'border-gray-200 bg-gray-50 text-gray-300 cursor-not-allowed'
                            : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                          Précédent
                        </button>
                        <button
                          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                          disabled={currentPage === totalPages}
                          className={`relative inline-flex items-center px-3 py-2 border rounded-md text-sm font-medium ${currentPage === totalPages
                            ? 'border-gray-200 bg-gray-50 text-gray-300 cursor-not-allowed'
                            : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                          Suivant
                        </button>
                      </nav>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Formulaire de création/édition de tâche */}
      <AnimatePresence>
        {isPopupOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setIsPopupOpen(false)}
          >
            <motion.div
              variants={popup}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 flex items-center">
                  {isEditing ? (
                    <>
                      <Edit2 className="w-5 h-5 mr-2 text-blue-600" />
                      Modifier la tâche
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5 mr-2 text-blue-600" />
                      Nouvelle tâche
                    </>
                  )}
                </h3>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setIsPopupOpen(false)}
                  className="text-gray-500 hover:text-gray-700 p-1 rounded-full hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              <form onSubmit={handleSubmitTask} className="p-6 max-h-[calc(100vh-12rem)] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Libellé <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newTask.libelle || ''}
                      onChange={(e) => setNewTask({ ...newTask, libelle: e.target.value })}
                      placeholder="Titre de la tâche"
                      className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    />
                    {!newTask.libelle && (
                      <p className="mt-1 text-sm text-rose-600">Ce champ est obligatoire</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Niveau de difficulté <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={newTask.niveau || ''}
                        onChange={(e) => setNewTask({ ...newTask, niveau: e.target.value })}
                        className="w-full appearance-none px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors pr-10"
                      >
                        <option value="">Sélectionner un niveau</option>
                        {difficultyLevels.map((level) => (
                          <option key={level.id} value={level.id}>
                            {level.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none h-5 w-5" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Priorité <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={newTask.priorite || ''}
                        onChange={(e) => setNewTask({ ...newTask, priorite: e.target.value })}
                        className="w-full appearance-none px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors pr-10"
                      >
                        <option value="">Sélectionner une priorité</option>
                        <option value="3">Haute</option>
                        <option value="2">Moyenne</option>
                        <option value="1">Basse</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none h-5 w-5" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Assigné à <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={newTask.id_user || ''}
                        onChange={(e) => setNewTask({ ...newTask, id_user: e.target.value })}
                        className="w-full appearance-none px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors pr-10"
                      >
                        <option value="">Sélectionner un utilisateur</option>
                        {Array.isArray(employees) && employees.map((employee) => (
                          <option key={employee.id_user} value={employee.id_user}>
                            {employee.nom_complet}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none h-5 w-5" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Projet <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={newTask.id_projet || ''}
                        onChange={(e) => setNewTask({ ...newTask, id_projet: e.target.value })}
                        className="w-full appearance-none px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors pr-10"
                      >
                        <option value="">Sélectionner un projet</option>
                        {projects.map((project) => (
                          <option key={project.id_projet} value={project.id_projet}>
                            {project.project_name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none h-5 w-5" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Département <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <select
                        value={newTask.departement || ''}
                        onChange={(e) => setNewTask({ ...newTask, departement: e.target.value })}
                        className="w-full appearance-none px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors pr-10"
                      >
                        <option value="">Sélectionner un département</option>
                        {departements.map((departement) => (
                          <option key={departement.id} value={departement.id}>
                            {departement.titre}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none h-5 w-5" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Échéance (jours) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <ClockIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <input
                        type="number"
                        min="1"
                        placeholder="Nombre de jours"
                        value={newTask.echeance || ''}
                        onChange={(e) => setNewTask({ ...newTask, echeance: e.target.value })}
                        className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date de début <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <input
                        type="date"
                        value={newTask.datedebut || ''}
                        onChange={(e) => setNewTask({ ...newTask, datedebut: e.target.value })}
                        className="w-full pl-10 pr-3 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Statut
                    </label>
                    <div className="relative">
                      <select
                        value={newTask.status || 'pending'}
                        onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                        className="w-full appearance-none px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors pr-10"
                      >
                        <option value="pending">En attente</option>
                        <option value="in progress">En cours</option>
                        <option value="done">Terminé</option>
                        <option value="canceled">Annulé</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none h-5 w-5" />
                    </div>
                  </div>
                </div>

                {/* Informations sur le formulaire */}
                <div className="mt-6 bg-blue-50 border border-blue-100 rounded-lg p-4 flex items-start space-x-3">
                  <Info className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium">Informations importantes</p>
                    <p className="mt-1">Lorsqu'une tâche est assignée à un utilisateur, celui-ci recevra une notification. Assurez-vous que les informations sont correctes avant de soumettre.</p>
                  </div>
                </div>
              </form>

              {/* Footer avec boutons d'action */}
              <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex flex-col sm:flex-row-reverse justify-end space-y-3 sm:space-y-0 sm:space-x-3 sm:space-x-reverse">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  onClick={handleSubmitTask}
                  disabled={isSubmitting}
                  className={`flex items-center justify-center px-5 py-2.5 text-sm font-medium rounded-lg shadow-sm focus:outline-none ${isSubmitting
                    ? 'bg-blue-400 text-white cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700 transition-colors'
                    }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin h-4 w-4 mr-2" />
                      Traitement en cours...
                    </>
                  ) : isEditing ? (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Mettre à jour
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Créer la tâche
                    </>
                  )}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => setIsPopupOpen(false)}
                  disabled={isSubmitting}
                  className="flex items-center justify-center px-5 py-2.5 text-sm font-medium text-gray-700 bg-white rounded-lg border border-gray-300 hover:bg-gray-50 focus:outline-none transition-colors"
                >
                  <X className="h-4 w-4 mr-2" />
                  Annuler
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation de suppression */}
      <AnimatePresence>
        {isDeleteConfirmOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setIsDeleteConfirmOpen(false)}
          >
            <motion.div
              variants={popup}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="bg-white rounded-lg shadow-xl max-w-md w-full p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col items-center text-center mb-6">
                <div className="mb-4 bg-rose-100 p-3 rounded-full">
                  <AlertTriangle className="h-8 w-8 text-rose-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirmer la suppression</h3>
                <p className="text-gray-600">
                  Êtes-vous sûr de vouloir supprimer cette tâche ? Cette action est irréversible et toutes les données associées seront perdues.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row-reverse gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDeleteTask}
                  disabled={isSubmitting}
                  className={`flex-1 px-5 py-2.5 text-sm font-medium rounded-lg focus:outline-none ${isSubmitting
                    ? 'bg-rose-400 text-white cursor-not-allowed'
                    : 'bg-rose-600 text-white hover:bg-rose-700 transition-colors'
                    }`}
                >
                  {isSubmitting ? (
                    <span className="flex items-center justify-center">
                      <Loader2 className="animate-spin h-4 w-4 mr-2" />
                      Suppression...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Supprimer
                    </span>
                  )}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setIsDeleteConfirmOpen(false)}
                  disabled={isSubmitting}
                  className="flex-1 px-5 py-2.5 text-sm font-medium text-gray-700 bg-white rounded-lg border border-gray-300 hover:bg-gray-50 focus:outline-none transition-colors"
                >
                  Annuler
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
