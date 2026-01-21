'use client';

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, LineChart, Line, CartesianGrid, PieChart as RPieChart, Pie, Cell } from 'recharts';
import { toast } from 'sonner';

import {
  CheckCircle,
  Clock,
  AlertCircle,
  BarChart3,
  PieChart,
  ListTodo,
  Loader2,
  ClipboardList,
  Calendar,
  TrendingUp,
  ArrowUpRight,
  Filter,
  RefreshCcw,
  Settings,
  UserCircle
} from "lucide-react";

import { useRequireEmployee } from '@/app/hooks/useAuth';

// Animations
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      when: "beforeChildren",
      staggerChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: {
    y: 0,
    opacity: 1,
    transition: { type: "spring", stiffness: 100 }
  }
};

// Colors for charts
const COLORS = ['#4caf50', '#ff9800', '#f44336', '#2196f3'];
const PRIORITY_COLORS = {
  "Haute": "bg-red-100 text-red-800",
  "Moyenne": "bg-amber-100 text-amber-800",
  "Basse": "bg-green-100 text-green-800"
};

const STATUS_COLORS = {
  "in progress": "bg-blue-100 text-blue-800",
  "done": "bg-green-100 text-green-800",
  "pending": "bg-yellow-100 text-yellow-800",
  "canceled": "bg-red-100 text-red-800",
};

