"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts";
import {
  Users,
  CheckCircle,
  Clock,
  Briefcase,
  TrendingUp,
  Activity,
  Calendar,
  Loader2
} from "lucide-react";

import { useRequireAdmin } from '@/app/hooks/useAuth';


export default function Dashboard() {
  // Vérification de l'authentification
  const { isAuthenticated, isLoading: authLoading } = useRequireAdmin();

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([
    { title: "Total Employés", value: 0, icon: Users, color: "from-blue-500 to-blue-600", lightColor: "bg-blue-50 text-blue-600" },
    { title: "Utilisateurs en ligne", value: 0, icon: Activity, color: "from-emerald-500 to-emerald-600", lightColor: "bg-emerald-50 text-emerald-600" },
    { title: "Tâches assignées", value: 0, icon: Briefcase, color: "from-violet-500 to-violet-600", lightColor: "bg-violet-50 text-violet-600" },
    { title: "Projets terminés", value: 0, icon: CheckCircle, color: "from-amber-500 to-amber-600", lightColor: "bg-amber-50 text-amber-600" },
  ]);
  const [projectData, setProjectData] = useState([]);
  const [workloadData, setWorkloadData] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [activeUsersRes, assignedTasksRes, completedProjectsRes, totalHoursRes, projectStatusRes, workloadEvolutionRes] =
          await Promise.all([
            fetch("/gesperf/api/dashboardAdmin/empActif").then((res) => res.json()),
            fetch("/gesperf/api/dashboardAdmin/astask").then((res) => res.json()),
            fetch("/gesperf/api/dashboardAdmin/endProjects").then((res) => res.json()),
            fetch("/gesperf/api/dashboardAdmin/workh").then((res) => res.json()),
            fetch("/gesperf/api/dashboardAdmin/pstatus").then((res) => res.json()),
            fetch("/gesperf/api/dashboardAdmin/workload").then((res) => res.json()),
          ]);

        // Update stats
        setStats([
          { title: "Total Employés", value: activeUsersRes.activeUsers, icon: Users, color: "from-blue-500 to-blue-600", lightColor: "bg-blue-50 text-blue-600" },
          { title: "Utilisateurs en ligne", value: activeUsersRes.onlineUsers, icon: Activity, color: "from-emerald-500 to-emerald-600", lightColor: "bg-emerald-50 text-emerald-600" },
          { title: "Tâches assignées", value: assignedTasksRes.assignedTasks, icon: Briefcase, color: "from-violet-500 to-violet-600", lightColor: "bg-violet-50 text-violet-600" },
          { title: "Projets terminés", value: completedProjectsRes.completedProjects, icon: CheckCircle, color: "from-amber-500 to-amber-600", lightColor: "bg-amber-50 text-amber-600" },
        ]);

        // Transform project status data
        const transformedProjectData = [
          { name: "Terminé", value: projectStatusRes.projectStatus.filter(p => p.status === "done").length, fill: "#10b981" },
          { name: "En cours", value: projectStatusRes.projectStatus.filter(p => p.status === "in progress").length, fill: "#3b82f6" },
          { name: "Attente", value: projectStatusRes.projectStatus.filter(p => p.status === "pending").length, fill: "#f59e0b" },
        ];
        setProjectData(transformedProjectData);

        // Transform workload data
        const transformedWorkloadData = workloadEvolutionRes.workloadEvolution.map(item => ({
          name: item.day.trim(),
          Tâches: item.tasks,
          Complétées: item.completed
        }));
        setWorkloadData(transformedWorkloadData);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
          <p className="text-gray-500 font-medium">Chargement du tableau de bord...</p>
        </div>
      </div>
    );
  }

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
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

  return (
    <div className="flex-1 bg-gray-50/50 min-h-screen p-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-end"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Tableau de Bord</h1>
          <p className="text-gray-500 mt-1">Vue d'overview de l'activité et des performances</p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-100 text-sm font-medium text-gray-600">
          <Calendar size={16} />
          {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </motion.div>

      {/* KPI Cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={index}
            variants={itemVariants}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="group relative bg-white p-6 rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
          >
            <div className="relative z-10 flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">{stat.title}</p>
                <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{stat.value}</h3>
              </div>
              <div className={`p-3 rounded-xl ${stat.lightColor} group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon size={24} />
              </div>
            </div>
            {/* Decorative gradient blob */}
            <div className={`absolute -bottom-4 -right-4 w-24 h-24 bg-gradient-to-br ${stat.color} opacity-5 rounded-full blur-xl group-hover:opacity-10 transition-opacity`} />
          </motion.div>
        ))}
      </motion.div>

      {/* Charts Section */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 lg:grid-cols-2 gap-8"
      >
        {/* Project Status Chart */}
        <motion.div
          variants={itemVariants}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-gray-900">État des Projets</h3>
              <p className="text-sm text-gray-500">Répartition par statut</p>
            </div>
            <Activity className="text-blue-500" size={20} />
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ border: 'none', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Workload Evolution Chart */}
        <motion.div
          variants={itemVariants}
          className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-gray-900">Évolution de la Charge</h3>
              <p className="text-sm text-gray-500">Tâches hebdomadaires</p>
            </div>
            <TrendingUp className="text-violet-500" size={20} />
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={workloadData}>
                <defs>
                  <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8884d8" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#82ca9d" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{ border: 'none', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
                />
                <Area type="monotone" dataKey="Tâches" stroke="#8884d8" strokeWidth={2} fillOpacity={1} fill="url(#colorTasks)" />
                <Area type="monotone" dataKey="Complétées" stroke="#82ca9d" strokeWidth={2} fillOpacity={1} fill="url(#colorCompleted)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}