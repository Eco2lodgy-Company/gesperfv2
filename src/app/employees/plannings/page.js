"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, startOfWeek, addDays, isSameDay, parseISO, isToday } from "date-fns";
import { fr } from "date-fns/locale";
import { FaTasks, FaCheckCircle, FaHourglassHalf, FaCalendarAlt, FaExclamationTriangle } from "react-icons/fa";
import { Loader2, ChevronLeft, ChevronRight, RefreshCcw, Clock, Info } from 'lucide-react';
import { useRouter } from "next/navigation";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Statuts de tâches avec leurs couleurs et icônes correspondantes
const TASK_STATUSES = {
  "canceled": {
    color: "#FEE2E2", // Rouge clair
    textColor: "#B91C1C", // Rouge foncé
    icon: FaExclamationTriangle,
    label: "Annulée"
  },
  "in progress": {
    color: "#FEF3C7", // Jaune clair
    textColor: "#92400E", // Jaune foncé
    icon: FaHourglassHalf,
    label: "En cours"
  },
  "done": {
    color: "#D1FAE5", // Vert clair
    textColor: "#065F46", // Vert foncé
    icon: FaCheckCircle,
    label: "Terminée"
  },
  "pending": {
    color: "#E0E7FF", // Bleu clair
    textColor: "#3730A3", // Bleu foncé
    icon: Clock,
    label: "En attente"
  }
};

// Animation pour les tâches
const taskVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.9 },
  visible: { opacity: 1, y: 0, scale: 1 }
};