export default function EmployeeDashboard() {
  // Vérification de l'authentification
  const { isAuthenticated, isLoading: authLoading, userId: authUserId } = useRequireEmployee();

  // State
  const [loading, setLoading] = useState(true);
  const [onGoingTasks, setOnGoingTasks] = useState(0);
  const [completedTasks, setCompletedTasks] = useState(0);
  const [overdueTasks, setOverdueTasks] = useState(0);
  const [totalTasks, setTotalTasks] = useState(0);
  const [pendingTasks, setPendingTasks] = useState(0);
  const [taskList, setTaskList] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [taskView, setTaskView] = useState("all"); // all, active, completed
  const router = useRouter();

  // Initial state setup
  useEffect(() => {
    // No artificial delay needed, fetchData will handle the loading state
  }, []);

  // Data for charts
  const statusData = [
    { name: 'En retard', value: overdueTasks, color: '#f44336' },
    { name: 'En cours', value: onGoingTasks, color: '#2196f3' },
    { name: 'Terminés', value: completedTasks, color: '#4caf50' },
    { name: 'En attente', value: pendingTasks, color: '#ff9800' },
  ];

  const barChartData = statusData.map(item => ({
    status: item.name,
    total: item.value
  }));

  // Fetch data from APIs
  const fetchData = async () => {
    setRefreshing(true);

    // Utiliser l'userId de la session authentifiée
    const userId = authUserId;
    if (!userId) {
      if (!authLoading) {
        toast.error('Session invalide. Veuillez vous reconnecter.');
        router.push('/gesperf/login');
      }
      return;
    }

    try {
      const [
        progressRes,
        doneRes,
        lateRes,
        totalRes,
        pendingRes,
        tasksRes
      ] = await Promise.all([
        fetch('/gesperf/api/userSide/tasks/progress/' + userId).then(res => res.json()),
        fetch('/gesperf/api/userSide/tasks/done/' + userId).then(res => res.json()),
        fetch('/gesperf/api/userSide/tasks/late/' + userId).then(res => res.json()),
        fetch('/gesperf/api/userSide/tasks/list/' + userId).then(res => res.json()),
        fetch('/gesperf/api/userSide/tasks/pending/' + userId).then(res => res.json()),
        fetch('/gesperf/api/userSide/tasks/tasks/' + userId).then(res => res.json())
      ]);

      if (progressRes.data !== undefined) setOnGoingTasks(progressRes.data);
      if (doneRes.data !== undefined) setCompletedTasks(doneRes.data);
      if (lateRes.data !== undefined) setOverdueTasks(lateRes.data);
      if (totalRes.data !== undefined) setTotalTasks(totalRes.data);
      if (pendingRes.data !== undefined) setPendingTasks(pendingRes.data);
      if (tasksRes.data !== undefined) setTaskList(tasksRes.data);

      if (refreshing) {
        toast.success("Données actualisées");
      }
    } catch (error) {
      console.error(error);
      toast.error("Erreur lors de la récupération des données");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Initial data fetch
  useEffect(() => {
    if (!authLoading && authUserId) {
      fetchData();

      // Welcome toast on initial load
      const timer = setTimeout(() => {
        toast.success(<span>Hello !😉 <br />Nous sommes ravis de vous revoir</span>);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [authLoading, authUserId]);

  // Si l'authentification est en cours, afficher le loader
  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
          <p className="text-gray-600 font-medium">Vérification de l'authentification...</p>
        </motion.div>
      </div>
    );
  }

  // Filter tasks based on selected view
  const filteredTasks = taskList.filter(task => {
    if (taskView === "active") return task.status === "in progress";
    if (taskView === "completed") return task.status === "done";
    return true; // "all" view
  });

  // Task completion percentage
  const completionPercentage = totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
          <p className="text-gray-600 font-medium">Chargement du tableau de bord...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-100'>

      {/* Main Content */}
      <div className='flex flex-col'>
        {/* Header */}
        <header className='bg-white shadow-md'>
          <div className='max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8 flex justify-between items-center'>
            <div>
              <h1 className='text-2xl font-bold text-gray-900'>Tableau de bord</h1>
              <p className='text-sm text-gray-500 mt-1'>
                Vue d'ensemble de vos tâches et statistiques
              </p>
            </div>

            <div className='flex items-center space-x-4'>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={fetchData}
                disabled={refreshing}
                className='px-4 py-2 bg-blue-50 text-blue-600 rounded-lg flex items-center space-x-2 hover:bg-blue-100 transition-colors disabled:opacity-50'
              >
                <RefreshCcw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Actualisation...' : 'Actualiser'}</span>
              </motion.button>

              <Link href="/employees/params">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className='p-2 bg-gray-50 text-gray-600 rounded-lg hover:bg-gray-100 transition-colors'
                  title="Paramètres"
                >
                  <Settings className="h-5 w-5" />
                </motion.button>
              </Link>

              <div className='flex items-center space-x-2 bg-blue-50 px-3 py-2 rounded-full'>
                <UserCircle className='h-5 w-5 text-blue-600' />
                <span className='text-blue-700 font-medium'>Employé</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Section */}
        <motion.main
          variants={containerVariants}
          initial='hidden'
          animate='visible'
          className='py-6 px-4 sm:px-6 lg:px-8'
        >
          {/* Performance Overview Card */}
          <motion.div
            variants={itemVariants}
            className='bg-white rounded-xl shadow-lg p-6 mb-8 border border-gray-100'
          >
            <div className='flex flex-col md:flex-row justify-between items-start md:items-center mb-6'>
              <div>
                <h2 className='text-xl font-bold text-gray-800 flex items-center'>
                  <TrendingUp className='mr-2 h-5 w-5 text-blue-600' />
                  Performance générale
                </h2>
                <p className='text-gray-500 mt-1'>Vue d'ensemble de la progression de vos tâches</p>
              </div>

              <div className='mt-4 md:mt-0 flex items-center bg-green-50 px-3 py-1.5 rounded-full'>
                <ArrowUpRight className='h-4 w-4 text-green-600 mr-1' />
                <span className='text-green-700 font-medium'>
                  {completionPercentage}% de tâches accomplies
                </span>
              </div>
            </div>

            {/* Stats Cards */}
            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6'>
              <motion.div
                variants={itemVariants}
                whileHover={{ scale: 1.03, y: -5 }}
                className='bg-blue-50 p-6 rounded-xl border border-blue-100 shadow-sm'
              >
                <div className='flex items-center justify-between'>
                  <div>
                    <p className='text-sm text-blue-700 font-medium'>Tâches en cours</p>
                    <h3 className='text-3xl font-bold text-blue-800 mt-2'>{onGoingTasks}</h3>
                  </div>
                  <div className='bg-blue-100 p-3 rounded-full'>
                    <Clock className='h-8 w-8 text-blue-600' aria-hidden='true' />
                  </div>
                </div>
              </motion.div>

              <motion.div
                variants={itemVariants}
                whileHover={{ scale: 1.03, y: -5 }}
                className='bg-green-50 p-6 rounded-xl border border-green-100 shadow-sm'
              >
                <div className='flex items-center justify-between'>
                  <div>
                    <p className='text-sm text-green-700 font-medium'>Tâches terminées</p>
                    <h3 className='text-3xl font-bold text-green-800 mt-2'>{completedTasks}</h3>
                  </div>
                  <div className='bg-green-100 p-3 rounded-full'>
                    <CheckCircle className='h-8 w-8 text-green-600' aria-hidden='true' />
                  </div>
                </div>
              </motion.div>

              <motion.div
                variants={itemVariants}
                whileHover={{ scale: 1.03, y: -5 }}
                className='bg-red-50 p-6 rounded-xl border border-red-100 shadow-sm'
              >
                <div className='flex items-center justify-between'>
                  <div>
                    <p className='text-sm text-red-700 font-medium'>Tâches en retard</p>
                    <h3 className='text-3xl font-bold text-red-800 mt-2'>{overdueTasks}</h3>
                  </div>
                  <div className='bg-red-100 p-3 rounded-full'>
                    <AlertCircle className='h-8 w-8 text-red-600' aria-hidden='true' />
                  </div>
                </div>
              </motion.div>

              <motion.div
                variants={itemVariants}
                whileHover={{ scale: 1.03, y: -5 }}
                className='bg-purple-50 p-6 rounded-xl border border-purple-100 shadow-sm'
              >
                <div className='flex items-center justify-between'>
                  <div>
                    <p className='text-sm text-purple-700 font-medium'>Total des tâches</p>
                    <h3 className='text-3xl font-bold text-purple-800 mt-2'>{totalTasks}</h3>
                  </div>
                  <div className='bg-purple-100 p-3 rounded-full'>
                    <ListTodo className='h-8 w-8 text-purple-600' aria-hidden='true' />
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Charts Section */}
          <div className='grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8'>
            {/* Bar Chart */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.01 }}
              className='lg:col-span-2 bg-white p-6 rounded-xl shadow-lg border border-gray-100'
            >
              <div className='mb-4 flex justify-between items-center'>
                <h3 className='text-lg font-bold text-gray-800 flex items-center gap-2'>
                  <BarChart3 className='h-5 w-5 text-blue-600' />
                  Répartition des tâches par statut
                </h3>
              </div>
              <ResponsiveContainer width='100%' height={300}>
                <BarChart data={barChartData}>
                  <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
                  <XAxis dataKey='status' tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                  />
                  <Legend />
                  <Bar dataKey='total' radius={[4, 4, 0, 0]} barSize={40}>
                    {barChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={statusData[index].color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Pie Chart */}
            <motion.div
              variants={itemVariants}
              whileHover={{ scale: 1.01 }}
              className='bg-white p-6 rounded-xl shadow-lg border border-gray-100'
            >
              <div className='mb-4'>
                <h3 className='text-lg font-bold text-gray-800 flex items-center gap-2'>
                  <PieChart className='h-5 w-5 text-blue-600' />
                  Distribution des tâches
                </h3>
              </div>
              <ResponsiveContainer width='100%' height={300}>
                <RPieChart>
                  <Pie
                    data={statusData}
                    cx='50%'
                    cy='50%'
                    outerRadius={80}
                    fill='#8884d8'
                    dataKey='value'
                    nameKey='name'
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    labelLine={false}
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value} tâches`, 'Quantité']}
                    contentStyle={{
                      backgroundColor: '#fff',
                      borderRadius: '6px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                  />
                </RPieChart>
              </ResponsiveContainer>
            </motion.div>
          </div>

          {/* Task List Section */}
          <motion.div
            variants={itemVariants}
            className='bg-white rounded-xl shadow-lg p-6 border border-gray-100'
          >
            <div className='flex flex-col md:flex-row justify-between items-start md:items-center mb-6'>
              <div>
                <h3 className='text-lg font-bold text-gray-800 flex items-center gap-2'>
                  <ClipboardList className='h-5 w-5 text-blue-600' />
                  Liste des tâches
                </h3>
                <p className='text-gray-500 mt-1'>
                  {filteredTasks.length} tâche{filteredTasks.length !== 1 ? 's' : ''} affichée
                  {filteredTasks.length !== 1 ? 's' : ''}
                </p>
              </div>

              {/* Task Filter */}
              <div className='mt-4 md:mt-0 flex items-center space-x-2'>
                <Filter className='h-4 w-4 text-gray-500' />
                <select
                  value={taskView}
                  onChange={(e) => setTaskView(e.target.value)}
                  className='bg-gray-50 border border-gray-300 text-gray-700 rounded-md px-3 py-1.5 focus:ring-blue-500 focus:border-blue-500'
                >
                  <option value='all'>Toutes les tâches</option>
                  <option value='active'>En cours</option>
                  <option value='completed'>Terminées</option>
                </select>
              </div>
            </div>

            <div className='overflow-x-auto'>
              <AnimatePresence>
                {filteredTasks.length > 0 ? (
                  <table className='min-w-full divide-y divide-gray-200'>
                    <thead>
                      <tr>
                        <th className='px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider rounded-tl-lg'>
                          Tâche
                        </th>
                        <th className='px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                          Statut
                        </th>
                        <th className='px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                          Date de début
                        </th>
                        <th className='px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider'>
                          Échéance
                        </th>
                        <th className='px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider rounded-tr-lg'>
                          Priorité
                        </th>
                      </tr>
                    </thead>
                    <tbody className='bg-white divide-y divide-gray-200'>
                      {filteredTasks.map((task, index) => (
                        <motion.tr
                          key={task.id_tache || index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ delay: index * 0.05 }}
                          className='hover:bg-gray-50 transition-colors'
                        >
                          <td className='px-4 py-3 whitespace-nowrap'>
                            <div className='flex items-center'>
                              <div className='ml-2'>
                                <div className='text-sm font-medium text-gray-900'>
                                  {task.libelle || 'Sans titre'}
                                </div>
                                {task.description && (
                                  <div className='text-xs text-gray-500 max-w-xs truncate'>
                                    {task.description}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className='px-4 py-3 whitespace-nowrap'>
                            <span
                              className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${STATUS_COLORS[task.status] || 'bg-gray-100 text-gray-800'}`}
                            >
                              {task.status === "in progress" ? "En cours" :
                                task.status === "done" ? "Terminée" :
                                  task.status === "pending" ? "En attente" :
                                    task.status === "canceled" ? "Annulée" : task.status}
                            </span>
                          </td>
                          <td className='px-4 py-3 whitespace-nowrap text-sm text-gray-700'>
                            <div className='flex items-center'>
                              <Calendar className='h-3.5 w-3.5 mr-1.5 text-gray-400' />
                              {task.datedebut}
                            </div>
                          </td>
                          <td className='px-4 py-3 whitespace-nowrap text-sm text-gray-700'>
                            <div className='flex items-center'>
                              <Calendar className='h-3.5 w-3.5 mr-1.5 text-gray-400' />
                              {task.echeance}
                            </div>
                          </td>
                          <td className='px-4 py-3 whitespace-nowrap'>
                            <span
                              className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${PRIORITY_COLORS[task.priorite] || 'bg-gray-100 text-gray-800'}`}
                            >
                              {task.priorite || 'Non définie'}
                            </span>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className='py-10 text-center'
                  >
                    <div className='inline-flex bg-gray-50 p-4 rounded-full mb-4'>
                      <ClipboardList className='h-8 w-8 text-gray-400' />
                    </div>
                    <h3 className='text-lg font-medium text-gray-900'>Aucune tâche trouvée</h3>
                    <p className='mt-2 text-sm text-gray-500 max-w-sm mx-auto'>
                      {taskView === 'all'
                        ? "Vous n'avez aucune tâche assignée pour le moment."
                        : `Vous n'avez aucune tâche ${taskView === 'active' ? 'en cours' : 'terminée'} actuellement.`}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.main>
      </div>
    </div>
  );
}
