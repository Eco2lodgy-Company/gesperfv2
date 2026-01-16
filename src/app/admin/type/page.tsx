'use client';
import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PencilIcon, TrashIcon } from '@heroicons/react/outline';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function TypesPage() {
  // Updated type definition to match database schema
  const [types, setTypes] = useState<Array<{ id: number; type: string }>>([]);
  const [newtype, setNewType] = useState({
    type: '',
  });
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [editingType, setEditingType] = useState<{ id: number; type: string } | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    fetchTypes();
  }, []);

  const fetchTypes = async () => {
    try {
      const response = await fetch('/gesperf/api/projectType', { cache: 'no-store' });
      if (!response.ok) {
        throw new Error('Erreur lors de la récupération des types');
      }
      const data = await response.json();
      console.log("Actualisation des element..............")
      console.log("TAILLE : "+data.length)
      console.log(data)
      setTypes(data);
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'message' in error) {
        const e = error as { message: string };
        console.error(e.message);
      } else {
        console.error('Unknown error', error);
      }
      toast.error('Erreur lors de la récupération des types');
    }
  };

  const handleAddType = async () => {
    try {
      const response = await fetch('/gesperf/api/projectType/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newtype),
      });

      if (!response.ok) {
        throw new Error("Erreur lors de l'ajout du type");
      }
      await fetchTypes();
      setNewType({
        type: '',
      });
      setIsPopoverOpen(false);
      toast.success('Type ajouté avec succès');
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'message' in error) {
        const e = error as { message: string };
        console.error(e.message);
      } else {
        console.error('Unknown error', error);
      }
      toast.error("Erreur lors de l'ajout du type");
    }
  };

  const handleEditType = (type: { id: number; type: string }) => {
    setEditingType({ ...type });
    setIsEditModalOpen(true);
  };

  const handleUpdateType = async () => {
    if (!editingType) return;

    try {
      const response = await fetch('/gesperf/api/projectType/edit', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editingType),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la mise à jour du type');
      }

      await fetchTypes();

      setIsEditModalOpen(false);
      setEditingType(null);
      toast.success('Type mis à jour avec succès');
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'message' in error) {
        const e = error as { message: string };
        console.error(e.message);
      } else {
        console.error('Erreur Inconnue', error);
      }
      toast.error('Erreur lors de la mise à jour du type');
    }
  };

  const handleEditingInputChange = (field: string, value: string) => {
    if (editingType) {
      setEditingType((prev) => ({
        ...prev!,
        [field]: value,
      }));
    }
  };

  const handleDeleteType = async (id: number) => {
    const confirmDelete = window.confirm('Êtes-vous sûr de vouloir supprimer ce type ?');
    if (!confirmDelete) return;

    try {
      const response = await fetch(`/gesperf/api/projectType/delete?id=${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la suppression du type');
      }

      await fetchTypes();
      toast.success('Type supprimé avec succès');
    } catch (error: unknown) {
      if (error && typeof error === 'object' && 'message' in error) {
        const e = error as { message: string };
        console.error(e.message);
      } else {
        console.error('Erreur Inconnue', error);
      }
      toast.error('Erreur lors de la suppression du type');
    }
  };

  return (
    <div className='flex h-screen bg-gray-100'>
      <ToastContainer />
      <div className='flex-1 p-8'>
        <header className=' mb-2 flex flex-col sm:flex-row items-center justify-between p-6 bg-white shadow gap-4'>
          <div className='flex items-center'>
            <div className='lg:hidden w-8' />
            {/* Spacer for mobile */}
            <h2 className='text-xl font-bold text-gray-800 ml-4'>Type de Projet</h2>
          </div>
          <div className=''>
            <button
              onClick={() => setIsPopoverOpen(!isPopoverOpen)}
              className='p-3 bg-blue-600 text-white rounded-lg shadow-md hover:bg-blue-700 transition duration-300'
            >
              Ajouter un type
            </button>
          </div>
        </header>

        {/* Popup pour ajouter un type */}
        <AnimatePresence>
          {isPopoverOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'
            >
              <div className='bg-white shadow-2xl p-8 rounded-lg w-2/3 max-h-[90vh] overflow-y-auto'>
                <h2 className='text-2xl font-bold mb-6 text-gray-800'>Ajouter un type</h2>
                <form onSubmit={(e) => e.preventDefault()}>
                  <div className='grid grid-cols-1 gap-6'>
                    <div>
                      <label className='block text-sm font-medium text-gray-800 mb-2'>
                        Titre du type
                      </label>
                      <input
                        type='text'
                        value={newtype.type}
                        onChange={(e) => setNewType({ ...newtype, type: e.target.value })}
                        className='w-full p-2 border rounded-lg text-gray-800'
                      />
                    </div>
                  </div>
                  <div className='mt-6 flex justify-end space-x-4'>
                    <button
                      type='button'
                      onClick={() => setIsPopoverOpen(false)}
                      className='px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition duration-300'
                    >
                      Annuler
                    </button>
                    <button
                      type='button'
                      onClick={handleAddType}
                      className='px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-300'
                    >
                      Ajouter
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modal pour modifier un type */}
        <AnimatePresence>
          {isEditModalOpen && editingType && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'
            >
              <div className='bg-white shadow-2xl p-8 rounded-lg w-2/3 max-h-[90vh] overflow-y-auto'>
                <h2 className='text-2xl font-bold mb-6 text-gray-800'>Modifier le type</h2>
                <form onSubmit={(e) => e.preventDefault()}>
                  <div className='grid grid-cols-1 gap-6'>
                    <div>
                      <label className='block text-sm font-medium text-gray-700 mb-2'>
                        Titre du type
                      </label>
                      <input
                        type='text'
                        value={editingType.type}
                        onChange={(e) => handleEditingInputChange('type', e.target.value)}
                        className='w-full p-2 border rounded-lg text-gray-800'
                      />
                    </div>
                  </div>
                  <div className='mt-6 flex justify-end space-x-4'>
                    <button
                      type='button'
                      onClick={() => {
                        setIsEditModalOpen(false);
                        setEditingType(null);
                      }}
                      className='px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition duration-300'
                    >
                      Annuler
                    </button>
                    <button
                      type='button'
                      onClick={handleUpdateType}
                      className='px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-300'
                    >
                      Modifier
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className='space-y-4'>
          {types.map((type) => (
            <div
              key={type.id}
              className='flex justify-between items-center p-4 bg-white shadow rounded-lg'
            >
              <span className='text-lg font-medium text-gray-800'>{type.type}</span>
              <div className='space-x-4'>
                <button
                  onClick={() => handleEditType(type)}
                  className='text-blue-600 hover:text-blue-700 transition duration-300'
                >
                  <PencilIcon className='w-5 h-5' />
                </button>
                <button
                  onClick={() => handleDeleteType(type.id)}
                  className='text-red-600 hover:text-red-700 transition duration-300'
                >
                  <TrashIcon className='w-5 h-5' />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
