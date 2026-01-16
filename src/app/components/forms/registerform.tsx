"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { 
  XIcon, 
  UserPlusIcon, 
  CheckIcon, 
  AlertCircleIcon, 
  LoaderIcon 
} from "lucide-react";

interface UserFormData {
  matricule: string;
  nom_complet: string;
  nationality: string;
  genre: string;
  tel: string;
  mail: string;
  adresse: string;
  departement: string;
  poste: string;
  role: string;
  password?: string;
}

interface FormErrors {
  [key: string]: string;
}

export default function RegisterForm() {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});

  const [newUser, setNewUser] = useState<UserFormData>({
    matricule: "",
    nom_complet: "",
    nationality: "",
    genre: "",
    tel: "",
    mail: "",
    adresse: "",
    departement: "",
    poste: "",
    role: "",
    password: "Eco@2025" // Mot de passe par défaut
  });

  // Options pour les rôles
  const roleOptions = [
    { value: "admin", label: "Administrateur" },
    { value: "user", label: "Employé" },
    { value: "resp", label: "Responsable" }
  ];

  // Departments - Idéalement devrait venir d'une API
  const departments = [
    { id: "1", titre: "Ressources Humaines" },
    { id: "2", titre: "Finance" },
    { id: "3", titre: "Marketing" },
    { id: "4", titre: "Technique" },
    { id: "5", titre: "Opérations" }
  ];

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Validation du matricule
    if (!newUser.matricule.trim()) {
      newErrors.matricule = "Le matricule est obligatoire";
    }

    // Validation du nom complet
    if (!newUser.nom_complet.trim()) {
      newErrors.nom_complet = "Le nom complet est obligatoire";
    }

    // Validation du genre
    if (!newUser.genre) {
      newErrors.genre = "Veuillez sélectionner un genre";
    }

    // Validation du téléphone
    if (!newUser.tel.trim()) {
      newErrors.tel = "Le numéro de téléphone est obligatoire";
    } else if (!/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/im.test(newUser.tel)) {
      newErrors.tel = "Format de téléphone invalide";
    }

    // Validation de l'email
    if (!newUser.mail.trim()) {
      newErrors.mail = "L'email est obligatoire";
    } else if (!/\S+@\S+\.\S+/.test(newUser.mail)) {
      newErrors.mail = "Format d'email invalide";
    }

    // Validation du département
    if (!newUser.departement) {
      newErrors.departement = "Veuillez sélectionner un département";
    }

    // Validation du poste
    if (!newUser.poste.trim()) {
      newErrors.poste = "Le poste est obligatoire";
    }

    // Validation du rôle
    if (!newUser.role) {
      newErrors.role = "Veuillez sélectionner un rôle";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewUser((prev) => ({ ...prev, [name]: value }));
    
    // Clear error when field is edited
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleAddUser = async () => {
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      // En situation réelle, ce serait un appel API
      // Exemple:
      // const response = await fetch('/gesperf/api/users/register', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(newUser)
      // });
      
      // if (!response.ok) {
      //   const errorData = await response.json();
      //   throw new Error(errorData.message || 'Échec de l'inscription');
      // }
      
      // Simulation d'un délai d'appel API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setFormSubmitted(true);
      
      // Réinitialisation après 2s
      setTimeout(() => {
        setFormSubmitted(false);
        setNewUser({
          matricule: "",
          nom_complet: "",
          nationality: "",
          genre: "",
          tel: "",
          mail: "",
          adresse: "",
          departement: "",
          poste: "",
          role: "",
          password: "Eco@2025"
        });
        setIsPopoverOpen(false);
      }, 2000);
      
    } catch (error) {
      console.error("Erreur d'inscription:", error);
      setErrors({
        form: error instanceof Error ? error.message : "Une erreur est survenue lors de l'inscription"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative">
      {/* Bouton pour ouvrir le formulaire */}
      <button 
        onClick={() => setIsPopoverOpen(true)}
        className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-md transition-colors duration-200"
      >
        <UserPlusIcon className="mr-2 h-5 w-5" />
        Inscrire un nouvel utilisateur
      </button>

      {/* Modal du formulaire */}
      <AnimatePresence>
        {isPopoverOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto m-4"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Inscrire un nouvel utilisateur</h2>
                <button
                  onClick={() => setIsPopoverOpen(false)}
                  className="text-gray-500 hover:text-gray-700 transition-colors p-1 rounded-full hover:bg-gray-100"
                  aria-label="Fermer"
                >
                  <XIcon className="h-6 w-6" />
                </button>
              </div>

              {formSubmitted ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center py-8 text-center"
                >
                  <div className="bg-green-100 rounded-full p-3 mb-4">
                    <CheckIcon className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Inscription réussie !</h3>
                  <p className="text-gray-600 mb-6">L'utilisateur a été ajouté avec succès.</p>
                </motion.div>
              ) : (
                <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
                  {errors.form && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 flex items-start">
                      <AlertCircleIcon className="h-5 w-5 mr-2 flex-shrink-0 mt-0.5" />
                      <p>{errors.form}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    {/* Matricule */}
                    <div>
                      <label htmlFor="matricule" className="block text-sm font-medium text-gray-700 mb-1">
                        Matricule *
                      </label>
                      <input
                        id="matricule"
                        type="text"
                        name="matricule"
                        value={newUser.matricule}
                        onChange={handleChange}
                        placeholder="Exemple: EMP-001"
                        className={`w-full p-3 border ${errors.matricule ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800`}
                      />
                      {errors.matricule && (
                        <p className="mt-1 text-sm text-red-600">{errors.matricule}</p>
                      )}
                    </div>

                    {/* Nom complet */}
                    <div>
                      <label htmlFor="nom_complet" className="block text-sm font-medium text-gray-700 mb-1">
                        Nom complet *
                      </label>
                      <input
                        id="nom_complet"
                        type="text"
                        name="nom_complet"
                        value={newUser.nom_complet}
                        onChange={handleChange}
                        placeholder="Prénom et nom de famille"
                        className={`w-full p-3 border ${errors.nom_complet ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800`}
                      />
                      {errors.nom_complet && (
                        <p className="mt-1 text-sm text-red-600">{errors.nom_complet}</p>
                      )}
                    </div>

                    {/* Nationalité */}
                    <div>
                      <label htmlFor="nationality" className="block text-sm font-medium text-gray-700 mb-1">
                        Nationalité
                      </label>
                      <input
                        id="nationality"
                        type="text"
                        name="nationality"
                        value={newUser.nationality}
                        onChange={handleChange}
                        placeholder="Ex: Française"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800"
                      />
                    </div>

                    {/* Genre */}
                    <div>
                      <label htmlFor="genre" className="block text-sm font-medium text-gray-700 mb-1">
                        Genre *
                      </label>
                      <select
                        id="genre"
                        name="genre"
                        value={newUser.genre}
                        onChange={handleChange}
                        className={`w-full p-3 border ${errors.genre ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-800`}
                      >
                        <option value="">Sélectionner un genre</option>
                        <option value="M">Masculin</option>
                        <option value="F">Féminin</option>
                      </select>
                      {errors.genre && (
                        <p className="mt-1 text-sm text-red-600">{errors.genre}</p>
                      )}
                    </div>

                    {/* Téléphone */}
                    <div>
                      <label htmlFor="tel" className="block text-sm font-medium text-gray-700 mb-1">
                        Téléphone *
                      </label>
                      <input
                        id="tel"
                        type="tel"
                        name="tel"
                        value={newUser.tel}
                        onChange={handleChange}
                        placeholder="+33 6 XX XX XX XX"
                        className={`w-full p-3 border ${errors.tel ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800`}
                      />
                      {errors.tel && (
                        <p className="mt-1 text-sm text-red-600">{errors.tel}</p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label htmlFor="mail" className="block text-sm font-medium text-gray-700 mb-1">
                        Email *
                      </label>
                      <input
                        id="mail"
                        type="email"
                        name="mail"
                        value={newUser.mail}
                        onChange={handleChange}
                        placeholder="exemple@domaine.com"
                        className={`w-full p-3 border ${errors.mail ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800`}
                      />
                      {errors.mail && (
                        <p className="mt-1 text-sm text-red-600">{errors.mail}</p>
                      )}
                    </div>

                    {/* Adresse */}
                    <div>
                      <label htmlFor="adresse" className="block text-sm font-medium text-gray-700 mb-1">
                        Adresse
                      </label>
                      <input
                        id="adresse"
                        type="text"
                        name="adresse"
                        value={newUser.adresse}
                        onChange={handleChange}
                        placeholder="N°, rue, ville, code postal"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800"
                      />
                    </div>

                    {/* Département */}
                    <div>
                      <label htmlFor="departement" className="block text-sm font-medium text-gray-700 mb-1">
                        Département *
                      </label>
                      <select
                        id="departement"
                        name="departement"
                        value={newUser.departement}
                        onChange={handleChange}
                        className={`w-full p-3 border ${errors.departement ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-800`}
                      >
                        <option value="">Sélectionner un département</option>
                        {departments.map((dept) => (
                          <option key={dept.id} value={dept.id}>{dept.titre}</option>
                        ))}
                      </select>
                      {errors.departement && (
                        <p className="mt-1 text-sm text-red-600">{errors.departement}</p>
                      )}
                    </div>

                    {/* Poste */}
                    <div>
                      <label htmlFor="poste" className="block text-sm font-medium text-gray-700 mb-1">
                        Poste *
                      </label>
                      <input
                        id="poste"
                        type="text"
                        name="poste"
                        value={newUser.poste}
                        onChange={handleChange}
                        placeholder="Ex: Développeur web"
                        className={`w-full p-3 border ${errors.poste ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-gray-800`}
                      />
                      {errors.poste && (
                        <p className="mt-1 text-sm text-red-600">{errors.poste}</p>
                      )}
                    </div>

                    {/* Rôle */}
                    <div>
                      <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                        Rôle *
                      </label>
                      <select
                        id="role"
                        name="role"
                        value={newUser.role}
                        onChange={handleChange}
                        className={`w-full p-3 border ${errors.role ? 'border-red-500' : 'border-gray-300'} rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white text-gray-800`}
                      >
                        <option value="">Sélectionner un rôle</option>
                        {roleOptions.map((role) => (
                          <option key={role.value} value={role.value}>{role.label}</option>
                        ))}
                      </select>
                      {errors.role && (
                        <p className="mt-1 text-sm text-red-600">{errors.role}</p>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 text-sm text-gray-600 mb-4">
                    Le mot de passe par défaut sera: <strong>Eco@2025</strong>
                  </div>

                  <div className="flex justify-end space-x-4 pt-4 border-t">
                    <button
                      type="button"
                      onClick={() => setIsPopoverOpen(false)}
                      className="px-6 py-3 bg-gray-200 text-gray-800 font-medium rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      onClick={handleAddUser}
                      disabled={isLoading}
                      className={`px-6 py-3 ${isLoading ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'} text-white font-medium rounded-lg transition-colors flex items-center`}
                    >
                      {isLoading ? (
                        <>
                          <LoaderIcon className="animate-spin mr-2 h-5 w-5" />
                          Inscription en cours...
                        </>
                      ) : (
                        <>
                          <UserPlusIcon className="mr-2 h-5 w-5" />
                          Inscrire l'utilisateur
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
