'use client';

import { useState, useEffect, useRef } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { toast } from 'sonner';
import {
    BarChart,
    Calendar,
    Download,
    Search,
    TrendingUp,
    User,
    Loader2,
    RefreshCw
} from 'lucide-react';

export default function PerformanceEvaluation() {
    const [performanceData, setPerformanceData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [searchTerm, setSearchTerm] = useState("");

    const fetchData = async () => {
        setLoading(true);
        try {
            const response = await fetch(`/gesperf/api/performance/stats?month=${selectedMonth}&year=${selectedYear}`);
            if (!response.ok) throw new Error('Erreur chargement données');
            const data = await response.json();

            // Calculate Scores locally
            const scoredData = data.map(item => {
                const { absences, retards, tasks, reports } = item;

                // --- Algorithm de Performance ---
                // Si aucune activité (pas de tâches, pas d'absences, pas de retards, pas de rapports) -> Score 0
                if (absences === 0 && retards === 0 && tasks.total === 0 && reports === 0) {
                    return {
                        ...item,
                        score: 0
                    };
                }

                // Base: 100%
                let score = 100;

                // 1. Absences (-10% par jour)
                score -= (absences * 10);

                // 2. Retards (-1% par 10 minutes)
                score -= Math.floor(retards / 10);

                // 3. Tâches (-5% par tâche non faite si total > 0)
                if (tasks.total > 0) {
                    const notDone = tasks.total - tasks.completed;
                    score -= (notDone * 5);
                }

                // 4. Rapports (+2% par rapport, bonus capped at 10%)
                const reportBonus = Math.min(10, reports * 2);
                score += reportBonus;

                // Clamp score between 0 and 100
                score = Math.max(0, Math.min(100, score));

                return {
                    ...item,
                    score: Math.round(score)
                };
            });

            setPerformanceData(scoredData);
            setFilteredData(scoredData);
        } catch (error) {
            console.error(error);
            toast.error("Impossible de charger les performances");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [selectedMonth, selectedYear]);

    useEffect(() => {
        if (!searchTerm) {
            setFilteredData(performanceData);
        } else {
            setFilteredData(performanceData.filter(p =>
                p.user.nom_complet.toLowerCase().includes(searchTerm.toLowerCase()) ||
                p.user.matricule?.toLowerCase().includes(searchTerm.toLowerCase())
            ));
        }
    }, [searchTerm, performanceData]);


    const exportToPDF = () => {
        const doc = new jsPDF();

        // Header
        doc.setFontSize(18);
        doc.text("Rapport de Performance Global", 14, 22);

        doc.setFontSize(11);
        doc.text(`Période: ${new Date(selectedYear, selectedMonth - 1).toLocaleString('fr-FR', { month: 'long', year: 'numeric' })}`, 14, 30);
        doc.text(`Généré le: ${new Date().toLocaleDateString('fr-FR')}`, 14, 36);

        // Table
        const tableColumn = ["Employé", "Matricule", "Département", "Absences", "Retards (min)", "Tâches (Fait/Total)", "Rapports", "Score (%)"];
        const tableRows = [];

        filteredData.forEach(item => {
            const row = [
                item.user.nom_complet,
                item.user.matricule || '-',
                item.user.departement?.titre || '-',
                item.absences,
                item.retards,
                `${item.tasks.completed}/${item.tasks.total}`,
                item.reports,
                `${item.score}%`
            ];
            tableRows.push(row);
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 44,
            theme: 'grid',
            styles: { fontSize: 9 },
            headStyles: { fillColor: [63, 81, 181] }
        });

        doc.save(`performance_${selectedMonth}_${selectedYear}.pdf`);
        toast.success("PDF téléchargé avec succès");
    };

    const getScoreColor = (score) => {
        if (score >= 80) return 'text-green-600 bg-green-50 border-green-200';
        if (score >= 50) return 'text-orange-600 bg-orange-50 border-orange-200';
        return 'text-red-600 bg-red-50 border-red-200';
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6 min-h-screen bg-gray-50/50">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2 text-gray-900">
                        <TrendingUp className="text-indigo-600" />
                        Tableau de Performance
                    </h1>
                    <p className="text-gray-500 mt-1">Analyse basée sur absences, retards, tâches et rapports.</p>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={exportToPDF}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors shadow-sm font-medium"
                    >
                        <Download size={18} /> Exporter PDF
                    </button>
                    <button
                        onClick={fetchData}
                        className="p-2 bg-white text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        title="Actualiser"
                    >
                        <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div className="md:col-span-2">
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Rechercher</label>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Nom de l'employé..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                    </div>
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Mois</label>
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <select
                            value={selectedMonth}
                            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white appearance-none"
                        >
                            {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                                <option key={m} value={m}>{new Date(0, m - 1).toLocaleString('fr-FR', { month: 'long' })}</option>
                            ))}
                        </select>
                    </div>
                </div>
                <div>
                    <label className="text-sm font-medium text-gray-700 mb-1 block">Année</label>
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                    >
                        <option value={2026}>2026</option>
                        <option value={2025}>2025</option>
                        <option value={2024}>2024</option>
                    </select>
                </div>
            </div>

            {/* Content */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="p-10 flex justify-center items-center">
                        <Loader2 className="w-10 h-10 text-indigo-500 animate-spin" />
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-50 text-gray-600 text-xs uppercase font-semibold">
                                <tr>
                                    <th className="px-6 py-4">Employé</th>
                                    <th className="px-6 py-4 hidden md:table-cell">Département</th>
                                    <th className="px-6 py-4 text-center">Absences (j)</th>
                                    <th className="px-6 py-4 text-center">Retards (min)</th>
                                    <th className="px-6 py-4 text-center">Tâches (Fait/Total)</th>
                                    <th className="px-6 py-4 text-center">Rapports Journaliers</th>
                                    <th className="px-6 py-4 text-center">Score Global</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredData.length === 0 ? (
                                    <tr>
                                        <td colspan="7" className="px-6 py-10 text-center text-gray-500">
                                            Aucune donnée trouvée pour cette période.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredData.map((item) => (
                                        <tr key={item.user.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs">
                                                        {(item.user.nom_complet || '?').charAt(0)}
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-gray-900">{item.user.nom_complet}</div>
                                                        <div className="text-xs text-gray-500">{item.user.matricule}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 hidden md:table-cell text-gray-600 text-sm">
                                                {item.user.departement?.titre || '-'}
                                            </td>
                                            <td className="px-6 py-4 text-center text-gray-600">{item.absences}</td>
                                            <td className="px-6 py-4 text-center text-gray-600">{item.retards}</td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="inline-block px-2 py-1 bg-gray-100 rounded text-xs">
                                                    {item.tasks.completed} / {item.tasks.total}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center text-gray-600">{item.reports}</td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`px-3 py-1 rounded-full text-sm font-bold border ${getScoreColor(item.score)}`}>
                                                    {item.score}%
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Légende du calcul */}
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 text-sm text-blue-800">
                <h4 className="font-bold flex items-center gap-2 mb-2">
                    <TrendingUp size={16} /> Mode de calcul du score :
                </h4>
                <ul className="list-disc list-inside space-y-1 ml-2 opacity-90">
                    <li>Base de départ : <b>100%</b></li>
                    <li>Absence : <b>-10%</b> par jour</li>
                    <li>Retard : <b>-1%</b> toutes les 10 minutes</li>
                    <li>Tâche non faite : <b>-5%</b> par tâche non complétée</li>
                    <li>Rapport : <b>+2%</b> de bonus par rapport soumis (max +10%)</li>
                </ul>
            </div>
        </div>
    );
}
