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
        nom_complet: 'Admin User',
        mail: 'admin@example.com',
        created_at: new Date().toISOString(),
        role: 'admin'
    });
    const [lastLogin, setLastLogin] = useState(new Date().toISOString());
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [formErrors, setFormErrors] = useState({});
    const [savingChanges, setSavingChanges] = useState(false);
    const [statistics, setStatistics] = useState({
        onGoingTasks: 0,
        completedTasks: 0,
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
                toast.info("Mode démo actif", {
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
                // Pour admin, on peut skip fetchTaskStatistics ou adapter
                // await fetchTaskStatistics(userId); 
                setLoading(false);
            } catch (error) {
                console.error("Erreur lors du chargement des données:", error);
                toast.error("Impossible de charger certaines données du profil");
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
            setUser(userData.data || userData); // Adapter selon format retourné

            // Initialiser le formulaire avec les données actuelles
            setFormData(prev => ({
                ...prev,
                email: userData.mail || ''
            }));

        } catch (error) {
            console.error("Erreur lors du chargement du profil:", error);
            throw error;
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
            setLastLogin(data);
        } catch (error) {
            console.error("Erreur lors du chargement de l'historique de connexion:", error);
        }
    };

    // Validation du formulaire
    const validateForm = () => {
        const errors = {};

        if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
            errors.email = "Format d'email invalide";
        }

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

    const { date: createdDate, time: createdTime } = formatDateTime(user.created_at);
    const { date: loginDate, time: loginTime } = formatDateTime(lastLogin);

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
                                <Shield className="w-6 h-6 mr-2 text-blue-600" />
                                Mon Profil Administrateur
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
                                                                <span className="px-2.5 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full capitalize">
                                                                    {user.role || 'Administrateur'}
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
                                                            <h3 className="text-sm font-medium text-gray-500">Date de création</h3>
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

                        {/* Pour Admin : Stats système simplifiées au lieu de performance */}
                        <motion.section
                            variants={cardVariants}
                            className="bg-white rounded-2xl shadow-md overflow-hidden"
                        >
                            <div className="border-b border-gray-200 px-6 py-5 bg-gradient-to-r from-purple-50 to-white">
                                <h2 className="text-xl font-semibold text-gray-800 flex items-center">
                                    <Activity className="w-5 h-5 mr-2 text-purple-600" />
                                    État du système
                                </h2>
                            </div>

                            <div className="p-6">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                        <p className="text-sm text-gray-500">Statut</p>
                                        <div className="flex items-center mt-2">
                                            <div className="h-2.5 w-2.5 rounded-full bg-green-500 mr-2"></div>
                                            <span className="font-semibold text-gray-900">Opérationnel</span>
                                        </div>
                                    </div>

                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                        <p className="text-sm text-gray-500">Version</p>
                                        <p className="font-semibold text-gray-900 mt-1">v2.5.0</p>
                                    </div>

                                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                        <p className="text-sm text-gray-500">Mode</p>
                                        <p className="font-semibold text-gray-900 mt-1">Production</p>
                                    </div>
                                </div>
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
                            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 h-24 relative">
                                <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2">
                                    <div className="bg-white rounded-full p-1.5 shadow-lg">
                                        <div className="bg-gray-100 h-20 w-20 rounded-full flex items-center justify-center text-3xl font-bold text-purple-600">
                                            {user.nom_complet ? user.nom_complet.charAt(0).toUpperCase() : 'A'}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="px-6 pt-16 pb-6 text-center">
                                <h3 className="text-xl font-bold text-gray-900">{user.nom_complet}</h3>
                                <p className="text-gray-600 mt-1">{user.mail}</p>
                                <div className="mt-4 flex justify-center space-x-2">
                                    <span className="px-3 py-1 bg-purple-100 text-purple-800 text-xs font-medium rounded-full">
                                        {user.role}
                                    </span>
                                    <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                                        Actif
                                    </span>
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
                                    href="/admin"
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
                                    href="/admin/users"
                                    whileHover={{ x: 5 }}
                                    className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center">
                                        <div className="bg-green-100 rounded-lg p-2 mr-3">
                                            <User className="w-5 h-5 text-green-600" />
                                        </div>
                                        <span className="font-medium text-gray-800">Utilisateurs</span>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-gray-500" />
                                </motion.a>

                                <motion.a
                                    href="/admin/projects"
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
                                    href="/admin/dep"
                                    whileHover={{ x: 5 }}
                                    className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center">
                                        <div className="bg-amber-100 rounded-lg p-2 mr-3">
                                            <Building className="w-5 h-5 text-amber-600" />
                                        </div>
                                        <span className="font-medium text-gray-800">Départements</span>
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
                                    <Shield className="w-5 h-5 text-purple-600 mr-2" />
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