export default function TaskCalendar() {
  const router = useRouter();
  const [tasks, setTasks] = useState([]);
  const [currentWeekStart, setCurrentWeekStart] = useState(
    startOfWeek(new Date(), { weekStartsOn: 1 }) // Semaine commençant le lundi
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Vérifier l'authentification
  // useEffect(() => {
  //   const userId = localStorage.getItem("userId");
  //   if (!userId) {
  //     router.push('/gesperf/login');
  //   }
  // }, [router]);

  // Récupérer les tâches
  const fetchTasks = async () => {
    const userId = localStorage.getItem("userId");
    if (!userId) return;

    setRefreshing(true);
    
    try {
      const response = await fetch(`/gesperf/api/tache/${userId}`);
      
      if (!response.ok) {
        throw new Error("Erreur lors de la récupération des tâches");
      }
      
      const data = await response.json();
      setTasks(data);
      setError(null);
      
    } catch (err) {
      console.error("Error fetching tasks:", err);
      setError("Impossible de charger vos tâches. Veuillez réessayer plus tard.");
      toast.error("Erreur lors du chargement des tâches");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Charger les tâches au chargement et quand la semaine change
  useEffect(() => {
    fetchTasks();
  }, [currentWeekStart]);

  // Navigation entre les semaines
  const nextWeek = () => setCurrentWeekStart(addDays(currentWeekStart, 7));
  const prevWeek = () => setCurrentWeekStart(addDays(currentWeekStart, -7));
  const currentWeek = () => setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }));

  // Calculer les jours de la semaine (memoisé pour éviter des recalculs inutiles)
  const daysOfWeek = useMemo(() => 
    Array.from({ length: 7 }).map((_, index) => addDays(currentWeekStart, index)),
    [currentWeekStart]
  );

  // Organiser les tâches par jour (memoisé pour éviter des recalculs inutiles)
  const tasksByDay = useMemo(() => 
    daysOfWeek.map(day => ({
      date: day,
      isToday: isToday(day),
      tasks: tasks.filter(task => {
        // Vérifier si la tâche est pour ce jour (gérer différents formats de date)
        try {
          const taskDate = task.datedebut instanceof Date 
            ? task.datedebut 
            : parseISO(task.datedebut);
          return isSameDay(taskDate, day);
        } catch (e) {
          console.error("Erreur de format de date:", e);
          return false;
        }
      })
    })),
    [daysOfWeek, tasks]
  );

  // Obtenir la couleur et l'icône en fonction du statut de la tâche
  const getTaskStatusInfo = (status) => {
    // Normaliser le statut (en minuscules, supprimer les espaces)
    const normalizedStatus = status?.toLowerCase().trim() || "pending";
    
    // Trouver le statut correspondant dans notre mapping, utiliser "pending" comme fallback
    return TASK_STATUSES[normalizedStatus] || TASK_STATUSES.pending;
  };

  // Calculer le nombre total de tâches et tâches terminées
  const taskStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(task => task.status?.toLowerCase() === "done").length;
    return { total, completed };
  }, [tasks]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
          <p className="text-gray-600 font-medium">Chargement du planning...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 bg-gray-50 min-h-screen">
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
      />
      
      {/* En-tête avec navigation entre semaines */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <FaCalendarAlt className="text-blue-500" /> 
          Planning Hebdomadaire
        </h1>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={prevWeek} 
            className="p-2 bg-white border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
            title="Semaine précédente"
          >
            <ChevronLeft size={20} />
          </button>
          
          <button
            onClick={currentWeek}
            className="px-3 py-1 bg-white border border-gray-200 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors"
            title="Revenir à la semaine actuelle"
          >
            Aujourd'hui
          </button>
          
          <div className="px-3 py-1 font-semibold text-gray-800 bg-white border border-gray-200 rounded-lg shadow-sm">
            {format(currentWeekStart, "d MMM", { locale: fr })} - {format(addDays(currentWeekStart, 6), "d MMM yyyy", { locale: fr })}
          </div>
          
          <button 
            onClick={nextWeek} 
            className="p-2 bg-white border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
            title="Semaine suivante"
          >
            <ChevronRight size={20} />
          </button>
          
          <button 
            onClick={() => fetchTasks()} 
            disabled={refreshing}
            className={`p-2 bg-white border border-gray-200 text-blue-600 rounded-lg hover:bg-blue-50 transition-colors ${refreshing ? 'animate-spin' : ''}`}
            title="Actualiser"
          >
            <RefreshCcw size={20} />
          </button>
        </div>
      </div>
      
      {/* Statistiques des tâches */}
      <div className="bg-white rounded-lg shadow-sm p-4 mb-6 flex flex-wrap gap-4">
        <div className="flex items-center gap-3 bg-blue-50 px-4 py-2 rounded-lg">
          <FaTasks className="text-blue-600 text-xl" />
          <div>
            <div className="text-xs text-blue-600 font-medium">Total des tâches</div>
            <div className="text-xl font-bold text-gray-800">{taskStats.total}</div>
          </div>
        </div>
        
        <div className="flex items-center gap-3 bg-green-50 px-4 py-2 rounded-lg">
          <FaCheckCircle className="text-green-600 text-xl" />
          <div>
            <div className="text-xs text-green-600 font-medium">Tâches terminées</div>
            <div className="text-xl font-bold text-gray-800">
              {taskStats.completed} ({taskStats.total > 0 ? Math.round((taskStats.completed / taskStats.total) * 100) : 0}%)
            </div>
          </div>
        </div>
      </div>

      {/* Affichage d'erreur */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center">
          <FaExclamationTriangle className="mr-2" /> {error}
          <button 
            onClick={() => fetchTasks()} 
            className="ml-auto bg-red-100 text-red-800 px-3 py-1 rounded-md text-sm hover:bg-red-200 transition-colors"
          >
            Réessayer
          </button>
        </div>
      )}
      
      {/* Calendrier des tâches */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="bg-white rounded-xl shadow-lg overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700">
                {daysOfWeek.map(day => (
                  <th key={day.toString()} className={`p-4 text-left border-b ${isToday(day) ? 'bg-blue-50' : ''}`}>
                    <div className="font-semibold text-gray-900">
                      {format(day, "EEEE", { locale: fr })}
                    </div>
                    <div className={`text-sm ${isToday(day) ? 'text-blue-600 font-medium' : 'text-gray-500'}`}>
                      {format(day, "d MMMM", { locale: fr })}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {tasksByDay.map((day, index) => (
                  <td 
                    key={index} 
                    className={`p-4 border-r last:border-r-0 border-b align-top ${day.isToday ? 'bg-blue-50/30' : ''}`}
                    style={{ minHeight: '200px', height: '100%' }}
                  >
                    <AnimatePresence>
                      {day.tasks.length > 0 ? (
                        day.tasks.map((task, taskIndex) => {
                          const statusInfo = getTaskStatusInfo(task.status);
                          
                          return (
                            <motion.div
                              key={task.id || taskIndex}
                              variants={taskVariants}
                              initial="hidden"
                              animate="visible"
                              exit={{ opacity: 0, scale: 0.8 }}
                              transition={{ 
                                duration: 0.3, 
                                delay: taskIndex * 0.1 
                              }}
                              className="mb-3 p-3 rounded-lg border shadow-sm"
                              style={{ 
                                backgroundColor: statusInfo.color,
                                borderColor: statusInfo.textColor + '33' // Ajout d'une bordure avec opacité
                              }}
                            >
                              <div className="font-medium text-gray-900 mb-1 truncate">
                                {task.libelle}
                              </div>
                              
                              <div className="flex items-center justify-between">
                                {task.departement && (
                                  <div className="text-xs bg-white/60 px-2 py-1 rounded-md">
                                    {task.departement}
                                  </div>
                                )}
                                
                                <div 
                                  className="flex items-center text-xs font-medium px-2 py-1 rounded-full"
                                  style={{ color: statusInfo.textColor }}
                                >
                                  <statusInfo.icon className="mr-1" size={12} />
                                  {statusInfo.label}
                                </div>
                              </div>
                            </motion.div>
                          );
                        })
                      ) : (
                        <div className="h-24 flex items-center justify-center text-gray-400 text-sm italic">
                          {day.isToday ? "Aucune tâche aujourd'hui" : "Aucune tâche"}
                        </div>
                      )}
                    </AnimatePresence>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Légende des statuts */}
      <div className="mt-6 bg-white p-4 rounded-lg shadow-sm">
        <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
          <Info size={16} className="mr-2" /> Légende des statuts
        </h3>
        <div className="flex flex-wrap gap-4">
          {Object.entries(TASK_STATUSES).map(([key, { color, textColor, icon: Icon, label }]) => (
            <div 
              key={key} 
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg"
              style={{ backgroundColor: color }}
            >
              <Icon size={14} style={{ color: textColor }} />
              <span 
                className="text-sm font-medium" 
                style={{ color: textColor }}
              >
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
