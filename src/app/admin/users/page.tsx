'use client';
import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Download, Pencil, RefreshCw, Search, Trash2, UserPlus, X } from 'lucide-react';

// Types
interface User {
  id_user: string;
  matricule: string;
  nom_complet: string;
  nationality: string;
  genre: string;
  tel: string;
  mail: string;
  adresse: string;
  departementId: string;
  poste: string;
  role: string;
}

interface Department {
  id: string;
  titre: string;
  description?: string;
}

// Composants réutilisables
const LoadingSpinner = () => (
  <div className='flex justify-center items-center p-8'>
    <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600'></div>
  </div>
);

const Modal = ({ isOpen, onClose, title, children }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className='fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50'
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          className='bg-white dark:bg-gray-800 shadow-xl rounded-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-auto'
          onClick={(e) => e.stopPropagation()}
        >
          <div className='flex justify-between items-center mb-4'>
            <h2 className='text-xl font-bold'>{title}</h2>
            <button
              onClick={onClose}
              className='text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
            >
              <X className='h-5 w-5' />
            </button>
          </div>
          <div className='divide-y divide-gray-200 dark:divide-gray-700'>{children}</div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

const FormField = ({
  label,
  id,
  type = 'text',
  value,
  onChange,
  options,
  disabled = false,
  error,
  required = false,
}) => (
  <div className='mb-4'>
    <label htmlFor={id} className='block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1'>
      {label} {required && <span className='text-red-500'>*</span>}
    </label>
    {type === 'select' ? (
      <select
        id={id}
        value={value || ''}
        onChange={onChange}
        disabled={disabled}
        className={`w-full p-2 border ${error ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-lg bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 outline-none transition-colors`}
      >
        <option value=''>Sélectionner</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    ) : (
      <input
        type={type}
        id={id}
        value={value || ''}
        onChange={onChange}
        disabled={disabled}
        className={`w-full p-2 border ${error ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'} rounded-lg bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 outline-none transition-colors`}
      />
    )}
    {error && <p className='mt-1 text-sm text-red-500'>{error}</p>}
  </div>
);

export default function UsersPage() {
  // État
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // État du modal d'ajout
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUser, setNewUser] = useState<Partial<User>>({
    matricule: '',
    nom_complet: '',
    nationality: '',
    genre: '',
    tel: '',
    mail: '',
    adresse: '',
    departementId: '',
    poste: '',
    role: '',
    password: 'Eco@2025',
  });

  // État du modal d'édition
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);

  // État de recherche et filtrage
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // État de validation de formulaire
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // Chargement initial des données
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Chargement des utilisateurs
      const usersResponse = await fetch('/gesperf/api/users', { cache: 'no-store' });
      if (!usersResponse.ok) {
        throw new Error(`Erreur ${usersResponse.status}: Impossible de récupérer les utilisateurs`);
      }
      const usersData = await usersResponse.json();

      // Validation des données et mapping id -> id_user
      let validUsers = Array.isArray(usersData.data)
        ? usersData.data
        : Array.isArray(usersData)
          ? usersData
          : [];

      validUsers = validUsers
        .filter((user) => user && (user.id || user.id_user))
        .map(u => ({
          ...u,
          id_user: String(u.id_user || u.id)
        }));

      setUsers(validUsers);
      setFilteredUsers(validUsers);

      // Chargement des départements
      const departmentsResponse = await fetch('/gesperf/api/departement');
      if (!departmentsResponse.ok) {
        throw new Error(
          `Erreur ${departmentsResponse.status}: Impossible de récupérer les départements`
        );
      }
      const departmentsData = await departmentsResponse.json();
      setDepartments(Array.isArray(departmentsData) ? departmentsData : []);
    } catch (err) {
      console.error('Erreur lors du chargement des données:', err);
      setError(err.message || 'Une erreur est survenue lors du chargement des données');
      toast.error('Erreur de chargement des données');
    } finally {
      setIsLoading(false);
    }
  };

  // Filtrage des utilisateurs
  useEffect(() => {
    let result = [...users];

    // Recherche textuelle
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter(
        (user) =>
          user.matricule?.toLowerCase().includes(searchLower) ||
          user.nom_complet?.toLowerCase().includes(searchLower) ||
          user.mail?.toLowerCase().includes(searchLower) ||
          user.poste?.toLowerCase().includes(searchLower)
      );
    }

    // Filtre par département
    if (departmentFilter) {
      result = result.filter((user) => user.departementId.toString() === departmentFilter);
    }

    // Filtre par rôle
    if (roleFilter) {
      result = result.filter((user) => user.role === roleFilter);
    }

    setFilteredUsers(result);
  }, [users, searchTerm, departmentFilter, roleFilter]);

  // Validation du formulaire
  const validateForm = (userData: Partial<User>) => {
    const errors: Record<string, string> = {};

    if (!userData.matricule?.trim()) {
      errors.matricule = 'Le matricule est requis';
    }

    if (!userData.nom_complet?.trim()) {
      errors.nom_complet = 'Le nom complet est requis';
    }

    if (!userData.mail?.trim()) {
      errors.mail = "L'email est requis";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.mail)) {
      errors.mail = "Format d'email invalide";
    }

    if (!userData.departementId) {
      errors.departement = 'Le département est requis';
    }

    if (!userData.role) {
      errors.role = 'Le rôle est requis';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Ajout d'un utilisateur
  const handleAddUser = async () => {
    if (!validateForm(newUser)) {
      toast.error('Veuillez corriger les erreurs dans le formulaire');
      return;
    }

    try {
      const response = await fetch('/gesperf/api/users/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      });

      if (!response.ok) {
        const errorData = await response.json(); // Obtenir les détails de l'erreur
        const errorMessage =
          errorData?.message || "Erreur inconnue lors de l'ajout de l'utilisateur";

        toast.error(`Échec de l'enregistrement : ${errorMessage}`);
        throw new Error(errorMessage);
      }

      // Mise à jour de l'état local
      await fetchData();

      // Réinitialisation du formulaire
      setNewUser({
        matricule: '',
        nom_complet: '',
        nationality: '',
        genre: '',
        tel: '',
        mail: '',
        adresse: '',
        departementId: '',
        poste: '',
        role: '',
        password: 'Eco@2025',
      });

      setIsAddModalOpen(false);
      toast.success('Utilisateur ajouté avec succès');
    } catch (error) {
      // Gérer les exceptions non prévues
      console.error("Erreur lors de l'ajout de l'utilisateur :", error);

      const errorMessage =
        error instanceof Error
          ? error.message
          : "Une erreur imprévue est survenue lors de l'ajout de l'utilisateur";

      // Afficher un toast d'erreur avec un message compréhensible
      toast.error(errorMessage);
    }
  };

  // Mise à jour d'un utilisateur
  const handleUpdateUser = async () => {
    if (!editingUser || !validateForm(editingUser)) {
      toast.error('Veuillez corriger les erreurs dans le formulaire');
      return;
    }
    try {
      const response = await fetch('/gesperf/api/users/edit', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingUser),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erreur lors de la mise à jour de l'utilisateur");
      }

      // Mise à jour de l'état local
      await fetchData();

      setIsEditModalOpen(false);
      setEditingUser(null);
      toast.success('Utilisateur mis à jour avec succès');
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      toast.error(`Erreur: ${error.message}`);
    }
  };

  // Suppression d'un utilisateur
  const handleDeleteUser = async (userId: any) => {
    try {
      const response = await fetch(`/gesperf/api/users/delete`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_user: userId }),
      });

      if (!response.ok) {
        let errorData: any = {};
        try {
          errorData = await response.json();
        } catch (e) {
          console.error("Impossible de parser le JSON d'erreur:", e);
        }

        console.error('Erreur retournée par le backend:', errorData);
        throw new Error(errorData.message || errorData.error || "Erreur lors de la suppression de l'utilisateur");
      }

      await fetchData();
      toast.success('Utilisateur supprimé avec succès');
    } catch (error: any) {
      console.error('Erreur lors de la suppression (Catch):', error);
      toast.error(`Erreur: ${error.message}`);
    }
  };

  // Confirmer la suppression
  const confirmDelete = (user: User) => {
    if (
      window.confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur "${user.nom_complet}" ?`)
    ) {
      handleDeleteUser(user.id_user);
    }
  };

  // Réinitialiser le mot de passe d'un utilisateur
  const handleResetPassword = async (user: User) => {
    if (
      !window.confirm(
        `Êtes-vous sûr de vouloir réinitialiser le mot de passe de "${user.nom_complet}" ?\n\nLe nouveau mot de passe sera : Password123!`
      )
    ) {
      return;
    }

    try {
      const response = await fetch('/gesperf/api/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id_user }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la réinitialisation');
      }

      const data = await response.json();

      toast.success(
        `Mot de passe réinitialisé avec succès !\nNouveau mot de passe : ${data.defaultPassword}\nEmail : ${data.userEmail}`,
        { duration: 10000 }
      );

      await fetchData();
    } catch (error: any) {
      console.error('Erreur lors de la réinitialisation:', error);
      toast.error(`Erreur: ${error.message}`);
    }
  };

  // Fonction utilitaire pour obtenir le nom d'un département
  const getDepartmentName = (id: string) => {
    const department = departments.find((dep) => dep.id === id);
    return department ? department.titre : 'Inconnu';
  };

  // Préparation des options pour les selects
  const departmentOptions = departments.map((dep) => ({
    value: dep.id,
    label: dep.titre,
  }));

  const roleOptions = [
    { value: 'admin', label: 'Administrateur' },
    { value: 'user', label: 'Employé' },
    { value: 'resp', label: 'Responsable' },
  ];

  const genreOptions = [
    { value: 'M', label: 'Masculin' },
    { value: 'F', label: 'Féminin' },
  ];



  // Exportation des données
  const exportToPDF = () => {
    if (!filteredUsers.length) {
      toast.error('Aucune donnée à exporter');
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Liste des Utilisateurs", 14, 22);
    doc.setFontSize(11);
    doc.text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);

    const tableColumn = ["Matricule", "Nom", "Email", "Département", "Poste", "Rôle"];
    const tableRows = [];

    filteredUsers.forEach(user => {
      const row = [
        user.matricule,
        user.nom_complet,
        user.mail,
        getDepartmentName(user.departementId),
        user.poste,
        user.role
      ];
      tableRows.push(row);
    });

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      theme: 'grid',
      styles: { fontSize: 8 },
      headStyles: { fillColor: [63, 81, 181] }
    });

    doc.save(`utilisateurs_${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success('Export PDF réussi');
  };

  // Rafraîchir les données
  const refreshData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/gesperf/api/users');
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des utilisateurs');
      }

      const data = await response.json();
      const validUsers = Array.isArray(data.data) ? data.data : Array.isArray(data) ? data : [];
      setUsers(validUsers);

      toast.success('Données actualisées');
    } catch (error) {
      console.error('Erreur lors du rafraîchissement:', error);
      setError(error.message);
      toast.error(`Erreur: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className='flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900'>
      {/* Header */}
      <header className='bg-white dark:bg-gray-800 shadow-sm px-6 py-4'>
        <div className='flex flex-col sm:flex-row gap-4 justify-between items-center'>
          <h1 className='text-2xl font-bold text-gray-800 dark:text-white'>
            Gestion des utilisateurs
          </h1>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className='flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm'
          >
            <UserPlus size={18} />
            <span>Ajouter un utilisateur</span>
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className='flex-1 p-6'>
        {/* Filtres */}
        <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm p-4 mb-6'>
          <div className='flex flex-col md:flex-row gap-4'>
            <div className='flex-1 relative'>
              <div className='absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none'>
                <Search className='w-5 h-5 text-gray-400' />
              </div>
              <input
                type='text'
                placeholder='Rechercher par nom, email, matricule...'
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className='w-full pl-10 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 outline-none transition-colors'
              />
            </div>
            <div className='flex flex-wrap md:flex-nowrap gap-2'>
              <div className='w-full md:w-auto'>
                <select
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                  className='w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 outline-none transition-colors'
                >
                  <option value=''>Tous les départements</option>
                  {departmentOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className='w-full md:w-auto'>
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className='w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 outline-none transition-colors'
                >
                  <option value=''>Tous les rôles</option>
                  {roleOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setDepartmentFilter('');
                  setRoleFilter('');
                }}
                className='px-4 py-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
                aria-label='Réinitialiser les filtres'
              >
                <X size={18} />
              </button>
              <button
                onClick={refreshData}
                disabled={isLoading}
                className='px-4 py-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
                aria-label='Rafraîchir les données'
              >
                <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
              </button>
              <button
                onClick={exportToPDF}
                className='flex items-center gap-2 px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-lg transition-colors'
                aria-label='Exporter les données'
              >
                <Download size={18} />
                <span className="hidden sm:inline">PDF</span>
              </button>
            </div>
          </div>
        </div>

        {/* Affichage des utilisateurs */}
        {isLoading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className='bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 mb-4 rounded shadow-sm'>
            <div className='flex'>
              <div className='flex-shrink-0'>
                <svg className='h-5 w-5 text-red-400' viewBox='0 0 20 20' fill='currentColor'>
                  <path
                    fillRule='evenodd'
                    d='M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z'
                    clipRule='evenodd'
                  />
                </svg>
              </div>
              <div className='ml-3'>
                <p className='text-sm leading-5 text-red-700'>{error}</p>
              </div>
            </div>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm p-10 text-center'>
            <div className='mx-auto h-16 w-16 text-gray-400'>
              <svg
                xmlns='http://www.w3.org/2000/svg'
                fill='none'
                viewBox='0 0 24 24'
                stroke='currentColor'
              >
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={1.5}
                  d='M12 4.354a4 4 0 110 5.292V15M4 20h8a4 4 0 01-4-4v-6'
                />
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={1.5}
                  d='M18 9.354a4 4 0 11-5.683 4.027M6.5 12h.01M12 12h.01M18 12h.01'
                />
              </svg>
            </div>
            <h3 className='mt-4 text-lg font-medium text-gray-900 dark:text-white'>
              Aucun utilisateur trouvé
            </h3>
            <p className='mt-2 text-gray-500 dark:text-gray-400'>
              {searchTerm || departmentFilter || roleFilter
                ? 'Essayez de modifier vos critères de recherche.'
                : "Aucun utilisateur n'est enregistré dans le système."}
            </p>
            {(searchTerm || departmentFilter || roleFilter) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setDepartmentFilter('');
                  setRoleFilter('');
                }}
                className='mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200'
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>
        ) : (
          <div className='bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden'>
            <div className='overflow-x-auto'>
              <table className='min-w-full divide-y divide-gray-200 dark:divide-gray-700'>
                <thead className='bg-gray-50 dark:bg-gray-700'>
                  <tr>
                    <th
                      scope='col'
                      className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider'
                    >
                      Matricule
                    </th>
                    <th
                      scope='col'
                      className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider'
                    >
                      Nom
                    </th>
                    <th
                      scope='col'
                      className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider'
                    >
                      Email
                    </th>
                    <th
                      scope='col'
                      className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider'
                    >
                      Département
                    </th>
                    <th
                      scope='col'
                      className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider'
                    >
                      Poste
                    </th>
                    <th
                      scope='col'
                      className='px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider'
                    >
                      Rôle
                    </th>
                    <th
                      scope='col'
                      className='px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider'
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className='bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700'>
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id_user || user.matricule}
                      className='hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
                    >
                      <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200'>
                        {user.matricule}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-200'>
                        {user.nom_complet}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400'>
                        {user.mail}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400'>
                        {getDepartmentName(user.departementId)}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400'>
                        {user.poste}
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-sm'>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.role === 'admin'
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                            : user.role === 'resp'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                              : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                            }`}
                        >
                          {user.role === 'admin'
                            ? 'Administrateur'
                            : user.role === 'resp'
                              ? 'Responsable'
                              : 'Employé'}
                        </span>
                      </td>
                      <td className='px-6 py-4 whitespace-nowrap text-right text-sm font-medium'>
                        <div className='flex justify-end space-x-2'>
                          <button
                            onClick={() => {
                              setEditingUser({ ...user });
                              setIsEditModalOpen(true);
                              setFormErrors({});
                            }}
                            className='text-blue-600 hover:text-blue-900 dark:hover:text-blue-400 transition-colors'
                            title="Modifier l'utilisateur"
                          >
                            <Pencil className='h-5 w-5' />
                          </button>
                          <button
                            onClick={() => handleResetPassword(user)}
                            className='text-orange-600 hover:text-orange-900 dark:hover:text-orange-400 transition-colors'
                            title="Réinitialiser le mot de passe"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => confirmDelete(user)}
                            className='text-red-600 hover:text-red-900 dark:hover:text-red-400 transition-colors'
                            title="Supprimer l'utilisateur"
                          >
                            <Trash2 className='h-5 w-5' />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Informations sur les résultats */}
      <footer className='bg-white dark:bg-gray-800 shadow-sm px-6 py-3 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400'>
        {!isLoading && (
          <div className='flex flex-col sm:flex-row justify-between items-center gap-2'>
            <div>
              {filteredUsers.length} utilisateur(s) affiché(s) sur {users.length} au total
            </div>
            <div>
              Dernière mise à jour le {new Date().toLocaleDateString()} à{' '}
              {new Date().toLocaleTimeString()}
            </div>
          </div>
        )}
      </footer>

      {/* Modal d'ajout d'utilisateur */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setFormErrors({});
        }}
        title='Ajouter un nouvel utilisateur'
      >
        <div className='pt-4'>
          <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
            <FormField
              label='Matricule'
              id='new-matricule'
              value={newUser.matricule}
              onChange={(e) => setNewUser({ ...newUser, matricule: e.target.value })}
              required
              error={formErrors.matricule}
            />
            <FormField
              label='Nom Complet'
              id='new-nom-complet'
              value={newUser.nom_complet}
              onChange={(e) => setNewUser({ ...newUser, nom_complet: e.target.value })}
              required
              error={formErrors.nom_complet}
            />
            <FormField
              label='Email'
              id='new-email'
              type='email'
              value={newUser.mail}
              onChange={(e) => setNewUser({ ...newUser, mail: e.target.value })}
              required
              error={formErrors.mail}
            />
            <FormField
              label='Téléphone'
              id='new-tel'
              type='tel'
              value={newUser.tel}
              onChange={(e) => setNewUser({ ...newUser, tel: e.target.value })}
            />
            <FormField
              label='Nationalité'
              id='new-nationality'
              value={newUser.nationality}
              onChange={(e) => setNewUser({ ...newUser, nationality: e.target.value })}
            />
            <FormField
              label='Genre'
              id='new-genre'
              type='select'
              value={newUser.genre}
              onChange={(e) => setNewUser({ ...newUser, genre: e.target.value })}
              options={genreOptions}
            />
            <FormField
              label='Adresse'
              id='new-adresse'
              value={newUser.adresse}
              onChange={(e) => setNewUser({ ...newUser, adresse: e.target.value })}
            />
            <FormField
              label='Département'
              id='new-departement'
              type='select'
              value={newUser.departementId}
              onChange={(e) => setNewUser({ ...newUser, departementId: e.target.value })}
              options={departmentOptions}
              required
              error={formErrors.departement}
            />
            <FormField
              label='Poste'
              id='new-poste'
              value={newUser.poste}
              onChange={(e) => setNewUser({ ...newUser, poste: e.target.value })}
            />
            <FormField
              label='Rôle'
              id='new-role'
              type='select'
              value={newUser.role}
              onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              options={roleOptions}
              required
              error={formErrors.role}
            />
          </div>
          <div className='text-sm text-gray-500 dark:text-gray-400 mt-4 mb-4'>
            <p>
              Le mot de passe par défaut est{' '}
              <span className='font-mono bg-gray-100 dark:bg-gray-700 px-1 py-0.5 rounded'>
                Eco@2025
              </span>
            </p>
          </div>
          <div className='mt-6 flex justify-end gap-3'>
            <button
              type='button'
              onClick={() => {
                setIsAddModalOpen(false);
                setFormErrors({});
              }}
              className='px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
            >
              Annuler
            </button>
            <button
              type='button'
              onClick={handleAddUser}
              className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
            >
              Ajouter l'utilisateur
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal d'édition d'utilisateur */}
      {editingUser && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setEditingUser(null);
            setFormErrors({});
          }}
          title="Modifier l'utilisateur"
        >
          <div className='pt-4'>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <FormField
                label='Matricule'
                id='edit-matricule'
                value={editingUser.matricule}
                onChange={(e) => setEditingUser({ ...editingUser, matricule: e.target.value })}
                disabled
              />
              <FormField
                label='Nom Complet'
                id='edit-nom-complet'
                value={editingUser.nom_complet}
                onChange={(e) => setEditingUser({ ...editingUser, nom_complet: e.target.value })}
                required
                error={formErrors.nom_complet}
              />
              <FormField
                label='Email'
                id='edit-email'
                type='email'
                value={editingUser.mail}
                onChange={(e) => setEditingUser({ ...editingUser, mail: e.target.value })}
                required
                error={formErrors.mail}
              />
              <FormField
                label='Téléphone'
                id='edit-tel'
                type='tel'
                value={editingUser.tel}
                onChange={(e) => setEditingUser({ ...editingUser, tel: e.target.value })}
              />
              <FormField
                label='Nationalité'
                id='edit-nationality'
                value={editingUser.nationality}
                onChange={(e) => setEditingUser({ ...editingUser, nationality: e.target.value })}
              />
              <FormField
                label='Genre'
                id='edit-genre'
                type='select'
                value={editingUser.genre}
                onChange={(e) => setEditingUser({ ...editingUser, genre: e.target.value })}
                options={genreOptions}
              />
              <FormField
                label='Adresse'
                id='edit-adresse'
                value={editingUser.adresse}
                onChange={(e) => setEditingUser({ ...editingUser, adresse: e.target.value })}
              />
              <FormField
                label='Département'
                id='edit-departement'
                type='select'
                value={editingUser.departementId}
                onChange={(e) => setEditingUser({ ...editingUser, departementId: e.target.value })}
                options={departmentOptions}
                required
                error={formErrors.departement}
              />
              <FormField
                label='Poste'
                id='edit-poste'
                value={editingUser.poste}
                onChange={(e) => setEditingUser({ ...editingUser, poste: e.target.value })}
              />
              <FormField
                label='Rôle'
                id='edit-role'
                type='select'
                value={editingUser.role}
                onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                options={roleOptions}
                required
                error={formErrors.role}
              />
            </div>
            <div className='mt-6 flex justify-end gap-3'>
              <button
                type='button'
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingUser(null);
                  setFormErrors({});
                }}
                className='px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
              >
                Annuler
              </button>
              <button
                type='button'
                onClick={handleUpdateUser}
                className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors'
              >
                Enregistrer les modifications
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
