'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Trash2, Edit2, Save, X, Image as ImageIcon,
    Megaphone, Calendar, Palette, CheckCircle, Loader2, AlertCircle
} from 'lucide-react';
import { toast, Toaster } from 'sonner';

export default function AdminAnnouncementsPage() {
    const [announcements, setAnnouncements] = useState([]);
    const [settings, setSettings] = useState({ loginBackgroundImage: '/loginpg.png' });
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [currentAnnouncement, setCurrentAnnouncement] = useState({
        content: '',
        color: '#3b82f6',
        startDate: '',
        endDate: '',
        active: true
    });
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [annRes, setRes] = await Promise.all([
                fetch('/gesperf/api/announcements'),
                fetch('/gesperf/api/settings')
            ]);

            const annData = await annRes.json();
            const setData = await setRes.json();

            setAnnouncements(Array.isArray(annData) ? annData : []);
            setSettings(setData);
        } catch (error) {
            toast.error("Erreur lors du chargement des données");
        } finally {
            setLoading(false);
        }
    };

    const handleSaveAnnouncement = async () => {
        if (!currentAnnouncement.content) {
            toast.error("Le message ne peut pas être vide");
            return;
        }

        try {
            const method = currentAnnouncement.id ? 'PUT' : 'POST';
            const url = currentAnnouncement.id
                ? `/gesperf/api/announcements/${currentAnnouncement.id}`
                : '/gesperf/api/announcements';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(currentAnnouncement)
            });

            if (!response.ok) throw new Error("Erreur de sauvegarde");

            toast.success(currentAnnouncement.id ? "Annonce modifiée" : "Annonce créée");
            setIsEditing(false);
            setCurrentAnnouncement({ content: '', color: '#3b82f6', startDate: '', endDate: '', active: true });
            fetchData();
        } catch (error) {
            toast.error("Erreur: " + error.message);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Voulez-vous vraiment supprimer cette annonce ?")) return;

        try {
            await fetch(`/gesperf/api/announcements/${id}`, { method: 'DELETE' });
            toast.success("Annonce supprimée");
            fetchData();
        } catch (error) {
            toast.error("Erreur suppression");
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('/gesperf/api/upload', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();

            if (data.url) {
                // Update settings
                await fetch('/gesperf/api/settings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ loginBackgroundImage: data.url })
                });

                setSettings(prev => ({ ...prev, loginBackgroundImage: data.url }));
                toast.success("Image d'arrière-plan mise à jour");
            }
        } catch (error) {
            toast.error("Erreur lors de l'upload");
        } finally {
            setUploading(false);
        }
        const handleAnnouncementImageUpload = async (e) => {
            const file = e.target.files[0];
            if (!file) return;

            setUploading(true);
            const formData = new FormData();
            formData.append('file', file);

            try {
                const res = await fetch('/gesperf/api/upload', {
                    method: 'POST',
                    body: formData
                });
                const data = await res.json();

                if (data.url) {
                    setCurrentAnnouncement(prev => ({ ...prev, imageUrl: data.url }));
                    toast.success("Image chargée");
                }
            } catch (error) {
                toast.error("Erreur upload image");
            } finally {
                setUploading(false);
            }
        };

        return (
            <div className="p-8 max-w-6xl mx-auto">
                <Toaster position="top-right" richColors />

                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                        <Megaphone className="w-8 h-8 text-blue-600" />
                        Gestion des Annonces & Apparence
                    </h1>
                    <p className="text-gray-500 mt-2">Gérez les messages défilants et l'arrière-plan de la page de connexion.</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Configuration Arrière-plan */}
                    <div className="lg:col-span-1 space-y-6">
                        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                <ImageIcon className="w-5 h-5 text-indigo-600" />
                                Arrière-plan Login
                            </h2>

                            <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-100 mb-4 border-2 border-dashed border-gray-300 group">
                                {settings.loginBackgroundImage ? (
                                    <img
                                        src={settings.loginBackgroundImage}
                                        alt="Login Background"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                                        Aucune image
                                    </div>
                                )}

                                <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white font-medium">
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                    {uploading ? <Loader2 className="animate-spin" /> : "Changer l'image"}
                                </label>
                            </div>
                            <p className="text-xs text-gray-500 text-center">
                                Cliquez sur l'image pour en charger une nouvelle.
                                <br />Format recommandé : 1920x1080
                            </p>
                        </div>
                    </div>

                    {/* Gestion des Annonces */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                                <h2 className="text-lg font-bold text-gray-800">Messages d'annonce</h2>
                                <button
                                    onClick={() => {
                                        setCurrentAnnouncement({ content: '', color: '#3b82f6', startDate: '', endDate: '', active: true, imageUrl: '' });
                                        setIsEditing(true);
                                    }}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 text-sm font-medium transition-colors"
                                >
                                    <Plus className="w-4 h-4" />
                                    Nouvelle annonce
                                </button>
                            </div>

                            {loading ? (
                                <div className="p-8 text-center text-gray-500">Chargement...</div>
                            ) : (
                                <div className="divide-y divide-gray-100">
                                    {announcements.length === 0 ? (
                                        <div className="p-8 text-center text-gray-400 flex flex-col items-center">
                                            <Megaphone className="w-12 h-12 mb-2 opacity-20" />
                                            <p>Aucune annonce active.</p>
                                        </div>
                                    ) : (
                                        announcements.map((ann) => (
                                            <div key={ann.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                                <div className="flex items-center gap-4 flex-1">
                                                    {ann.imageUrl && (
                                                        <img src={ann.imageUrl} alt="Annonce" className="w-16 h-16 object-cover rounded-lg border border-gray-200" />
                                                    )}
                                                    <div className="flex-1 mr-4">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span
                                                                className="w-3 h-3 rounded-full"
                                                                style={{ backgroundColor: ann.color }}
                                                            />
                                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${ann.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                                                {ann.active ? 'Actif' : 'Inactif'}
                                                            </span>
                                                            {ann.startDate && (
                                                                <span className="text-xs text-gray-400 flex items-center gap-1">
                                                                    <Calendar className="w-3 h-3" />
                                                                    {new Date(ann.startDate).toLocaleDateString()} - {ann.endDate ? new Date(ann.endDate).toLocaleDateString() : 'Indéfini'}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <p className="text-gray-800 font-medium">{ann.content}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => { setCurrentAnnouncement(ann); setIsEditing(true); }}
                                                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(ann.id)}
                                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Modal Édition/Création */}
                <AnimatePresence>
                    {isEditing && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                            onClick={() => setIsEditing(false)}
                        >
                            <motion.div
                                initial={{ scale: 0.95, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                exit={{ scale: 0.95, opacity: 0 }}
                                onClick={e => e.stopPropagation()}
                                className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden max-h-[90vh] overflow-y-auto"
                            >
                                <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                                    <h3 className="text-lg font-bold text-gray-900">
                                        {currentAnnouncement.id ? 'Modifier l\'annonce' : 'Nouvelle annonce'}
                                    </h3>
                                    <button onClick={() => setIsEditing(false)} className="text-gray-400 hover:text-gray-600">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="p-6 space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                                        <textarea
                                            className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
                                            rows="3"
                                            value={currentAnnouncement.content}
                                            onChange={e => setCurrentAnnouncement(prev => ({ ...prev, content: e.target.value }))}
                                            placeholder="Votre message ici..."
                                        />
                                    </div>

                                    {/* Ajout Champ Image pour l'annonce */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Image (Optionnel)</label>
                                        <div className="flex items-center gap-4">
                                            <div className="relative w-24 h-24 bg-gray-100 rounded-lg border border-dashed border-gray-300 overflow-hidden flex items-center justify-center group cursor-pointer">
                                                {currentAnnouncement.imageUrl ? (
                                                    <img src={currentAnnouncement.imageUrl} className="w-full h-full object-cover" alt="Preview" />
                                                ) : (
                                                    <ImageIcon className="text-gray-400" />
                                                )}
                                                <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" onChange={handleAnnouncementImageUpload} />
                                                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                                    <Edit2 className="text-white w-5 h-5" />
                                                </div>
                                            </div>
                                            <div className="flex-1">
                                                <p className="text-xs text-gray-500">Ajoutez une image pour illustrer cette annonce.</p>
                                                {currentAnnouncement.imageUrl && (
                                                    <button
                                                        onClick={() => setCurrentAnnouncement(prev => ({ ...prev, imageUrl: '' }))}
                                                        className="text-xs text-red-500 mt-2 hover:underline"
                                                    >
                                                        Supprimer l'image
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Couleur</label>
                                            <div className="flex items-center gap-2">
                                                <input
                                                    type="color"
                                                    value={currentAnnouncement.color}
                                                    onChange={e => setCurrentAnnouncement(prev => ({ ...prev, color: e.target.value }))}
                                                    className="w-8 h-8 rounded border-0 cursor-pointer"
                                                />
                                                <span className="text-sm text-gray-500">{currentAnnouncement.color}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-end">
                                            <label className="flex items-center gap-2 cursor-pointer p-2 rounded hover:bg-gray-100 w-full">
                                                <input
                                                    type="checkbox"
                                                    checked={currentAnnouncement.active}
                                                    onChange={e => setCurrentAnnouncement(prev => ({ ...prev, active: e.target.checked }))}
                                                    className="w-4 h-4 text-blue-600 rounded"
                                                />
                                                <span className="text-sm font-medium text-gray-700">Actif</span>
                                            </label>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Date de début</label>
                                            <input
                                                type="date"
                                                value={currentAnnouncement.startDate ? currentAnnouncement.startDate.split('T')[0] : ''}
                                                onChange={e => setCurrentAnnouncement(prev => ({ ...prev, startDate: e.target.value }))}
                                                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin</label>
                                            <input
                                                type="date"
                                                value={currentAnnouncement.endDate ? currentAnnouncement.endDate.split('T')[0] : ''}
                                                onChange={e => setCurrentAnnouncement(prev => ({ ...prev, endDate: e.target.value }))}
                                                className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="p-6 bg-gray-50 flex justify-end gap-3 border-t border-gray-100">
                                    <button
                                        onClick={() => setIsEditing(false)}
                                        className="px-4 py-2 text-gray-700 font-medium hover:bg-gray-100 rounded-lg"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        onClick={handleSaveAnnouncement}
                                        className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 flex items-center gap-2 shadow-sm"
                                    >
                                        <Save className="w-4 h-4" />
                                        Enregistrer
                                    </button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    }
