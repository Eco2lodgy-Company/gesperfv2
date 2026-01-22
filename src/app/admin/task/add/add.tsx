'use client';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';

// Comprehensive Type Definitions
interface Task {
  id_tache?: number;
  libelle: string;
  niveau: number;
  id: number;
  id_projet: number;
  echeance: number;
  datedebut: string;
  status: string;
  departement: number;
  priorite: number;
  id_user: number;
}

interface User {
  id: number;
  nom_complet: string;
}

interface Project {
  id: number;
  name: string;
}

interface Department {
  id: number;
  titre: string;
}

interface AjouterTacheProps {
  isOpen: boolean;
  onClose: () => void;
  onTaskAdded?: () => void;
}

export default function AjouterTache({ isOpen, onClose, onTaskAdded }: AjouterTacheProps) {
  // State Management
  const [users, setUsers] = useState<User[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [newTask, setNewTask] = useState<Task>({
    libelle: '',
    niveau: 1,
    id: 0,
    echeance: 1,
    id_projet: 0,
    datedebut: '',
    status: 'pending',
    departement: 0,
    priorite: 1,
    id_user: 0,
  });

  // Fetch Data Functions
  const fetchData = async (
    endpoint: string,
    setter: React.Dispatch<React.SetStateAction<any[]>>
  ) => {
    try {
      console.log(`Fetching from: ${endpoint}`);
      const response = await fetch(endpoint);

      if (!response.ok) {
        const text = await response.text();
        console.error(`Fetch failed for ${endpoint}: ${response.status} ${response.statusText}`, text.substring(0, 100));
        toast.error(`Erreur ${response.status}: ${endpoint}`);
        return;
      }

      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        const result = await response.json();
        setter(result.data || result);
      } else {
        const text = await response.text();
        console.error(`Response for ${endpoint} is not JSON:`, text.substring(0, 100));
        toast.error(`Format invalide pour ${endpoint}`);
      }
    } catch (error) {
      console.error(`Erreur réseau pour ${endpoint}:`, error);
      toast.error(`Erreur réseau: ${endpoint}`);
    }
  };

  // Fetch all necessary data on component mount
  useEffect(() => {
    const timestamp = Date.now();
    fetchData(`/gesperf/api/users?t=${timestamp}`, setUsers);
    fetchData(`/gesperf/api/projects?t=${timestamp}`, setProjects);
    fetchData(`/gesperf/api/departement?t=${timestamp}`, setDepartments);
  }, []);

  // Handle Task Submission
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic validation
    if (!newTask.libelle.trim()) {
      toast.error('Le libellé est requis');
      return;
    }

    try {
      const response = await fetch('/gesperf/api/tache/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newTask),
      });

      if (!response.ok) {
        throw new Error("Erreur lors de l'ajout de la tâche");
      }

      toast.success('Tâche ajoutée avec succès');

      // Reset form and close dialog
      setNewTask({
        libelle: '',
        niveau: 1,
        id: 0,
        echeance: 1,
        id_projet: 0,
        datedebut: '',
        status: 'pending',
        departement: 0,
        priorite: 1,
        id_user: 0,
      });

      // Optional callback for parent component
      onTaskAdded?.();
      onClose();
    } catch (error) {
      toast.error("Erreur lors de l'ajout de la tâche");
      console.error(error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='sm:max-w-2xl bg-white text-black'>
        <DialogHeader>
          <DialogTitle className='text-xl font-semibold'>Ajouter une activité</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleAddTask} className='space-y-4'>
          <div className='grid grid-cols-2 gap-4'>
            {/* Libellé */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>Libellé</label>
              <input
                type='text'
                value={newTask.libelle}
                onChange={(e) => setNewTask({ ...newTask, libelle: e.target.value })}
                className='w-full p-2 border rounded-lg'
                aria-label="Libellé de la tâche"
                placeholder="Ex: Rédaction de rapport"
                required
              />
            </div>

            {/* Niveau */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>Niveau</label>
              <select
                value={newTask.niveau}
                onChange={(e) => setNewTask({ ...newTask, niveau: Number(e.target.value) })}
                className='w-full p-2 border rounded-lg'
                aria-label="Niveau de difficulté"
                required
              >
                <option value={1}>Facile</option>
                <option value={2}>Moyen</option>
                <option value={3}>Difficile</option>
              </select>
            </div>

            {/* Projet */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>Projet</label>
              <select
                value={newTask.id_projet || 0}
                onChange={(e) => setNewTask({ ...newTask, id_projet: Number(e.target.value) })}
                className='w-full p-2 border rounded-lg text-black'
                aria-label="Sélectionner un projet"
              >
                <option value=''>Choisissez le projet</option>
                {projects.map((pro) => (
                  <option key={pro.id} value={pro.id}>
                    {pro.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Échéance */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>
                Échéance (jours)
              </label>
              <input
                type='number'
                value={newTask.echeance}
                onChange={(e) => setNewTask({ ...newTask, echeance: Number(e.target.value) })}
                className='w-full p-2 border rounded-lg'
                aria-label="Échéance en jours"
                placeholder="Ex: 5"
                required
              />
            </div>

            {/* Date de début */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>Date de début</label>
              <input
                type='date'
                value={newTask.datedebut}
                onChange={(e) => setNewTask({ ...newTask, datedebut: e.target.value })}
                className='w-full p-2 border rounded-lg'
                aria-label="Date de début"
                required
              />
            </div>

            {/* Département */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>Département</label>
              <select
                value={newTask.departement || 0}
                onChange={(e) => setNewTask({ ...newTask, departement: Number(e.target.value) })}
                className='w-full p-2 border rounded-lg'
                aria-label="Département"
                required
              >
                <option value={0}>Choisissez le département</option>
                {departments.map((dep) => (
                  <option key={dep.id} value={dep.id}>
                    {dep.titre}
                  </option>
                ))}
              </select>
            </div>

            {/* Priorité */}
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>Priorité</label>
              <select
                value={newTask.priorite}
                onChange={(e) => setNewTask({ ...newTask, priorite: Number(e.target.value) })}
                className='w-full p-2 border rounded-lg'
                aria-label="Priorité de la tâche"
                required
              >
                <option value={1}>Basse</option>
                <option value={2}>Moyenne</option>
                <option value={3}>Élevée</option>
              </select>
            </div>

            <div>
              <label className='block text-sm font-medium text-gray-700 mb-2'>Utilisateur</label>
              <select
                value={newTask.id_user || ''}
                onChange={(e) => setNewTask({ ...newTask, id_user: Number(e.target.value) })}
                className='w-full p-2 border rounded-lg'
                aria-label="Sélectionner un utilisateur"
                required
              >
                <option value=''>Sélectionnez un utilisateur</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.nom_complet}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <DialogFooter className='flex justify-end space-x-2 mt-4'>
            <Button
              type='button'
              variant='outline'
              className='bg-red-500 text-white'
              onClick={onClose}
            >
              Annuler
            </Button>
            <Button type='submit' className='bg-blue-600 hover:bg-blue-700 text-white'>
              Ajouter
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
