"use client";
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast, Toaster } from 'sonner';
import { useRouter } from 'next/navigation';

import {
    Plus, Calendar, Clock, FileText, X, Check, XCircle, Loader2,
    Filter, Search, ChevronDown, RefreshCw, CalendarDays,
    ThumbsUp, ThumbsDown, AlertCircle, Info, CheckCircle, Trophy, User,
    Eye, Trash2
} from 'lucide-react';
import { format, differenceInDays, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function AdminPermissionPage() {
    const [loading, setLoading] = useState(true);
    const [permissions, setPermissions] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    // États pour le refus
    const [isRejectFormOpen, setIsRejectFormOpen] = useState(false);
    const [rejectPermissionId, setRejectPermissionId] = useState(null);
    const [rejectMotif, setRejectMotif] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // États pour Voir et Supprimer
    const [viewPermission, setViewPermission] = useState(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deletePermissionId, setDeletePermissionId] = useState(null);

    const router = useRouter();

    // Styles d'animation communs
    const fadeIn = {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchLeaves();
        }, 1000);
        return () => clearTimeout(timer);
    }, []);

    const fetchLeaves = async () => {
        setLoading(true);
        try {
            const response = await fetch('/gesperf/api/permission');
            if (!response.ok) throw new Error('Erreur lors de la récupération des informations');
            const data = await response.json();
            setPermissions(data);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const filteredPermissions = permissions.filter(permission => {
        const userName = permission.user?.nom_complet?.toLowerCase() || '';
        const userMatricule = permission.user?.matricule?.toLowerCase() || '';
        const motif = permission.motif?.toLowerCase() || '';
        const type = permission.type?.toLowerCase() || '';
        const searchLower = searchTerm.toLowerCase();

        const matchesSearch = userName.includes(searchLower) ||
            userMatricule.includes(searchLower) ||
            motif.includes(searchLower) ||
            type.includes(searchLower);

        const matchesStatus = filterStatus === 'all' || permission.status === filterStatus;

        return matchesSearch && matchesStatus;
    });

    const handleAcceptPermission = async (permissionId) => {
        try {
            const response = await fetch(`/gesperf/api/headside/permissions/update/accorded/${permissionId}`, {
                method: "PUT",
                body: JSON.stringify({ status: "Accordé" }),
                headers: { "Content-Type": "application/json" },
            });

            if (!response.ok) throw new Error("Erreur lors de la mise à jour du statut");

            toast.success("Permission accordée avec succès");
            fetchLeaves();
        } catch (err) {
            console.error("Error updating permission:", err);
            toast.error("Une erreur est survenue");
        }
    }

    const handleRejectPermission = async (permissionId) => {
        if (!rejectMotif) {
            toast.error('Veuillez saisir un motif de refus');
            return;
        }

        try {
            setIsSubmitting(true);
            const response = await fetch(`/gesperf/api/headside/permissions/update/rejected/${permissionId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: 'Refusé',
                    rejectMotif: rejectMotif,
                }),
            });

            if (!response.ok) throw new Error('Erreur lors du refus de la permission');

            toast.success('Permission refusée avec succès');
            setIsRejectFormOpen(false);
            setRejectMotif('');
            fetchLeaves();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeletePermission = async () => {
        if (!deletePermissionId) return;

        try {
            const response = await fetch(`/gesperf/api/permission/${deletePermissionId}`, {
                method: 'DELETE'
            });

            if (!response.ok) throw new Error('Erreur lors de la suppression');

            toast.success('Permission supprimée avec succès');
            setIsDeleteModalOpen(false);
            setDeletePermissionId(null);
            fetchLeaves();
        } catch (error) {
            toast.error("Erreur: " + error.message);
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'En attente': return 'bg-amber-100 text-amber-800 border border-amber-200';
            case 'Accordé': return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
            case 'Refusé': return 'bg-rose-100 text-rose-800 border border-rose-200';
            default: return 'bg-gray-100 text-gray-800 border border-gray-200';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'En attente': return <Clock className="w-4 h-4 mr-1.5" />;
            case 'Accordé': return <Check className="w-4 h-4 mr-1.5" />;
            case 'Refusé': return <X className="w-4 h-4 mr-1.5" />;
            default: return null;
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen bg-gray-50">
            <Toaster position="top-right" richColors expand={true} />

            <div className="flex-1 flex flex-col p-8">
                {/* Header */}
                <header className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold flex items-center text-gray-900">
                                <CalendarDays className="w-7 h-7 mr-3 text-blue-600" />
                                Gestion des Permissions - Admin
                            </h2>
                            <p className="mt-1 text-gray-500">Vue d'ensemble et gestion des demandes</p>
                        </div>
                    </div>
                </header>

                {/* Filters */}
                <div className="bg-white p-4 rounded-xl shadow-sm mb-6 flex flex-col md:flex-row items-center gap-4">
                    <div className="relative flex-1 w-full">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Rechercher (Utilisateur, Motif...)"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                    </div>

                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="w-full md:w-auto bg-gray-50 border border-gray-200 rounded-lg px-4 py-2.5 pr-10 outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">Tous les statuts</option>
                        <option value="En attente">En attente</option>
                        <option value="Accordé">Accordé</option>
                        <option value="Refusé">Refusé</option>
                    </select>

                    <button
                        onClick={() => fetchLeaves()}
                        className="p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                        <RefreshCw className="w-5 h-5" />
                    </button>
                </div>

                {/* Table */}
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Utilisateur</th>
                                    <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Motif</th>
                                    <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Période</th>
                                    <th className="px-6 py-3.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statut</th>
                                    <th className="px-6 py-3.5 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredPermissions.length > 0 ? (
                                    filteredPermissions.map((permission) => {
                                        const duration = differenceInDays(parseISO(permission.datefin), parseISO(permission.datedebut)) + 1;
                                        return (
                                            <tr key={permission.id_p || permission.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold mr-3">
                                                            {permission.user?.nom_complet?.charAt(0) || <User size={16} />}
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-medium text-gray-900">{permission.user?.nom_complet || 'Inconnu'}</div>
                                                            <div className="text-xs text-gray-500">{permission.user?.matricule}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{permission.type}</td>
                                                <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate" title={permission.motif}>{permission.motif}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                                                    {format(parseISO(permission.datedebut), 'dd/MM/yyyy')} - {format(parseISO(permission.datefin), 'dd/MM/yyyy')}
                                                    <div className="text-xs text-gray-400">({duration} jours)</div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${getStatusColor(permission.status)}`}>
                                                        {getStatusIcon(permission.status)}
                                                        {permission.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                                    <div className="flex items-center justify-center gap-2">
                                                        {/* Bouton Voir - Toujours visible */}
                                                        <button
                                                            onClick={() => { setViewPermission(permission); setIsViewModalOpen(true); }}
                                                            className="p-1.5 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                                                            title="Voir les détails"
                                                        >
                                                            <Eye className="w-5 h-5" />
                                                        </button>

                                                        {/* Boutons Validation - Seulement si En attente */}
                                                        {permission.status === 'En attente' && (
                                                            <>
                                                                <button
                                                                    onClick={() => handleAcceptPermission(permission.id || permission.id_p)}
                                                                    className="p-1.5 rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                                                                    title="Accorder"
                                                                >
                                                                    <ThumbsUp className="w-5 h-5" />
                                                                </button>
                                                                <button
                                                                    onClick={() => {
                                                                        setRejectPermissionId(permission.id || permission.id_p);
                                                                        setIsRejectFormOpen(true);
                                                                    }}
                                                                    className="p-1.5 rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors"
                                                                    title="Refuser"
                                                                >
                                                                    <ThumbsDown className="w-5 h-5" />
                                                                </button>
                                                            </>
                                                        )}

                                                        {/* Bouton Supprimer - Toujours visible pour Admin */}
                                                        <button
                                                            onClick={() => { setDeletePermissionId(permission.id || permission.id_p); setIsDeleteModalOpen(true); }}
                                                            className="p-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600 transition-colors"
                                                            title="Supprimer"
                                                        >
                                                            <Trash2 className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-12 text-center text-gray-500">
                                            Aucune permission trouvée.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* View Modal */}
            <AnimatePresence>
                {isViewModalOpen && viewPermission && (
                    <motion.div
                        {...fadeIn}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
                        onClick={() => setIsViewModalOpen(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-white rounded-xl p-6 w-full max-w-lg shadow-xl"
                        >
                            <div className="flex justify-between items-start mb-6">
                                <h3 className="text-xl font-bold text-gray-900">Détails de la demande</h3>
                                <button
                                    onClick={() => setIsViewModalOpen(false)}
                                    className="p-1 rounded-full hover:bg-gray-100 text-gray-500"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm text-gray-500 block mb-1">Employé</label>
                                        <p className="font-medium text-gray-900">{viewPermission.user?.nom_complet || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-500 block mb-1">Matricule</label>
                                        <p className="font-medium text-gray-900">{viewPermission.user?.matricule || 'N/A'}</p>
                                    </div>
                                </div>

                                <div className="border-t border-gray-100 my-4 pt-4">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-sm text-gray-500 block mb-1">Type de permission</label>
                                            <p className="font-medium text-gray-900">{viewPermission.type}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500 block mb-1">Statut actuel</label>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(viewPermission.status)}`}>
                                                {viewPermission.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="text-sm text-gray-500 block mb-1">Période</label>
                                    <p className="font-medium text-gray-900 flex items-center">
                                        <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                        {format(parseISO(viewPermission.datedebut), 'dd MMMM yyyy', { locale: fr })} - {format(parseISO(viewPermission.datefin), 'dd MMMM yyyy', { locale: fr })}
                                        <span className="ml-2 text-sm text-gray-500">
                                            ({differenceInDays(parseISO(viewPermission.datefin), parseISO(viewPermission.datedebut)) + 1} jours)
                                        </span>
                                    </p>
                                </div>

                                <div className="bg-gray-50 p-4 rounded-lg">
                                    <label className="text-sm text-gray-500 block mb-1">Motif de la demande</label>
                                    <p className="text-gray-700">{viewPermission.motif}</p>
                                </div>

                                {viewPermission.motif_refus && (
                                    <div className="bg-red-50 p-4 rounded-lg border border-red-100">
                                        <label className="text-sm text-red-700 block mb-1 font-medium">Motif du refus</label>
                                        <p className="text-red-900">{viewPermission.motif_refus}</p>
                                    </div>
                                )}
                            </div>

                            <div className="mt-8 flex justify-end">
                                <button
                                    onClick={() => setIsViewModalOpen(false)}
                                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg font-medium transition-colors"
                                >
                                    Fermer
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {isDeleteModalOpen && (
                    <motion.div
                        {...fadeIn}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
                        onClick={() => setIsDeleteModalOpen(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-white rounded-xl p-6 w-full max-w-sm shadow-xl"
                        >
                            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mx-auto mb-4">
                                <AlertCircle className="w-6 h-6 text-red-600" />
                            </div>

                            <h3 className="text-lg font-bold text-center text-gray-900 mb-2">Confirmer la suppression</h3>
                            <p className="text-center text-gray-500 mb-6">
                                Êtes-vous sûr de vouloir supprimer cette demande ? Cette action est irréversible.
                            </p>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setIsDeleteModalOpen(false)}
                                    className="flex-1 py-2 rounded-lg border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={handleDeletePermission}
                                    className="flex-1 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 font-medium"
                                >
                                    Supprimer
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Reject Modal */}
            <AnimatePresence>
                {isRejectFormOpen && (
                    <motion.div
                        {...fadeIn}
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
                        onClick={() => setIsRejectFormOpen(false)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            onClick={e => e.stopPropagation()}
                            className="bg-white rounded-xl p-6 w-full max-w-md shadow-xl"
                        >
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Motif du refus</h3>
                            <textarea
                                value={rejectMotif}
                                onChange={(e) => setRejectMotif(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:ring-2 focus:ring-rose-500 mb-4"
                                rows="4"
                                placeholder="Pourquoi refusez-vous cette demande ?"
                            />
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setIsRejectFormOpen(false)}
                                    className="flex-1 py-2 rounded-lg border border-gray-300 hover:bg-gray-50"
                                >
                                    Annuler
                                </button>
                                <button
                                    onClick={() => handleRejectPermission(rejectPermissionId)}
                                    disabled={isSubmitting}
                                    className="flex-1 py-2 rounded-lg bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50"
                                >
                                    {isSubmitting ? 'Traitement...' : 'Confirmer Refus'}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
