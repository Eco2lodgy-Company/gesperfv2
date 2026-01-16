"use client";
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pencil, Trash2, Plus, Search, X, RefreshCw, Building, Users, CalendarClock } from "lucide-react";
import { toast, Toaster } from "sonner";

// Types
interface Departement {
  id: string;
  titre: string;
  description?: string;
  createdAt?: string;
  userCount?: number;
}

interface DepartementFormData {
  titre: string;
  description?: string;
}

interface FormErrors {
  titre?: string;
  description?: string;
}

// Composant Modal réutilisable
const Modal = ({ isOpen, onClose, title, children }) => (
  <AnimatePresence>
    {isOpen && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.98 }}
          transition={{ duration: 0.2, type: "spring", stiffness: 300, damping: 25 }}
          className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-auto p-6"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              aria-label="Fermer"
            >
              <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
          </div>
          {children}
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

// Composant Carte des départements
const DepartementCard = ({ departement, onEdit, onDelete }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2 }}
      className={`p-6 rounded-xl shadow-sm ${isHovered ? "shadow-md" : ""} border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 transition-all`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
              <Building className="w-5 h-5" />
            </div>
            <h3 className="font-medium text-gray-900 dark:text-white text-lg">{departement.titre}</h3>
          </div>
          
          <div className="flex space-x-1">
            <button
              onClick={() => onEdit(departement)}
              className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              aria-label={`Modifier "${departement.titre}"`}
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(departement.id)}
              className="p-1.5 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
              aria-label={`Supprimer "${departement.titre}"`}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        {departement.description && (
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {departement.description}
          </p>
        )}
        
        <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-100 dark:border-gray-700">
          {departement.userCount !== undefined && (
            <div className="flex items-center">
              <Users className="w-4 h-4 mr-1" />
              <span>{departement.userCount} employés</span>
            </div>
          )}
          {departement.createdAt && (
            <div className="flex items-center">
              <CalendarClock className="w-4 h-4 mr-1" />
              <span>Créé le {new Date(departement.createdAt).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// Composant principal de la page
export default function DepartementsPage() {
  // États
  const [departements, setDepartements] = useState<Departement[]>([]);
  const [filteredDepartements, setFilteredDepartements] = useState<Departement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // États pour l'ajout
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newDepartement, setNewDepartement] = useState<DepartementFormData>({ 
    titre: "", 
    description: ""
  });
  const [addErrors, setAddErrors] = useState<FormErrors>({});

  // États pour l'édition
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingDepartement, setEditingDepartement] = useState<Departement | null>(null);
  const [editErrors, setEditErrors] = useState<FormErrors>({});

  // Chargement des données
  useEffect(() => {
    fetchDepartements();
  }, []);

  // Filtrage des départements
  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredDepartements(departements);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredDepartements(
        departements.filter((dept) => 
          dept.titre.toLowerCase().includes(query) || 
          dept.description?.toLowerCase().includes(query)
        )
      );
    }
  }, [departements, searchQuery]);

  // Récupérer les départements
  const fetchDepartements = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch("/gesperf/api/departement");
      
      if (!response.ok) {
        throw new Error(`Erreur ${response.status}: Impossible de récupérer les départements`);
      }
      
      const data = await response.json();
      const validDepartements = Array.isArray(data) 
        ? data.filter(dept => dept && dept.id) 
        : [];
      
      setDepartements(validDepartements);
      setFilteredDepartements(validDepartements);
      
      if (validDepartements.length > 0) {
        toast.success(`${validDepartements.length} départements chargés`);
      } else {
        toast.info("Aucun département trouvé");
      }
    } catch (error) {
      console.error("Erreur lors du chargement des départements:", error);
      setError(error instanceof Error ? error.message : "Une erreur est survenue");
      toast.error("Impossible de charger les départements");
    } finally {
      setIsLoading(false);
    }
  };

  // Validation du formulaire
  const validateDepartementForm = (data: DepartementFormData): boolean => {
    const errors: FormErrors = {};
    
    if (!data.titre || data.titre.trim() === "") {
      errors.titre = "Le titre du département est requis";
    } else if (data.titre.length < 2) {
      errors.titre = "Le titre doit contenir au moins 2 caractères";
    } else if (data.titre.length > 50) {
      errors.titre = "Le titre ne peut pas dépasser 50 caractères";
    }
    
    if (data.description && data.description.length > 500) {
      errors.description = "La description ne peut pas dépasser 500 caractères";
    }
    
    // Vérifier que le titre n'existe pas déjà
    if (data.titre && !errors.titre) {
      const existingDept = departements.find(
        dept => dept.titre.toLowerCase() === data.titre.trim().toLowerCase() && 
        (!editingDepartement || dept.id !== editingDepartement.id)
      );
      
      if (existingDept) {
        errors.titre = "Un département avec ce titre existe déjà";
      }
    }
    
    if (isAddModalOpen) {
      setAddErrors(errors);
    } else {
      setEditErrors(errors);
    }
    
    return Object.keys(errors).length === 0;
  };

  // Ajouter un département
  const handleAddDepartement = async () => {
    if (!validateDepartementForm(newDepartement)) {
      return;
    }
    
    try {
      const response = await fetch("/gesperf/api/departement/add", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          titre: newDepartement.titre.trim(),
          description: newDepartement.description?.trim() || ""
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Erreur ${response.status}`);
      }

      fetchDepartements();
      // Réinitialiser le formulaire
      setNewDepartement({ titre: "", description: "" });
      setIsAddModalOpen(false);
      
      toast.success("Département ajouté avec succès");
    } catch (error) {
      console.error("Erreur lors de l'ajout du département:", error);
      toast.error(`Erreur: ${error instanceof Error ? error.message : "Ajout impossible"}`);
    }
  };

  // Éditer un département
  const handleEditDepartement = (departement: Departement) => {
    setEditingDepartement(departement);
    setIsEditModalOpen(true);
    setEditErrors({});
  };

  // Mettre à jour un département
  const handleUpdateDepartement = async () => {
    if (!editingDepartement) return;
    
    const dataToValidate = {
      titre: editingDepartement.titre,
      description: editingDepartement.description
    };
    
    if (!validateDepartementForm(dataToValidate)) {
      return;
    }
    
    try {
      const response = await fetch("/gesperf/api/departement/edit", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingDepartement.id,
          titre: editingDepartement.titre.trim(),
          description: editingDepartement.description?.trim()
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Erreur ${response.status}`);
      }

      fetchDepartements();

      setIsEditModalOpen(false);
      setEditingDepartement(null);
      
      toast.success("Département mis à jour avec succès");
    } catch (error) {
      console.error("Erreur lors de la mise à jour du département:", error);
      toast.error(`Erreur: ${error instanceof Error ? error.message : "Mise à jour impossible"}`);
    }
  };

  // Supprimer un département
  const handleDeleteDepartement = async (id: string) => {
    try {
      const response = await fetch(`/gesperf/api/departement/delete`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Erreur ${response.status}`);
      }

      fetchDepartements();
      toast.success("Département supprimé avec succès");
    } catch (error) {
      console.error("Erreur lors de la suppression du département:", error);
      toast.error(`Erreur: ${error instanceof Error ? error.message : "Suppression impossible"}`);
    }
  };

  // Confirmer la suppression
  const confirmDeleteDepartement = (id: string) => {
    const deptToDelete = departements.find(dept => dept.id === id);
    
    if (!deptToDelete) return;
    
    if (confirm(`Êtes-vous sûr de vouloir supprimer le département "${deptToDelete.titre}" ?`)) {
      handleDeleteDepartement(id);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Toaster position="top-right" richColors />
      
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Départements
            </h1>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <div className="relative w-full sm:w-auto">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Search className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un département..."
                  className="pl-10 pr-4 py-2 w-full sm:w-auto rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 outline-none transition-colors"
                />
                {searchQuery && (
                  <button
                    className="absolute inset-y-0 right-0 flex items-center pr-3"
                    onClick={() => setSearchQuery("")}
                    aria-label="Effacer la recherche"
                  >
                    <X className="w-4 h-4 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300" />
                  </button>
                )}
              </div>
              
              <button
                onClick={fetchDepartements}
                className="inline-flex items-center px-4 py-2 rounded-lg text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                disabled={isLoading}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                Actualiser
              </button>
              
              <button
                onClick={() => {
                  setNewDepartement({ titre: "", description: "" });
                  setAddErrors({});
                  setIsAddModalOpen(true);
                }}
                className="inline-flex items-center px-4 py-2 rounded-lg text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                Ajouter
              </button>
            </div>
          </div>
        </header>

        {/* Main content */}
        <main>
          {isLoading && !filteredDepartements.length ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : error ? (
            <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 mb-4 rounded shadow-sm">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700 dark:text-red-200">{error}</p>
                </div>
              </div>
            </div>
          ) : filteredDepartements.length === 0 ? (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
                <Building className="w-8 h-8 text-gray-400" />
              </div>
              <h2 className="mt-2 text-lg font-medium text-gray-900 dark:text-white">Aucun département trouvé</h2>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {searchQuery ? "Essayez de modifier votre recherche." : "Commencez par ajouter un nouveau département."}
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="mt-3 inline-flex items-center px-3 py-1.5 text-sm font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200"
                >
                  Effacer la recherche
                </button>
              )}
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {filteredDepartements.map((departement) => (
                  <DepartementCard
                    key={departement.id}
                    departement={departement}
                    onEdit={handleEditDepartement}
                    onDelete={confirmDeleteDepartement}
                  />
                ))}
              </div>
            </AnimatePresence>
          )}
        </main>

        {/* Nombre de résultats */}
        {filteredDepartements.length > 0 && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-6">
            Affichage de {filteredDepartements.length} {filteredDepartements.length === 1 ? "département" : "départements"}
            {searchQuery && filteredDepartements.length !== departements.length && ` sur ${departements.length} au total`}
          </p>
        )}
      </div>

      {/* Modal d'ajout de département */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Ajouter un nouveau département"
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="newDeptTitle" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Titre du département <span className="text-red-500">*</span>
            </label>
            <input
              id="newDeptTitle"
              type="text"
              value={newDepartement.titre}
              onChange={(e) => setNewDepartement({ ...newDepartement, titre: e.target.value })}
              className={`w-full rounded-md border ${addErrors.titre ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'} px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 transition-colors`}
              placeholder="Entrez le titre du département"
            />
            {addErrors.titre && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{addErrors.titre}</p>
            )}
          </div>

          <div>
            <label htmlFor="newDeptDesc" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Description
            </label>
            <textarea
              id="newDeptDesc"
              rows={3}
              value={newDepartement.description || ""}
              onChange={(e) => setNewDepartement({ ...newDepartement, description: e.target.value })}
              className={`w-full rounded-md border ${addErrors.description ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'} px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 transition-colors`}
              placeholder="Décrivez brièvement ce département"
            />
            {addErrors.description && (
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">{addErrors.description}</p>
            )}
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              {(newDepartement.description?.length || 0)}/500 caractères
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              Annuler
            </button>
            <button
              onClick={handleAddDepartement}
              className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              Ajouter
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal d'édition de département */}
      {editingDepartement && (
        <Modal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title="Modifier le département"
        >
          <div className="space-y-4">
            <div>
              <label htmlFor="editDeptTitle" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Titre du département <span className="text-red-500">*</span>
              </label>
              <input
                id="editDeptTitle"
                type="text"
                value={editingDepartement.titre}
                onChange={(e) => setEditingDepartement({ ...editingDepartement, titre: e.target.value })}
                className={`w-full rounded-md border ${editErrors.titre ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'} px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 transition-colors`}
                placeholder="Entrez le titre du département"
              />
              {editErrors.titre && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{editErrors.titre}</p>
              )}
            </div>

            <div>
              <label htmlFor="editDeptDesc" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description
              </label>
              <textarea
                id="editDeptDesc"
                rows={3}
                value={editingDepartement.description || ""}
                onChange={(e) => setEditingDepartement({ ...editingDepartement, description: e.target.value })}
                className={`w-full rounded-md border ${editErrors.description ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-gray-600'} px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 transition-colors`}
                placeholder="Décrivez brièvement ce département"
              />
              {editErrors.description && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400">{editErrors.description}</p>
              )}
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {(editingDepartement.description?.length || 0)}/500 caractères
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="px-4 py-2 rounded-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Annuler
              </button>
              <button
                onClick={handleUpdateDepartement}
                className="px-4 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-colors"
              >
                Enregistrer
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
