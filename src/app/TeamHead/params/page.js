'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
    User,
    Mail,
    Shield,
    Calendar,
    Loader2,
    CheckCircle,
    Save,
    Edit,
    X,
    CheckCircle2,
    Clock,
    ChevronRight,
    AlertCircle,
    Lock,
    LogOut,
    Cog,
    Building,
    Bell,
    Activity
} from 'lucide-react';
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Animations pour les transitions des composants
const pageVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
};

const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5 }
    }
};

const buttonVariants = {
    hover: { scale: 1.05 },
    tap: { scale: 0.95 }
};

export default function ProfilePage() {
    const router = useRouter();

    // États pour la gestion des données et des actions
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState({
        nom_complet: 'John Doe',  // Valeurs par défaut pour test
        mail: 'john@example.com',
        created_at: new Date().toISOString(),
        role: 'utilisateur'
    });
    const [lastLogin, setLastLogin] = useState(new Date().toISOString()); // Date factice pour test
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [formErrors, setFormErrors] = useState({});
    const [savingChanges, setSavingChanges] = useState(false);
    const [statistics, setStatistics] = useState({
        onGoingTasks: 3,  // Valeurs par défaut pour test
        completedTasks: 8,
        loading: false
    });

    // Vérification de l'authentification et chargement des données
    useEffect(() => {
        const userId = localStorage.getItem("userId");

        // Si pas d'userId, afficher les données de test après un court délai
        if (!userId) {
            const timer = setTimeout(() => {
                setLoading(false);
                // Mode démo avec données factices
                toast.info("Mode démo actif avec données factices", {
                    position: "bottom-center",
                    autoClose: 3000
                });
            }, 1000);

            return () => clearTimeout(timer);
        }

        // Sinon, charger les données réelles de l'utilisateur
        const loadUserData = async () => {
            try {
                await fetchUserData(userId);
                await fetchLastLogin(userId);
                await fetchTaskStatistics(userId);
            } catch (error) {
                console.error("Erreur lors du chargement des données:", error);
                toast.error("Impossible de charger certaines données du profil");
            } finally {
                setLoading(false);
            }
        };

        loadUserData();
    }, []);

    // Formater les dates
    const formatDateTime = (timestamp) => {
        if (!timestamp) return { date: 'N/A', time: 'N/A' };

        const dateObj = new Date(timestamp);

        return {
            date: dateObj.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
            time: dateObj.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
        };
    };

    // Récupérer les données de l'utilisateur
    const fetchUserData = async (userId) => {
        try {
            const response = await fetch(`/gesperf/api/profile/${userId}`);
            if (!response.ok) {
                throw new Error('Erreur lors de la récupération des informations du profil');
            }

            const userData = await response.json();
            // Gestion robuste : certaines API retournent { data: ... } d'autres directement l'objet
            const userPayload = userData.data || userData;

            // Fetch performance data to get the score
            let performanceScore = 0;
            let performanceDetails = null;
            try {
                const perfResponse = await fetch(`/gesperf/api/performance/stats/user/${userId}`);
                if (perfResponse.ok) {
                    const perfData = await perfResponse.json();
                    performanceScore = perfData.score || 0;
                    performanceDetails = perfData;
                }
            } catch (e) {
                console.error("Error fetching performance score", e);
            }

            if (userPayload) {
                setUser({ ...userPayload, score: performanceScore, performance: performanceDetails });

                // Initialiser le formulaire avec les données actuelles
                setFormData(prev => ({
                    ...prev,
                    email: userPayload.mail || ''
                }));
            }

        } catch (error) {
            console.error("Erreur lors du chargement du profil:", error);
            throw error; // Propager l'erreur pour la gestion centralisée
        }
    };

    // Récupérer la dernière connexion
    const fetchLastLogin = async (userId) => {
        try {
            const response = await fetch(`/gesperf/api/logs/${userId}`);
            if (!response.ok) {
                throw new Error('Erreur lors de la récupération des informations de connexion');
            }
            const data = await response.json();
            // L'API peut retourner { data: "..." } ou directement "..."
            setLastLogin(data.data || data);
        } catch (error) {
            console.error("Erreur lors du chargement de l'historique de connexion:", error);
            // On ne fait pas remonter cette erreur car c'est une fonctionnalité secondaire
        }
    };

    // Récupérer les statistiques des tâches
    const fetchTaskStatistics = async (userId) => {
        setStatistics(prev => ({ ...prev, loading: true }));

        try {
            // Récupération des tâches terminées
            const completedResponse = await fetch(`/gesperf/api/userSide/tasks/done/${userId}`);
            if (!completedResponse.ok) throw new Error('Erreur lors de la récupération des tâches terminées');
            const completedJson = await completedResponse.json();
            // Gestion de formats variés (array direct, {data: array}, {data: count}, etc.)
            const completedVal = completedJson.data !== undefined ? completedJson.data : completedJson;
            const completedCount = Array.isArray(completedVal) ? completedVal.length : (typeof completedVal === 'number' ? completedVal : 0);

            // Récupération des tâches en cours
            const ongoingResponse = await fetch(`/gesperf/api/userSide/tasks/progress/${userId}`);
            if (!ongoingResponse.ok) throw new Error('Erreur lors de la récupération des tâches en cours');
            const ongoingJson = await ongoingResponse.json();
            const ongoingVal = ongoingJson.data !== undefined ? ongoingJson.data : ongoingJson;
            const ongoingCount = Array.isArray(ongoingVal) ? ongoingVal.length : (typeof ongoingVal === 'number' ? ongoingVal : 0);

            setStatistics({
                completedTasks: completedCount,
                onGoingTasks: ongoingCount,
                loading: false
            });

        } catch (error) {
            console.error("Erreur lors du chargement des statistiques:", error);
            setStatistics(prev => ({
                ...prev,
                loading: false,
                error: "Impossible de charger les statistiques"
            }));
        }
    };

    // Validation du formulaire
    const validateForm = () => {
        const errors = {};

        // Validation de l'email
        if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
            errors.email = "Format d'email invalide";
        }

        // Validation du mot de passe (uniquement si un nouveau mot de passe est fourni)
        if (formData.password) {
            if (formData.password.length < 8) {
                errors.password = "Le mot de passe doit contenir au moins 8 caractères";
            }

            if (formData.password !== formData.confirmPassword) {
                errors.confirmPassword = "Les mots de passe ne correspondent pas";
            }
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Gérer l'édition du profil
    const handleEdit = () => {
        setIsEditing(true);
        setFormData({
            email: user.mail || '',
            password: '',
            confirmPassword: ''
        });
        setFormErrors({});
    };

    // Gérer les changements dans le formulaire
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Supprimer l'erreur pour ce champ s'il existe
        if (formErrors[name]) {
            setFormErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    // Gérer l'annulation de l'édition
    const handleCancel = () => {
        setIsEditing(false);
        setFormErrors({});
    };

    // Gérer la sauvegarde des modifications du profil
    const handleSave = async () => {
        if (!validateForm()) return;

        const userId = localStorage.getItem('userId');
        setSavingChanges(true);

        try {
            // Si en mode démo sans userId, simuler une actualisation
            if (!userId) {
                await new Promise(resolve => setTimeout(resolve, 1000));
                setUser(prev => ({ ...prev, mail: formData.email }));
                setIsEditing(false);
                toast.success('Profil mis à jour avec succès (mode démo)');
                setSavingChanges(false);
                return;
            }

            const response = await fetch(`/gesperf/api/profile/update/${userId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password || undefined,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Erreur lors de la mise à jour du profil');
            }

            // Mettre à jour les données locales de l'utilisateur
            setUser(prevUser => ({
                ...prevUser,
                mail: formData.email,
            }));

            setIsEditing(false);
            toast.success('Profil mis à jour avec succès');

        } catch (error) {
            toast.error(error.message || "Échec de la mise à jour du profil");
        } finally {
            setSavingChanges(false);
        }
    };

    // Gérer la déconnexion
    const handleLogout = () => {
        localStorage.removeItem('userId');
        localStorage.removeItem('userRole');
        toast.success('Vous avez été déconnecté');
        router.push('/gesperf/login');
    };

    // Affichage pendant le chargement
    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen bg-gradient-to-b from-blue-50 to-white">
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                    className="flex flex-col items-center gap-4 p-8 bg-white rounded-2xl shadow-lg"
                >
                    <div className="relative">
                        <Loader2 className="w-16 h-16 text-blue-600 animate-spin" />
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: [0, 1, 0] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            className="absolute inset-0 border-4 border-blue-200 rounded-full"
                        />
                    </div>
                    <p className="text-lg font-medium text-gray-700">Chargement du profil...</p>
                </motion.div>
            </div>
        );
    }

    const { date: createdDate, time: createdTime } = formatDateTime(user?.created_at);
    const { date: loginDate, time: loginTime } = formatDateTime(lastLogin);

    // Calcul du taux de complétion pour les visuels
    const completionRate = statistics.completedTasks + statistics.onGoingTasks > 0
        ? Math.round((statistics.completedTasks / (statistics.completedTasks + statistics.onGoingTasks)) * 100)
        : 0;

    return (
        <motion.div
            variants={pageVariants}
            initial="hidden"
            animate="visible"
            className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100"
        >
            <ToastContainer
                position="top-right"
                autoClose={4000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                pauseOnHover
            />

            {/* Header */}
            <header className="bg-white shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
                                <User className="w-6 h-6 mr-2 text-blue-600" />
                                Mon Profil
                            </h1>
                            <p className="mt-1 text-gray-600">Gérez vos informations personnelles</p>
                        </div>

                        <motion.button
                            variants={buttonVariants}
                            whileHover="hover"
                            whileTap="tap"
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-sm transition-colors"
                        >
                            <LogOut className="w-4 h-4" />
                            <span>Déconnexion</span>
                        </motion.button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Colonne principale */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Informations personnelles */}
                        <motion.section
                            variants={cardVariants}
                            className="bg-white rounded-2xl shadow-md overflow-hidden"
                        >
                            <div className="border-b border-gray-200 px-6 py-5 flex justify-between items-center bg-gradient-to-r from-blue-50 to-white">
                                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                                    <User className="w-5 h-5 mr-2 text-blue-600" />
                                    Informations personnelles
                                </h2>

                                {!isEditing ? (
                                    <motion.button
                                        variants={buttonVariants}
                                        whileHover="hover"
                                        whileTap="tap"
                                        onClick={handleEdit}
                                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg flex items-center transition-colors"
                                    >
                                        <Edit className="w-4 h-4 mr-2" />
                                        Modifier
                                    </motion.button>
                                ) : (
                                    <motion.button
                                        variants={buttonVariants}
                                        whileHover="hover"
                                        whileTap="tap"
                                        onClick={handleCancel}
                                        className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium rounded-lg flex items-center transition-colors"
                                    >
                                        <X className="w-4 h-4 mr-2" />
                                        Annuler
                                    </motion.button>
                                )}
                            </div>

                            <div className="p-6">
                                <AnimatePresence mode="wait">
                                    {isEditing ? (
                                        <motion.div
                                            key="edit-form"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.2 }}
                                            className="space-y-5"
                                        >
                                            {/* Email */}
                                            <div>
                                                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
                                                    Adresse email
                                                </label>
                                                <div className="relative">
                                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                        <Mail className="h-5 w-5 text-gray-400" />
                                                    </div>
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        id="email"
                                                        value={formData.email}
                                                        onChange={handleInputChange}
                                                        className={`block w-full pl-10 pr-3 py-2.5 rounded-lg focus:ring-2 focus:outline-none sm:text-sm ${formErrors.email
                                                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                                                            : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                                                            }`}
                                                    />
                                                </div>
                                                {formErrors.email && (
                                                    <motion.p
                                                        initial={{ opacity: 0 }}
                                                        animate={{ opacity: 1 }}
                                                        className="mt-1.5 text-sm text-red-600 flex items-center"
                                                    >
                                                        <AlertCircle className="h-4 w-4 mr-1.5" />
                                                        {formErrors.email}
                                                    </motion.p>
                                                )}
                                            </div>

                                            {/* Mot de passe */}
                                            <div>
                                                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
                                                    Nouveau mot de passe (laisser vide pour ne pas changer)
                                                </label>
                                                <div className="relative">
                                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                        <Lock className="h-5 w-5 text-gray-400" />
                                                    </div>
                                                    <input
                                                        type="password"
                                                        name="password"
                                                        id="password"
                                                        value={formData.password}
                                                        onChange={handleInputChange}
                                                        className={`block w-full pl-10 pr-3 py-2.5 rounded-lg focus:ring-2 focus:outline-none sm:text-sm ${formErrors.password
                                                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                                                            : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                                                            }`}
                                                        placeholder="Minimum 8 caractères"
                                                    />
                                                </div>
                                                {formErrors.password && (
                                                    <motion.p
                                                        initial={{ opacity: 0 }}
                                                        animate={{ opacity: 1 }}
                                                        className="mt-1.5 text-sm text-red-600 flex items-center"
                                                    >
                                                        <AlertCircle className="h-4 w-4 mr-1.5" />
                                                        {formErrors.password}
                                                    </motion.p>
                                                )}
                                            </div>

                                            {/* Confirmation de mot de passe */}
                                            <div className={formData.password ? "block" : "hidden"}>
                                                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1.5">
                                                    Confirmer le nouveau mot de passe
                                                </label>
                                                <div className="relative">
                                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                                        <Shield className="h-5 w-5 text-gray-400" />
                                                    </div>
                                                    <input
                                                        type="password"
                                                        name="confirmPassword"
                                                        id="confirmPassword"
                                                        value={formData.confirmPassword}
                                                        onChange={handleInputChange}
                                                        className={`block w-full pl-10 pr-3 py-2.5 rounded-lg focus:ring-2 focus:outline-none sm:text-sm ${formErrors.confirmPassword
                                                            ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                                                            : 'border-gray-300 focus:border-blue-500 focus:ring-blue-500'
                                                            }`}
                                                        placeholder="Identique au mot de passe"
                                                    />
                                                </div>
                                                {formErrors.confirmPassword && (
                                                    <motion.p
                                                        initial={{ opacity: 0 }}
                                                        animate={{ opacity: 1 }}
                                                        className="mt-1.5 text-sm text-red-600 flex items-center"
                                                    >
                                                        <AlertCircle className="h-4 w-4 mr-1.5" />
                                                        {formErrors.confirmPassword}
                                                    </motion.p>
                                                )}
                                            </div>

                                            {/* Bouton de sauvegarde */}
                                            <div className="pt-4">
                                                <motion.button
                                                    variants={buttonVariants}
                                                    whileHover={!savingChanges && Object.keys(formErrors).length === 0 ? "hover" : ""}
                                                    whileTap={!savingChanges && Object.keys(formErrors).length === 0 ? "tap" : ""}
                                                    onClick={handleSave}
                                                    disabled={savingChanges || Object.keys(formErrors).length > 0}
                                                    className={`w-full sm:w-auto px-5 py-2.5 rounded-lg flex items-center justify-center ${savingChanges || Object.keys(formErrors).length > 0
                                                        ? 'bg-blue-400 cursor-not-allowed'
                                                        : 'bg-blue-600 hover:bg-blue-700'
                                                        } text-white shadow-sm transition-colors`}
                                                >
                                                    {savingChanges ? (
                                                        <>
                                                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                                            Enregistrement...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Save className="w-5 h-5 mr-2" />
                                                            Enregistrer les modifications
                                                        </>
                                                    )}
                                                </motion.button>
                                            </div>
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="profile-info"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            transition={{ duration: 0.2 }}
                                            className="space-y-6"
                                        >
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                {/* Informations de base */}
                                                <div className="space-y-5">
                                                    <div className="flex items-start">
                                                        <User className="w-5 h-5 mt-0.5 mr-3.5 text-blue-500" />
                                                        <div>
                                                            <h3 className="text-sm font-medium text-gray-500">Nom complet</h3>
                                                            <p className="text-base font-semibold text-gray-900 mt-1">{user.nom_complet || 'Non défini'}</p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-start">
                                                        <Mail className="w-5 h-5 mt-0.5 mr-3.5 text-blue-500" />
                                                        <div>
                                                            <h3 className="text-sm font-medium text-gray-500">Email</h3>
                                                            <p className="text-base font-semibold text-gray-900 mt-1">{user.mail || 'Non défini'}</p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-start">
                                                        <Shield className="w-5 h-5 mt-0.5 mr-3.5 text-blue-500" />
                                                        <div>
                                                            <h3 className="text-sm font-medium text-gray-500">Rôle</h3>
                                                            <div className="mt-1 flex items-center">
                                                                <span className="px-2.5 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full capitalize">
                                                                    {user.role || 'Utilisateur'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Informations temporelles */}
                                                <div className="space-y-5">
                                                    <div className="flex items-start">
                                                        <Calendar className="w-5 h-5 mt-0.5 mr-3.5 text-blue-500" />
                                                        <div>
                                                            <h3 className="text-sm font-medium text-gray-500">Membre depuis</h3>
                                                            <p className="text-base font-semibold text-gray-900 mt-1">
                                                                {createdDate} <span className="text-sm text-gray-500">à {createdTime}</span>
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-start">
                                                        <Clock className="w-5 h-5 mt-0.5 mr-3.5 text-blue-500" />
                                                        <div>
                                                            <h3 className="text-sm font-medium text-gray-500">Dernière connexion</h3>
                                                            <p className="text-base font-semibold text-gray-900 mt-1">
                                                                {loginDate !== 'N/A' ? (
                                                                    <>
                                                                        {loginDate} <span className="text-sm text-gray-500">à {loginTime}</span>
                                                                    </>
                                                                ) : (
                                                                    'Information non disponible'
                                                                )}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.section>

                        {/* Performance Score Section */}
                        <motion.section
                            variants={cardVariants}
                            className="bg-white rounded-2xl shadow-md overflow-hidden"
                        >
                            <div className="border-b border-gray-200 px-6 py-5 bg-gradient-to-r from-indigo-50 to-white">
                                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                                    <Activity className="w-5 h-5 mr-2 text-indigo-600" />
                                    Performance Globale
                                </h2>
                            </div>
                            <div className="p-6">
                                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                                    {/* Score Circle */}
                                    <div className="relative w-32 h-32 flex items-center justify-center">
                                        <svg className="w-full h-full transform -rotate-90">
                                            <circle cx="64" cy="64" r="60" stroke="#E5E7EB" strokeWidth="8" fill="transparent" />
                                            <circle
                                                cx="64" cy="64" r="60"
                                                stroke={user.score >= 80 ? "#10B981" : user.score >= 50 ? "#F59E0B" : "#EF4444"}
                                                strokeWidth="8"
                                                fill="transparent"
                                                strokeDasharray={2 * Math.PI * 60}
                                                strokeDashoffset={2 * Math.PI * 60 * (1 - (user.score || 0) / 100)}
                                                className="transition-all duration-1000 ease-out"
                                            />
                                        </svg>
                                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                                            <span className={`text-3xl font-bold ${user.score >= 80 ? "text-green-600" : user.score >= 50 ? "text-amber-600" : "text-red-600"}`}>
                                                {user.score || 0}%
                                            </span>
                                            <span className="text-xs text-gray-500 uppercase font-medium mt-1">Score</span>
                                        </div>
                                    </div>

                                    {/* Details Grid */}
                                    <div className="grid grid-cols-2 gap-4 w-full">
                                        <div className="bg-gray-50 border border-gray-100 p-3 rounded-lg text-center">
                                            <span className="block text-2xl font-bold text-gray-800">{user.performance?.absences || 0}</span>
                                            <span className="text-xs text-gray-500 font-medium">Absences (j)</span>
                                        </div>
                                        <div className="bg-gray-50 border border-gray-100 p-3 rounded-lg text-center">
                                            <span className="block text-2xl font-bold text-gray-800">{user.performance?.retards || 0}</span>
                                            <span className="text-xs text-gray-500 font-medium">Retards (min)</span>
                                        </div>
                                        <div className="bg-gray-50 border border-gray-100 p-3 rounded-lg text-center">
                                            <span className="block text-2xl font-bold text-gray-800">
                                                {user.performance?.tasks?.completed || 0} <span className="text-gray-400 text-sm">/ {user.performance?.tasks?.total || 0}</span>
                                            </span>
                                            <span className="text-xs text-gray-500 font-medium">Tâches (Fait/Total)</span>
                                        </div>
                                        <div className="bg-gray-50 border border-gray-100 p-3 rounded-lg text-center">
                                            <span className="block text-2xl font-bold text-gray-800">{user.performance?.reports || 0}</span>
                                            <span className="text-xs text-gray-500 font-medium">Rapports</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.section>

                        {/* Statistiques */}
                        <motion.section
                            variants={cardVariants}
                            className="bg-white rounded-2xl shadow-md overflow-hidden"
                        >
                            <div className="border-b border-gray-200 px-6 py-5 bg-gradient-to-r from-green-50 to-white">
                                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                                    <Activity className="w-5 h-5 mr-2 text-green-600" />
                                    Suivi des activités
                                </h2>
                            </div>

                            <div className="p-6">
                                {statistics.loading ? (
                                    <div className="flex justify-center py-10">
                                        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
                                    </div>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                            <motion.div
                                                whileHover={{ y: -3, boxShadow: "0 12px 20px -5px rgba(59, 130, 246, 0.3)" }}
                                                transition={{ type: "spring", stiffness: 200 }}
                                                className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-5 flex items-center justify-between text-white shadow-lg"
                                            >
                                                <div>
                                                    <p className="text-sm font-medium text-blue-100">Tâches complétées</p>
                                                    <h3 className="mt-2 text-3xl font-bold">{statistics.completedTasks}</h3>
                                                </div>
                                                <div className="h-16 w-16 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                                                    <CheckCircle2 className="w-9 h-9" />
                                                </div>
                                            </motion.div>

                                            <motion.div
                                                whileHover={{ y: -3, boxShadow: "0 12px 20px -5px rgba(245, 158, 11, 0.3)" }}
                                                transition={{ type: "spring", stiffness: 200 }}
                                                className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl p-5 flex items-center justify-between text-white shadow-lg"
                                            >
                                                <div>
                                                    <p className="text-sm font-medium text-amber-100">Tâches en cours</p>
                                                    <h3 className="mt-2 text-3xl font-bold">{statistics.onGoingTasks}</h3>
                                                </div>
                                                <div className="h-16 w-16 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                                                    <Clock className="w-9 h-9" />
                                                </div>
                                            </motion.div>
                                        </div>

                                        <div className="mt-8 pt-6 border-t border-gray-100">
                                            <div className="flex justify-between items-center mb-3">
                                                <h3 className="text-base font-medium text-gray-900">Taux de complétion</h3>
                                                <span className="text-xl font-bold text-green-600">{completionRate}%</span>
                                            </div>
                                            <div className="relative h-4 w-full bg-gray-200 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${completionRate}%` }}
                                                    transition={{ duration: 1, delay: 0.2 }}
                                                    className={`absolute h-full rounded-full ${completionRate >= 75 ? 'bg-green-500' :
                                                        completionRate >= 50 ? 'bg-blue-500' :
                                                            completionRate >= 25 ? 'bg-amber-500' : 'bg-red-500'
                                                        }`}
                                                />
                                            </div>
                                            <div className="flex justify-between mt-2 text-xs font-medium text-gray-600">
                                                <span>Débutant</span>
                                                <span>Intermédiaire</span>
                                                <span>Avancé</span>
                                            </div>
                                        </div>

                                        {/* Graphique annuel simplifié */}
                                        <div className="mt-8">
                                            <h3 className="text-base font-medium text-gray-900 mb-3">Activité récente</h3>
                                            <div className="grid grid-cols-12 gap-1 h-16">
                                                {Array.from({ length: 12 }).map((_, index) => {
                                                    // Générer des valeurs aléatoires pour le graphique de démo
                                                    const height = Math.max(20, Math.floor(Math.random() * 100));
                                                    return (
                                                        <motion.div
                                                            key={index}
                                                            initial={{ height: 0 }}
                                                            animate={{ height: `${height}%` }}
                                                            transition={{ duration: 0.5, delay: index * 0.05 }}
                                                            className={`rounded-t-sm ${height > 75 ? 'bg-green-500' :
                                                                height > 50 ? 'bg-green-400' :
                                                                    height > 25 ? 'bg-green-300' : 'bg-green-200'
                                                                }`}
                                                        />
                                                    );
                                                })}
                                            </div>
                                            <div className="flex justify-between mt-1 text-xs text-gray-500">
                                                <span>Jan</span>
                                                <span>Fév</span>
                                                <span>Mar</span>
                                                <span>Avr</span>
                                                <span>Mai</span>
                                                <span>Jun</span>
                                                <span>Jul</span>
                                                <span>Aoû</span>
                                                <span>Sep</span>
                                                <span>Oct</span>
                                                <span>Nov</span>
                                                <span>Déc</span>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </motion.section>
                    </div>

                    {/* Barre latérale */}
                    <div className="space-y-8">
                        {/* Carte de profil */}
                        <motion.section
                            variants={cardVariants}
                            className="bg-white rounded-2xl shadow-md overflow-hidden"
                        >
                            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 h-24 relative">
                                <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2">
                                    <div className="bg-white rounded-full p-1.5 shadow-lg">
                                        <div className="bg-gray-100 h-20 w-20 rounded-full flex items-center justify-center text-3xl font-bold text-blue-600">
                                            {user.nom_complet ? user.nom_complet.charAt(0).toUpperCase() : 'U'}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="px-6 pt-16 pb-6 text-center">
                                <h3 className="text-xl font-bold text-gray-900">{user.nom_complet}</h3>
                                <p className="text-gray-600 mt-1">{user.mail}</p>
                                <div className="mt-4 flex justify-center space-x-2">
                                    <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                                        {user.role}
                                    </span>
                                    <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                                        Actif
                                    </span>
                                </div>

                                <div className="mt-6 grid grid-cols-3 border-t border-gray-100 pt-4">
                                    <div className="text-center">
                                        <span className="block text-2xl font-bold text-gray-900">{statistics.completedTasks}</span>
                                        <span className="text-xs text-gray-500">Terminées</span>
                                    </div>
                                    <div className="text-center border-x border-gray-100">
                                        <span className="block text-2xl font-bold text-gray-900">{statistics.onGoingTasks}</span>
                                        <span className="text-xs text-gray-500">En cours</span>
                                    </div>
                                    <div className="text-center">
                                        <span className="block text-2xl font-bold text-gray-900">{completionRate}%</span>
                                        <span className="text-xs text-gray-500">Complétion</span>
                                    </div>
                                </div>
                            </div>
                        </motion.section>

                        {/* Menu rapide */}
                        <motion.section
                            variants={cardVariants}
                            className="bg-white rounded-2xl shadow-md overflow-hidden"
                        >
                            <div className="border-b border-gray-200 px-6 py-4">
                                <h3 className="text-base font-medium text-gray-800">Accès rapide</h3>
                            </div>

                            <div className="divide-y divide-gray-100">
                                <motion.a
                                    href="/TeamHead"
                                    whileHover={{ x: 5 }}
                                    className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center">
                                        <div className="bg-blue-100 rounded-lg p-2 mr-3">
                                            <Building className="w-5 h-5 text-blue-600" />
                                        </div>
                                        <span className="font-medium text-gray-800">Tableau de bord</span>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-gray-500" />
                                </motion.a>

                                <motion.a
                                    href="/TeamHead/tasks"
                                    whileHover={{ x: 5 }}
                                    className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center">
                                        <div className="bg-green-100 rounded-lg p-2 mr-3">
                                            <CheckCircle className="w-5 h-5 text-green-600" />
                                        </div>
                                        <span className="font-medium text-gray-800">Tâches</span>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-gray-500" />
                                </motion.a>

                                <motion.a
                                    href="/TeamHead/projects"
                                    whileHover={{ x: 5 }}
                                    className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center">
                                        <div className="bg-purple-100 rounded-lg p-2 mr-3">
                                            <Cog className="w-5 h-5 text-purple-600" />
                                        </div>
                                        <span className="font-medium text-gray-800">Projets</span>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-gray-500" />
                                </motion.a>

                                <motion.a
                                    href="/TeamHead/agents"
                                    whileHover={{ x: 5 }}
                                    className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center">
                                        <div className="bg-amber-100 rounded-lg p-2 mr-3">
                                            <User className="w-5 h-5 text-amber-600" />
                                        </div>
                                        <span className="font-medium text-gray-800">Agents</span>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-gray-500" />
                                </motion.a>
                            </div>
                        </motion.section>

                        {/* Sécurité */}
                        <motion.section
                            variants={cardVariants}
                            className="bg-white rounded-2xl shadow-md overflow-hidden"
                        >
                            <div className="px-6 py-5 border-b border-gray-200">
                                <div className="flex items-center">
                                    <Shield className="w-5 h-5 text-green-600 mr-2" />
                                    <h3 className="text-base font-medium text-gray-800">Sécurité du compte</h3>
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-700">Authentification</span>
                                        <span className="px-2.5 py-0.5 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                                            Actif
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-700">Alertes de sécurité</span>
                                        <span className="px-2.5 py-0.5 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                                            Activées
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-700">Dernière mise à jour</span>
                                        <span className="text-sm text-gray-500">
                                            {new Date().toLocaleDateString('fr-FR')}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <motion.button
                                        variants={buttonVariants}
                                        whileHover="hover"
                                        whileTap="tap"
                                        className="w-full py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-medium rounded-lg transition-colors"
                                    >
                                        Vérifier la sécurité du compte
                                    </motion.button>
                                </div>
                            </div>
                        </motion.section>
                    </div>
                </div>

                <div className="mt-12 text-center text-sm text-gray-500">
                    <p>© {new Date().getFullYear()} Système de gestion • Tous droits réservés</p>
                </div>
            </main>
        </motion.div>
    );
}
