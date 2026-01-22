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

interface Task {
    id: number;
    libelle: string;
    niveau: number;
    id_user: number;
    id_projet: number;
    echeance: number;
    datedebut: string;
    status: string;
    departementId: number;
    priorite: number;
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

interface ModifierTacheProps {
    isOpen: boolean;
    onClose: () => void;
    onTaskUpdated?: () => void;
    task: Task;
}

export default function ModifierTache({ isOpen, onClose, onTaskUpdated, task }: ModifierTacheProps) {
    const [users, setUsers] = useState<User[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [editedTask, setEditedTask] = useState<Task>(task);

    useEffect(() => {
        setEditedTask(task);
    }, [task]);

    const fetchData = async (
        endpoint: string,
        setter: React.Dispatch<React.SetStateAction<any[]>>
    ) => {
        try {
            const response = await fetch(endpoint);
            if (!response.ok) {
                console.error(`Fetch failed for ${endpoint}: ${response.status}`);
                return;
            }
            const result = await response.json();
            // Handle new standardized format: { success: true, data: [...] }
            setter(result.data || result);
        } catch (error) {
            console.error(`Error fetching ${endpoint}:`, error);
        }
    };

    useEffect(() => {
        const timestamp = Date.now();
        fetchData(`/gesperf/api/users?t=${timestamp}`, setUsers);
        fetchData(`/gesperf/api/projects?t=${timestamp}`, setProjects);
        fetchData(`/gesperf/api/departement?t=${timestamp}`, setDepartments);
    }, []);

    const handleUpdateTask = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!editedTask.libelle.trim()) {
            toast.error('Le libellé est requis');
            return;
        }

        try {
            const response = await fetch('/gesperf/api/tache/edit', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(editedTask),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || "Erreur lors de la mise à jour");
            }

            toast.success('Tâche mise à jour avec succès');
            onTaskUpdated?.();
            onClose();
        } catch (error: any) {
            toast.error(`Erreur: ${error.message}`);
            console.error(error);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className='sm:max-w-2xl bg-white text-black'>
                <DialogHeader>
                    <DialogTitle className='text-xl font-semibold'>Modifier la tâche</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleUpdateTask} className='space-y-4'>
                    <div className='grid grid-cols-2 gap-4'>
                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>Libellé</label>
                            <input
                                type='text'
                                value={editedTask.libelle}
                                onChange={(e) => setEditedTask({ ...editedTask, libelle: e.target.value })}
                                className='w-full p-2 border rounded-lg'
                                aria-label="Libellé de la tâche"
                                title="Libellé de la tâche"
                                placeholder="Entrez le libellé"
                                required
                            />
                        </div>

                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>Niveau</label>
                            <select
                                value={editedTask.niveau}
                                onChange={(e) => setEditedTask({ ...editedTask, niveau: Number(e.target.value) })}
                                className='w-full p-2 border rounded-lg'
                                aria-label="Niveau de difficulté"
                                title="Niveau de difficulté"
                                required
                            >
                                <option value={1}>Facile</option>
                                <option value={2}>Moyen</option>
                                <option value={3}>Difficile</option>
                            </select>
                        </div>

                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>Projet</label>
                            <select
                                value={editedTask.id_projet}
                                onChange={(e) => setEditedTask({ ...editedTask, id_projet: Number(e.target.value) })}
                                className='w-full p-2 border rounded-lg'
                                aria-label="Projet"
                                title="Projet"
                                required
                            >
                                <option value={0}>Choisissez le projet</option>
                                {projects.map((pro) => (
                                    <option key={pro.id} value={pro.id}>
                                        {pro.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>Échéance (jours)</label>
                            <input
                                type='number'
                                value={editedTask.echeance}
                                onChange={(e) => setEditedTask({ ...editedTask, echeance: Number(e.target.value) })}
                                className='w-full p-2 border rounded-lg'
                                aria-label="Échéance en jours"
                                title="Échéance en jours"
                                placeholder="Ex: 5"
                                required
                            />
                        </div>

                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>Date de début</label>
                            <input
                                type='date'
                                value={editedTask.datedebut ? new Date(editedTask.datedebut).toISOString().split('T')[0] : ''}
                                onChange={(e) => setEditedTask({ ...editedTask, datedebut: e.target.value })}
                                className='w-full p-2 border rounded-lg'
                                aria-label="Date de début"
                                title="Date de début"
                                required
                            />
                        </div>

                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>Département</label>
                            <select
                                value={editedTask.departementId}
                                onChange={(e) => setEditedTask({ ...editedTask, departementId: Number(e.target.value) })}
                                className='w-full p-2 border rounded-lg'
                                aria-label="Département"
                                title="Département"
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

                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>Priorité</label>
                            <select
                                value={editedTask.priorite}
                                onChange={(e) => setEditedTask({ ...editedTask, priorite: Number(e.target.value) })}
                                className='w-full p-2 border rounded-lg'
                                aria-label="Priorité"
                                title="Priorité"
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
                                value={editedTask.id_user}
                                onChange={(e) => setEditedTask({ ...editedTask, id_user: Number(e.target.value) })}
                                className='w-full p-2 border rounded-lg'
                                aria-label="Utilisateur"
                                title="Utilisateur"
                                required
                            >
                                <option value={0}>Choisissez un utilisateur</option>
                                {users.map((user) => (
                                    <option key={user.id} value={user.id}>
                                        {user.nom_complet}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-2'>Statut</label>
                            <select
                                value={editedTask.status}
                                onChange={(e) => setEditedTask({ ...editedTask, status: e.target.value })}
                                className='w-full p-2 border rounded-lg'
                                aria-label="Statut"
                                title="Statut"
                                required
                            >
                                <option value="pending">En attente</option>
                                <option value="in progress">En cours</option>
                                <option value="completed">Terminé</option>
                            </select>
                        </div>
                    </div>

                    <DialogFooter className='flex justify-end space-x-2 mt-4'>
                        <Button type='button' variant='outline' onClick={onClose}>
                            Annuler
                        </Button>
                        <Button type='submit' className='bg-blue-600 hover:bg-blue-700 text-white'>
                            Mettre à jour
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
