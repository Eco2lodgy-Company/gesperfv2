'use client';

import { useState, useEffect, useMemo } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Edit2, Trash2, Search, UserPlus, Users, Filter, RefreshCw,
  ChevronDown, ChevronUp, MoreHorizontal, Mail, Phone,
  UserCheck, AlertCircle, Check, X, Menu, Eye, Download
} from 'lucide-react';
import { toast, Toaster } from 'sonner';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      when: "beforeChildren",
      staggerChildren: 0.05
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 100 }
  }
};

const fadeVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 }
};

const statusColors = {
  'Actif': 'bg-green-100 text-green-800 border border-green-200',
  'Inactif': 'bg-red-100 text-red-800 border border-red-200',
  'En congé': 'bg-amber-100 text-amber-800 border border-amber-200',
  'Nouveau': 'bg-blue-100 text-blue-800 border border-blue-200'
};

export default function AgentListPage() {
  // State
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [agents, setAgents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('Tous');
  const [filterDepartment, setFilterDepartment] = useState('Tous');
  const [sortField, setSortField] = useState('nom_complet');
  const [sortDirection, setSortDirection] = useState('asc');
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [dataExported, setDataExported] = useState(false);

  // New Agent State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [newAgent, setNewAgent] = useState({
    id: '',
    matricule: '',
    nom_complet: '',
    email: '',
    poste: '',
    tel: '',
    adresse: '',
    nationality: '',
    genre: '',
    status: 'Actif'
  });

  // Fetch agents data
  useEffect(() => {
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    setRefreshing(true);
    const userIdd = localStorage.getItem('userId');
    if (!userIdd) {
      toast.error("ID utilisateur non trouvé");
      setLoading(false);
      setRefreshing(false);
      return;
    }

    try {
      const response = await fetch('/gesperf/api/headside/agents/' + userIdd);
      if (!response.ok) throw new Error('Erreur lors de la récupération des agents');
      const data = await response.json();
      setAgents(data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Get unique departments for filter
  const departments = useMemo(() => {
    const depts = ['Tous', ...new Set(agents.map(agent => agent.departement))];
    return depts.filter(Boolean); // Remove undefined/null values
  }, [agents]);

  // Filtered and sorted agents
  const filteredAgents = useMemo(() => {
    return agents
      .filter(agent => {
        // Search filter
        const matchesSearch =
          agent.nom_complet?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          agent.matricule?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          agent.poste?.toLowerCase().includes(searchTerm.toLowerCase());

        // Status filter
        const matchesStatus = filterStatus === 'Tous' || agent.status === filterStatus;

        // Department filter
        const matchesDepartment = filterDepartment === 'Tous' || agent.departement === filterDepartment;

        return matchesSearch && matchesStatus && matchesDepartment;
      })
      .sort((a, b) => {
        let comparison = 0;

        if (sortField === 'nom_complet') {
          comparison = (a.nom_complet || '').localeCompare(b.nom_complet || '');
        } else if (sortField === 'matricule') {
          comparison = (a.matricule || '').localeCompare(b.matricule || '');
        } else if (sortField === 'departement') {
          comparison = (a.departement || '').localeCompare(b.departement || '');
        }

        return sortDirection === 'asc' ? comparison : -comparison;
      });
  }, [agents, searchTerm, filterStatus, filterDepartment, sortField, sortDirection]);

  // Handle sort toggle
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  // Handle new agent input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewAgent(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Submit new/edit agent
  const handleSaveAgent = async (e) => {
    e.preventDefault();

    if (!newAgent.matricule || !newAgent.nom_complet || !newAgent.email) {
      toast.error('Veuillez remplir les champs obligatoires');
      return;
    }

    try {
      const userIdd = localStorage.getItem('userId');
      let url, method, body;

      if (isEditing) {
        url = '/gesperf/api/users/edit';
        method = 'PUT';
        body = { ...newAgent, id_user: newAgent.id }; // L'API edit attend id ou id_user
      } else {
        url = '/gesperf/api/headside/agents/add';
        method = 'POST';
        body = { ...newAgent, id_createur: userIdd };
      }

      const response = await fetch(url, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || data.message || "Erreur lors de l'opération");
      }

      toast.success(isEditing ? 'Agent modifié avec succès' : 'Agent ajouté avec succès');
      setIsAddModalOpen(false);
      resetAgentForm();
      fetchAgents(); // Refresh list
    } catch (error) {
      toast.error(error.message);
    }
  };

  const resetAgentForm = () => {
    setNewAgent({
      id: '',
      matricule: '',
      nom_complet: '',
      email: '',
      poste: '',
      tel: '',
      adresse: '',
      nationality: '',
      genre: '',
      status: 'Actif'
    });
    setIsEditing(false);
  };

  // Handle add new agent
  const handleAddNewAgent = () => {
    resetAgentForm();
    setIsAddModalOpen(true);
  };

  // Handle edit agent
  const handleEditAgent = (agent) => {
    setNewAgent({
      id: agent.id_user,
      matricule: agent.matricule || '',
      nom_complet: agent.nom_complet || '',
      email: agent.email || '',
      poste: agent.poste || '',
      tel: agent.tel || '',
      adresse: agent.adresse || '',
      nationality: agent.nationality || '',
      genre: agent.genre || '',
      status: agent.status || 'Actif'
    });
    setIsEditing(true);
    setIsAddModalOpen(true);
  };

  // Handle delete agent
  const handleDeleteAgent = (agent) => {
    setSelectedAgent(agent);
    setShowDeleteModal(true);
  };

  // Confirm delete agent
  const confirmDeleteAgent = async () => {
    if (!selectedAgent) return;

    try {
      const response = await fetch('/gesperf/api/users/delete', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_user: selectedAgent.id_user })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Erreur lors de la suppression');
      }

      toast.success(`Agent ${selectedAgent.nom_complet} supprimé avec succès`);
      setAgents(agents.filter(agent => agent.id_user !== selectedAgent.id_user));
      setShowDeleteModal(false);
      setSelectedAgent(null);
    } catch (error) {
      toast.error(error.message);
    }
  };

  // Show agent details
  const showAgentDetails = (agent) => {
    setSelectedAgent(agent);
    setShowDetailModal(true);
  };

  // Export data to PDF
  const exportToPDF = () => {
    if (!filteredAgents.length) {
      toast.error('Aucune donnée à exporter');
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Liste des Agents", 14, 22);
    doc.setFontSize(11);
    doc.text(`Date: ${new Date().toLocaleDateString('fr-FR')}`, 14, 30);

    const tableColumn = ["Matricule", "Nom Complet", "Poste", "Département", "Téléphone", "Statut"];
    const tableRows = [];

    filteredAgents.forEach(agent => {
      const row = [
        agent.matricule,
        agent.nom_complet,
        agent.poste || '',
        agent.departement || '',
        agent.tel || '',
        agent.status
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

    doc.save(`liste_agents_${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success('Export PDF réussi');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-center gap-2"
        >
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600 font-medium">Chargement des agents...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <Toaster position="top-right" richColors />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-7xl mx-auto"
      >
        {/* Header */}
        <motion.div
          variants={itemVariants}
          className="bg-white rounded-xl shadow-sm mb-6 overflow-hidden"
        >
          {/* ... Header Content ... */}
          <div className="border-b border-gray-100">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-50 rounded-lg mr-4">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-gray-900">
                    Gestion des Agents
                  </h1>
                  <p className="text-sm text-gray-500 mt-1">
                    {filteredAgents.length} agent{filteredAgents.length !== 1 ? 's' : ''} trouvé{filteredAgents.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>

              <div className="flex mt-4 md:mt-0 space-x-2">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={exportToPDF}
                  className="px-4 py-2 bg-green-50 text-green-700 rounded-lg flex items-center shadow-sm hover:bg-green-100 transition-colors"
                >
                  <Download className="mr-2 h-4 w-4" />
                  PDF
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddNewAgent}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg flex items-center shadow-sm hover:bg-blue-700 transition-colors"
                >
                  <UserPlus className="mr-2 h-4 w-4" />
                  Nouvel Agent
                </motion.button>

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={fetchAgents}
                  disabled={refreshing}
                  className="p-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition disabled:opacity-50"
                  title="Rafraîchir la liste"
                >
                  <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
                </motion.button>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="p-4 bg-gray-50 border-b border-gray-100">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Rechercher un agent..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex space-x-2">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Filter className="h-4 w-4 text-gray-400" />
                  </div>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="pl-10 pr-8 py-2 w-full appearance-none border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Tous">Tous les statuts</option>
                    <option value="Actif">Actif</option>
                    <option value="Inactif">Inactif</option>
                    <option value="En congé">En congé</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <ChevronDown className="h-4 w-4 text-gray-400" />
                  </div>
                </div>

                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Menu className="h-4 w-4 text-gray-400" />
                  </div>
                  <select
                    value={filterDepartment}
                    onChange={(e) => setFilterDepartment(e.target.value)}
                    className="pl-10 pr-8 py-2 w-full appearance-none border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept === 'Tous' ? 'Tous les départements' : dept}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <ChevronDown className="h-4 w-4 text-gray-400" />
                  </div>
                </div>
              </div>

              <div className="text-right">
                {(searchTerm || filterStatus !== 'Tous' || filterDepartment !== 'Tous') && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setSearchTerm('');
                      setFilterStatus('Tous');
                      setFilterDepartment('Tous');
                    }}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    Réinitialiser les filtres
                  </motion.button>
                )}
              </div>
            </div>
          </div>

          {/* Agents Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-3 text-left font-semibold cursor-pointer hover:text-gray-700" onClick={() => handleSort('matricule')}>
                    <div className="flex items-center">Matricule {sortField === 'matricule' && (sortDirection === 'asc' ? <ChevronUp className="ml-1 h-4 w-4" /> : <ChevronDown className="ml-1 h-4 w-4" />)}</div>
                  </th>
                  <th className="px-6 py-3 text-left font-semibold cursor-pointer hover:text-gray-700" onClick={() => handleSort('nom_complet')}>
                    <div className="flex items-center">Nom Complet {sortField === 'nom_complet' && (sortDirection === 'asc' ? <ChevronUp className="ml-1 h-4 w-4" /> : <ChevronDown className="ml-1 h-4 w-4" />)}</div>
                  </th>
                  <th className="px-6 py-3 text-left font-semibold">Poste</th>
                  <th className="px-6 py-3 text-left font-semibold cursor-pointer hover:text-gray-700" onClick={() => handleSort('departement')}>
                    <div className="flex items-center">Département {sortField === 'departement' && (sortDirection === 'asc' ? <ChevronUp className="ml-1 h-4 w-4" /> : <ChevronDown className="ml-1 h-4 w-4" />)}</div>
                  </th>
                  <th className="px-6 py-3 text-left font-semibold">Téléphone</th>
                  <th className="px-6 py-3 text-left font-semibold">Statut</th>
                  <th className="px-6 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                <AnimatePresence>
                  {filteredAgents.length > 0 ? (
                    filteredAgents.map((agent, index) => (
                      <motion.tr
                        key={agent.matricule || index}
                        variants={itemVariants}
                        initial="hidden"
                        animate="visible"
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800">{agent.matricule}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-9 w-9 bg-blue-100 rounded-full flex items-center justify-center text-blue-800 font-medium">
                              {agent.nom_complet?.charAt(0) || '?'}
                            </div>
                            <div className="ml-3">
                              <div className="text-sm font-medium text-gray-900">{agent.nom_complet}</div>
                              {agent.email && <div className="text-xs text-gray-500 flex items-center"><Mail className="h-3 w-3 mr-1" />{agent.email}</div>}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{agent.poste || 'Non spécifié'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{agent.departement || 'Non spécifié'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                          {agent.tel ? <div className="flex items-center"><Phone className="h-3 w-3 mr-1 text-gray-400" />{agent.tel}</div> : 'Non spécifié'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[agent.status] || 'bg-gray-100 text-gray-800'}`}>
                            {agent.status || 'Inconnu'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-right">
                          <div className="flex items-center justify-end space-x-3">
                            <motion.button whileHover={{ scale: 1.1 }} onClick={() => showAgentDetails(agent)} className="text-indigo-600 hover:text-indigo-800 transition"><Eye size={18} /></motion.button>
                            <motion.button whileHover={{ scale: 1.1 }} onClick={() => handleEditAgent(agent)} className="text-blue-600 hover:text-blue-800 transition"><Edit2 size={18} /></motion.button>
                            <motion.button whileHover={{ scale: 1.1 }} onClick={() => handleDeleteAgent(agent)} className="text-red-600 hover:text-red-800 transition"><Trash2 size={18} /></motion.button>
                          </div>
                        </td>
                      </motion.tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="px-6 py-12">
                        <div className="flex flex-col items-center justify-center">
                          <div className="bg-gray-100 rounded-full p-4 mb-4"><AlertCircle className="h-8 w-8 text-gray-400" /></div>
                          <p className="text-gray-500 font-medium">Aucun agent ne correspond à vos critères</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </motion.div>
      </motion.div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && selectedAgent && (
          <motion.div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center p-4 z-50">
            <motion.div
              className="bg-white rounded-lg shadow-lg max-w-md w-full p-6"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
            >
              <h3 className="text-lg font-bold text-gray-900 text-center mb-1">Confirmer la suppression</h3>
              <p className="text-gray-500 text-center mb-6">Êtes-vous sûr de vouloir supprimer {selectedAgent.nom_complet} ?</p>
              <div className="flex justify-end space-x-3">
                <button onClick={() => setShowDeleteModal(false)} className="px-4 py-2 bg-gray-100 rounded-lg">Annuler</button>
                <button onClick={confirmDeleteAgent} className="px-4 py-2 bg-red-600 text-white rounded-lg">Supprimer</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Agent Details Modal */}
      <AnimatePresence>
        {showDetailModal && selectedAgent && (
          <motion.div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center p-4 z-50">
            <motion.div className="bg-white rounded-lg shadow-lg max-w-lg w-full overflow-hidden"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}>
              <div className="bg-blue-600 p-6 text-white flex justify-between">
                <h3 className="text-xl font-bold">Détails de l'agent</h3>
                <button onClick={() => setShowDetailModal(false)}><X /></button>
              </div>
              <div className="p-6">
                <p><strong>Nom:</strong> {selectedAgent.nom_complet}</p>
                <p><strong>Matricule:</strong> {selectedAgent.matricule}</p>
                <p><strong>Poste:</strong> {selectedAgent.poste}</p>
                <p><strong>Email:</strong> {selectedAgent.email}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* NEW: Add/Edit Agent Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setIsAddModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="bg-blue-600 p-5 flex justify-between items-center text-white shrink-0">
                <h3 className="text-lg font-bold flex items-center">
                  {isEditing ? <Edit2 className="mr-2 h-5 w-5" /> : <UserPlus className="mr-2 h-5 w-5" />}
                  {isEditing ? "Modifier l'agent" : "Nouvel Agent"}
                </h3>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-1 rounded-full hover:bg-blue-700 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSaveAgent} className="p-6 space-y-4 overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Matricule *</label>
                    <input
                      type="text"
                      name="matricule"
                      value={newAgent.matricule}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="Ex: M12345"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nom Complet *</label>
                    <input
                      type="text"
                      name="nom_complet"
                      value={newAgent.nom_complet}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="Ex: Jean Dupont"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                  <input
                    type="email"
                    name="email"
                    value={newAgent.email}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    placeholder="Ex: jean.dupont@example.com"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Poste</label>
                    <input
                      type="text"
                      name="poste"
                      value={newAgent.poste}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="Ex: Analyste"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
                    <input
                      type="tel"
                      name="tel"
                      value={newAgent.tel}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="Ex: 0123456789"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Genre</label>
                    <select
                      name="genre"
                      value={newAgent.genre}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    >
                      <option value="">Sélectionner</option>
                      <option value="Homme">Homme</option>
                      <option value="Femme">Femme</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nationalité</label>
                    <input
                      type="text"
                      name="nationality"
                      value={newAgent.nationality}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                      placeholder="Ex: Française"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
                  <input
                    type="text"
                    name="adresse"
                    value={newAgent.adresse}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                    placeholder="Ex: 123 Rue de la Paix"
                  />
                </div>

                {!isEditing && (
                  <div className="mt-2 text-sm text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <p>Un mot de passe par défaut <strong>password123</strong> sera attribué.</p>
                  </div>
                )}

                <div className="pt-4 flex justify-end space-x-3 border-t border-gray-100 mt-6 md:col-span-2">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium shadow-sm flex items-center"
                  >
                    {isEditing ? <Edit2 className="w-4 h-4 mr-2" /> : <UserPlus className="w-4 h-4 mr-2" />}
                    {isEditing ? "Modifier" : "Créer l'agent"}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
