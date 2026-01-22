'use client';
import React, { useEffect, useRef, useState } from 'react';
import { addDays, format, getMonth, getYear, isSameDay, startOfWeek } from 'date-fns';
import { fr } from 'date-fns/locale';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// Couleurs pour différents niveaux de priorité
const colorVariants = {
  High: 'bg-rose-500 border-rose-500/20',
  Medium: 'bg-amber-500 border-amber-500/20',
  Low: 'bg-emerald-500 border-emerald-500/20',
};

// Mapping des valeurs numériques de niveau vers des chaînes de priorité
const priorityMap = {
  1: 'Low',
  2: 'Medium',
  3: 'High',
};

// Options de statut
const statusOptions = ['En attente', 'En cours', 'Terminé', 'Annulé'];

// Interface pour les objets User
interface User {
  id: number;
  matricule?: string;
  nom_complet: string;
  departementId?: number; // Added to match usage
  departement?: { titre: string } | string | any; // Flexible to handle both object (from prisma include) or string if mapped
  poste?: string;
  tel?: string;
  mail?: string;
  color?: string;
  pdfColor?: string;
}

// Interface pour les objets Projet
interface Projet {
  id: number; // Corrected from id_projet
  name: string; // Corrected from project_name
  type?: { type: string } | string; // Handle relation or flat value
  partenaire?: string;
  echeance?: number;
  chefId?: number; // Corrected from chef_projet
  status?: string;
}

// Interface pour les objets Departement
interface Departement {
  id: number;
  titre: string;
}

// Interface pour les objets Tache
interface Tache {
  id_tache?: number; // Optional as it might be 'id' in some contexts
  id?: number;       // Standard ID
  libelle: string;
  niveau: number;
  id_user: number;   // Added as it is required
  id_projet?: number;
  departementId?: number; // Added
  departement?: any; // Flexible
  echeance: number;
  priorite: number;
  datedebut: string;
  status: string;
  motif?: string;
}

// Interface pour les jours de la semaine
interface DayInfo {
  date: Date;
  label: string;
  formattedDate: string;
  isWeekend: boolean;
}

// Composant principal du planning
const PlanningPage = () => {
  // États pour les données
  const [users, setUsers] = useState<User[]>([]);
  const [projets, setProjets] = useState<Projet[]>([]);
  const [taches, setTaches] = useState<Tache[]>([]);
  const [departments, setDepartments] = useState<Departement[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<any[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<any[]>([]);

  // État pour le filtrage
  const [selectedUser, setSelectedUser] = useState<number | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<number | null>(null);
  const [selectedPriority, setSelectedPriority] = useState<string | null>(null);

  // États pour la gestion des vues
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedMonth, setSelectedMonth] = useState(getMonth(new Date()));
  const [selectedYear, setSelectedYear] = useState(getYear(new Date()));
  const [view, setView] = useState<'grid' | 'calendar'>('grid');

  // États pour les modals et actions
  const [showModal, setShowModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [modalData, setModalData] = useState<any>({
    id_tache: null,
    libelle: '',
    niveau: 2,
    id: 0,
    id_projet: null,
    priorite: 1,
    departement: '',
    echeance: 1,
    datedebut: format(new Date(), 'yyyy-MM-dd'),
    status: 'En attente',
    motif: '',
  });

  // État d'interface
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [debug, setDebug] = useState<string>('');

  // Référence au calendrier
  const calendarRef = useRef<FullCalendar>(null);

  // Définir les jours de la semaine actuelle
  const days: DayInfo[] = Array.from({ length: 7 }).map((_, i) => {
    const date = addDays(startOfWeek(currentDate, { weekStartsOn: 1 }), i);
    return {
      date,
      label: format(date, 'EEEE', { locale: fr }),
      formattedDate: format(date, 'dd/MM/yyyy'),
      isWeekend: i >= 5, // Samedi (5) et dimanche (6)
    };
  });

  // Récupérer les années pour le filtre
  const years = Array.from({ length: 6 }, (_, i) => getYear(new Date()) + i - 2);

  // Définir les mois pour le filtre
  const months = [
    { value: '0', label: 'Janvier' },
    { value: '1', label: 'Février' },
    { value: '2', label: 'Mars' },
    { value: '3', label: 'Avril' },
    { value: '4', label: 'Mai' },
    { value: '5', label: 'Juin' },
    { value: '6', label: 'Juillet' },
    { value: '7', label: 'Août' },
    { value: '8', label: 'Septembre' },
    { value: '9', label: 'Octobre' },
    { value: '10', label: 'Novembre' },
    { value: '11', label: 'Décembre' },
  ];

  // Récupérer les tâches depuis l'API
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // Récupérer les départements
      const deptResponse = await fetch('/gesperf/api/departement');
      if (!deptResponse.ok) {
        throw new Error('Erreur lors de la récupération des départements');
      }
      const deptData = await deptResponse.json();
      setDepartments(deptData);

      // Récupérer les utilisateurs
      const usersResponse = await fetch('/gesperf/api/users');
      if (!usersResponse.ok) {
        throw new Error('Erreur lors de la récupération des utilisateurs');
      }
      const usersData = await usersResponse.json();
      // D'après votre structure d'API users
      setUsers(usersData.data);

      // Récupérer les projets
      const projetsResponse = await fetch('/gesperf/api/projets');
      if (!projetsResponse.ok) {
        throw new Error('Erreur lors de la récupération des projets');
      }
      const projetsData = await projetsResponse.json();
      // D'après votre structure d'API projets
      setProjets(projetsData.data);

      // Récupérer les tâches
      const tachesResponse = await fetch('/gesperf/api/taches');
      if (!tachesResponse.ok) {
        throw new Error('Erreur lors de la récupération des tâches');
      }
      const tachesData = await tachesResponse.json();
      // D'après votre structure d'API similaire
      setTaches(tachesData.data);

      // Information de débogage
      console.log('Données chargées:', {
        utilisateurs: usersData.data,
        projets: projetsData.data,
        taches: tachesData.data,
      });
      // Dans le useEffect, après la récupération des projets
      console.log('Données projets brutes:', projetsData);

      // Vérifiez également comment les projets sont censés être affichés dans le composant
      console.log('État projets actuel:', projets);

      setDebug(`Utilisateurs chargés: ${usersData.data?.length || 0}
  Projets chargés: ${projetsData.data?.length || 0}
  Tâches chargées: ${tachesData.data?.length || 0}`);
    } catch (err) {
      console.error('Erreur lors de la récupération des données:', err);
      setError(
        `Une erreur s'est produite: ${err instanceof Error ? err.message : 'Erreur inconnue'}`
      );
      setDebug(`Erreur: ${JSON.stringify(err)}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Formater les tâches pour le calendrier quand les tâches ou les utilisateurs changent
  useEffect(() => {
    if (taches.length > 0 && users.length > 0) {
      try {
        const events = taches.map((tache) => {
          // Informations de base
          const user = users.find((u) => u.id === tache.id);
          const projet = projets.find((p) => p.id === tache.id_projet);

          // Dates par défaut au cas où
          const today = new Date().toISOString().split('T')[0];
          const tomorrow = new Date();
          tomorrow.setDate(tomorrow.getDate() + 1);
          const tomorrowStr = tomorrow.toISOString().split('T')[0];

          // Date de début sécurisée
          let startStr = today;
          try {
            if (tache.datedebut) {
              // Si c'est déjà une chaîne ISO, l'utiliser directement
              if (
                typeof tache.datedebut === 'string' &&
                /^\d{4}-\d{2}-\d{2}/.test(tache.datedebut)
              ) {
                startStr = tache.datedebut.split('T')[0];
              } else {
                // Essayer de convertir
                const testDate = new Date(tache.datedebut);
                if (!isNaN(testDate.getTime())) {
                  startStr = testDate.toISOString().split('T')[0];
                }
              }
            }
          } catch (e) {
            console.warn(`Problème avec la date de début de la tâche ${tache.id_tache}:`, e);
          }

          // Date de fin sécurisée
          let endStr = tomorrowStr;
          try {
            const echeance = tache.echeance;
            const startDate = new Date(startStr);
            const endDate = new Date(startDate);
            endDate.setDate(startDate.getDate() + echeance);
            endStr = endDate.toISOString().split('T')[0];
          } catch (e) {
            console.warn(`Problème avec la date de fin de la tâche ${tache.id_tache}:`, e);
          }

          // Priorité
          //const niveau = tache.niveau;
          const priority = priorityMap[tache.priorite as keyof typeof priorityMap] || 'Medium';

          return {
            title: tache.libelle || 'Sans titre',
            start: startStr,
            end: endStr,
            allDay: true,
            priority: priority,
            status: tache.status || 'En attente',
            departement: tache.departement || '',
            id_projet: tache.id_projet,
            id: tache.id_user,
            extendedProps: {
              calendar: priority,
              employe: user ? user.nom_complet : 'Non assigné',
              departement: tache.departement || '',
              projet: projet ? projet.name : 'Sans projet',
              echeance: tache.echeance,
              description: tache.motif || '',
            },
          };
        });

        setCalendarEvents(events);
        setFilteredEvents(events);
      } catch (error) {
        setError(
          `Erreur lors du formatage des événements: ${error instanceof Error ? error.message : 'Erreur inconnue'}`
        );
      }
    }
  }, [taches, users, projets]);
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      let debugInfo = '';

      try {
        // Les départements et utilisateurs fonctionnent déjà, gardons ce code
        // Par exemple, vérifiez le code qui affiche les projets
        {
          projets && projets.length > 0 ? (
            projets.map((projet) => (
              <div key={projet.id}>{projet.name}</div> // Assurez-vous que les propriétés correspondent
            ))
          ) : (
            <div>Aucun projet disponible</div>
          );
        }

        // FOCUS SUR LES PROJETS
        debugInfo += '\n--- TENTATIVE DE RÉCUPÉRATION DES PROJETS ---\n';
        try {
          const projetsResponse = await fetch('/gesperf/api/projets');
          debugInfo += `Statut de réponse projets: ${projetsResponse.status}\n`;

          if (!projetsResponse.ok) {
            debugInfo += `Erreur HTTP projets: ${projetsResponse.statusText}\n`;
            throw new Error(`Erreur HTTP projets: ${projetsResponse.status}`);
          }

          const projetsText = await projetsResponse.text();
          debugInfo += `Réponse brute projets: ${projetsText.substring(0, 100)}...\n`;

          try {
            // Conversion en JSON après avoir vérifié le texte brut
            const projetsData = JSON.parse(projetsText);
            debugInfo += `Structure projetsData: ${typeof projetsData}\n`;

            // Traitement robuste des données
            if (projetsData && typeof projetsData === 'object') {
              if (Array.isArray(projetsData.data)) {
                setProjets(projetsData.data);
                debugInfo += `Projets récupérés: ${projetsData.data.length}\n`;
              } else if (Array.isArray(projetsData)) {
                setProjets(projetsData);
                debugInfo += `Projets récupérés (tableau direct): ${projetsData.length}\n`;
              } else {
                debugInfo += `Format projetsData inattendu\n`;
                console.warn('Structure de données projets inattendue:', projetsData);
                setProjets([]);
              }
            } else {
              debugInfo += `projetsData n'est pas un objet\n`;
              setProjets([]);
            }
          } catch (jsonError: any) {
            debugInfo += `Erreur parsing JSON projets: ${jsonError.message}\n`;
            console.error('Erreur parsing JSON projets:', jsonError);
          }
        } catch (projetsError: any) {
          debugInfo += `Erreur fetch projets: ${projetsError.message}\n`;
          console.error('Erreur fetch projets:', projetsError);
        }

        // FOCUS SUR LES TÂCHES
        debugInfo += '\n--- TENTATIVE DE RÉCUPÉRATION DES TÂCHES ---\n';
        try {
          const tachesResponse = await fetch('/gesperf/api/taches');
          debugInfo += `Statut de réponse tâches: ${tachesResponse.status}\n`;

          if (!tachesResponse.ok) {
            debugInfo += `Erreur HTTP tâches: ${tachesResponse.statusText}\n`;
            throw new Error(`Erreur HTTP tâches: ${tachesResponse.status}`);
          }

          const tachesText = await tachesResponse.text();
          debugInfo += `Réponse brute tâches: ${tachesText.substring(0, 100)}...\n`;

          try {
            // Conversion en JSON après avoir vérifié le texte brut
            const tachesData = JSON.parse(tachesText);
            debugInfo += `Structure tachesData: ${typeof tachesData}\n`;

            // Traitement robuste des données
            if (tachesData && typeof tachesData === 'object') {
              if (Array.isArray(tachesData.data)) {
                setTaches(tachesData.data);
                debugInfo += `Tâches récupérées: ${tachesData.data.length}\n`;
              } else if (Array.isArray(tachesData)) {
                setTaches(tachesData);
                debugInfo += `Tâches récupérées (tableau direct): ${tachesData.length}\n`;
              } else {
                debugInfo += `Format tachesData inattendu\n`;
                console.warn('Structure de données tâches inattendue:', tachesData);
                setTaches([]);
              }
            } else {
              debugInfo += `tachesData n'est pas un objet\n`;
              setTaches([]);
            }
          } catch (jsonError: any) {
            debugInfo += `Erreur parsing JSON tâches: ${jsonError.message}\n`;
            console.error('Erreur parsing JSON tâches:', jsonError);
          }
        } catch (tachesError: any) {
          debugInfo += `Erreur fetch tâches: ${tachesError.message}\n`;
          console.error('Erreur fetch tâches:', tachesError);
        }
      } catch (mainError) {
        console.error('Erreur générale:', mainError);
        setError(
          `Une erreur s'est produite: ${mainError instanceof Error ? mainError.message : 'Erreur inconnue'}`
        );
        debugInfo += `\nErreur générale: ${JSON.stringify(mainError)}\n`;
      } finally {
        setIsLoading(false);
        setDebug(debugInfo);
      }
    };

    fetchData();
  }, []);

  // Effectuer le filtrage quand les filtres ou les événements changent
  useEffect(() => {
    if (calendarEvents.length > 0) {
      let filtered = [...calendarEvents];

      // Filtrer par département
      if (selectedDepartment) {
        filtered = filtered.filter((event) => event.departementId === selectedDepartment);
      }

      // Filtrer par utilisateur
      if (selectedUser) {
        filtered = filtered.filter((event) => event.id === selectedUser);
      }

      // Filtrer par projet
      if (selectedProject) {
        filtered = filtered.filter((event) => event.id === selectedProject);
      }

      // Filtrer par priorité
      if (selectedPriority) {
        filtered = filtered.filter((event) => event.priority === selectedPriority);
      }

      setFilteredEvents(filtered);
    }
  }, [calendarEvents, selectedDepartment, selectedUser, selectedProject, selectedPriority]);

  // Fonction pour changer la semaine en cours
  const changeWeek = (direction: number) => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + direction * 7);
    setCurrentDate(newDate);
  };

  // Fonctions pour changer le mois ou l'année
  const handleMonthChange = (monthValue: string) => {
    setSelectedMonth(parseInt(monthValue));
    const newDate = new Date(selectedYear, parseInt(monthValue), 1);
    setCurrentDate(newDate);
  };

  const handleYearChange = (yearValue: string) => {
    setSelectedYear(parseInt(yearValue));
    const newDate = new Date(parseInt(yearValue), selectedMonth, 1);
    setCurrentDate(newDate);
  };

  // Fonction pour obtenir les tâches pour un jour et un utilisateur spécifiques
  const getTachesForDayAndUser = (day: Date, userId: number) => {
    return filteredEvents.filter((event) => {
      const eventStart = new Date(event.start);
      const eventEnd = new Date(event.end);
      return (
        event.id === userId &&
        (isSameDay(day, eventStart) || (day >= eventStart && day <= eventEnd))
      );
    });
  };

  // Fonction pour ouvrir la modale d'ajout de tâche
  const handleAddTask = (day: Date, user: User) => {
    setSelectedDay(day);
    setModalData({
      id_tache: null,
      libelle: '',
      priorite: 1,
      niveau: 2,
      id: user.id,
      id_projet: null,
      departement: user.departementId,
      echeance: 1,
      datedebut: format(day, 'yyyy-MM-dd'),
      status: 'En attente',
      motif: '',
    });
    setShowModal(true);
  };

  // Fonction pour gérer l'ajout ou la modification de tâche
  const handleSaveTask = async () => {
    setIsSubmitting(true);

    try {
      const isEdit = !!modalData.id_tache;
      // FIX: Utiliser les endpoints singuliers (tache/add, tache/edit) robustes
      const endpoint = isEdit ? '/gesperf/api/tache/edit' : '/gesperf/api/tache/add';
      const method = isEdit ? 'PATCH' : 'POST';

      console.log('Sending request to:', endpoint);

      // FIX: Body hybride compatible Add (departement) et Edit (departementId + id)
      const requestBody = {
        id: isEdit ? modalData.id_tache : undefined,
        id_tache: isEdit ? modalData.id_tache : undefined,
        libelle: modalData.libelle,
        niveau: modalData.niveau,
        id_user: modalData.id,
        id_projet: modalData.id_projet,
        priorite: modalData.priorite,
        departement: modalData.departement,   // Pour ADD
        departementId: modalData.departement, // Pour EDIT
        echeance: modalData.echeance,
        datedebut: modalData.datedebut,
        status: modalData.status,
        motif: modalData.motif,
      };

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error || `Erreur lors de l'opération: ${response.statusText}`);
      }
      fetchData();

      setShowModal(false);
    } catch (error) {
      setError(
        `Erreur lors de l'enregistrement: ${error instanceof Error ? error.message : 'Erreur inconnue'}`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fonction pour gérer la suppression de tâche
  const handleDeleteTask = async () => {
    if (!modalData.id_tache) return;

    setIsSubmitting(true);

    try {
      // FIX: Utiliser api/tache/delete avec body JSON (méthode validée)
      const response = await fetch('/gesperf/api/tache/delete', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: modalData.id_tache }),
      });

      if (!response.ok) {
        throw new Error(`Erreur lors de la suppression: ${response.statusText}`);
      }

      fetchData();
      setShowModal(false);
    } catch (error) {
      setError(
        `Erreur lors de la suppression: ${error instanceof Error ? error.message : 'Erreur inconnue'}`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Fonctions pour le calendrier FullCalendar
  const handleDateSelect = (selectInfo: any) => {
    setSelectedDay(selectInfo.start);
    setModalData({
      id_tache: null,
      libelle: '',
      priorite: 1,
      niveau: 2,
      id: users.length > 0 ? users[0].id : 0,
      id_projet: null,
      departement: users.length > 0 ? users[0].departementId : '',
      echeance: 1,
      datedebut: format(selectInfo.start, 'yyyy-MM-dd'),
      status: 'En attente',
      motif: '',
    });
    setShowModal(true);
  };

  const handleEventClick = (clickInfo: any) => {
    const eventId = parseInt(clickInfo.event.id);
    const tache = taches.find((t) => t.id_tache === eventId);

    if (tache) {
      setModalData({
        id_tache: tache.id,
        libelle: tache.libelle,
        niveau: tache.niveau,
        id: tache.id,
        id_projet: tache.id,
        departement: tache.departementId,
        echeance: tache.echeance,
        datedebut: tache.datedebut,
        status: tache.status,
        motif: tache.motif || '',
      });
      setShowModal(true);
    }
  };

  // Fonction pour exporter le planning en PDF
  const exportToPDF = () => {
    const doc = new jsPDF();

    // Titre
    doc.setFontSize(18);
    doc.text('Planning Hebdomadaire', 105, 15, { align: 'center' });
    doc.setFontSize(12);
    doc.text(
      `Semaine du ${format(days[0].date, 'dd MMMM', { locale: fr })} au ${format(days[6].date, 'dd MMMM yyyy', { locale: fr })}`,
      105,
      25,
      { align: 'center' }
    );

    // Filtres appliqués
    let filterText = 'Filtres: ';
    if (selectedDepartment) filterText += `Département: ${selectedDepartment}, `;
    if (selectedUser) {
      const user = users.find((u) => u.id === selectedUser);
      if (user) filterText += `Employé: ${user.nom_complet}, `;
    }
    if (selectedProject) {
      const projet = projets.find((p) => p.id === selectedProject);
      if (projet) filterText += `Projet: ${projet.name}, `;
    }
    if (selectedPriority) filterText += `Priorité: ${selectedPriority}, `;

    if (filterText !== 'Filtres: ') {
      filterText = filterText.substring(0, filterText.length - 2); // Supprimer la dernière virgule
      doc.text(filterText, 14, 35);
    }

    // Préparer les données pour le tableau
    const tableData: string[][] = [];

    // Si on filtre par département ou non
    const usersList = selectedDepartment
      ? users.filter((user) => user.departement?.titre === selectedDepartment)
      : selectedUser
        ? users.filter((user) => user.id === selectedUser)
        : users;

    for (const user of usersList) {
      const row = [user.nom_complet];

      // Ajouter les tâches pour chaque jour
      for (const day of days) {
        const tasksForDay = getTachesForDayAndUser(day.date, user.id);
        let cellContent = '';

        if (tasksForDay.length > 0) {
          cellContent = tasksForDay
            .map((task) => `${task.title} (${task.extendedProps.projet})`)
            .join('\n');
        }

        row.push(cellContent);
      }

      tableData.push(row);
    }

    // Entêtes du tableau
    const tableHeaders = [
      'Employé',
      ...days.map((day) => format(day.date, 'EEE dd/MM', { locale: fr })),
    ];

    // Créer le tableau
    autoTable(doc, {
      head: [tableHeaders],
      body: tableData,
      startY: 40,
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      columnStyles: {
        0: { fontStyle: 'bold', cellWidth: 30 },
      },
      didDrawCell: (data: {
        column: { index: number };
        section: string;
        cell: { text: string[]; y: number; x: number };
      }) => {
        // Si c'est une cellule avec des tâches (les colonnes à partir de 1)
        if (data.column.index > 0 && data.section === 'body') {
          const text = data.cell.text as string[];
          if (text && text.length > 0) {
            const textY = data.cell.y + 3;
            let currentTextY = textY;

            // Traiter chaque ligne séparément pour colorier
            for (const line of text) {
              // Extraire le nom de la tâche
              const taskName = line.split(' (')[0];

              // Trouver la tâche correspondante
              const task = filteredEvents.find((e) => e.title === taskName);

              if (task) {
                // Couleur basée sur la priorité
                let fillColor;
                switch (task.priority) {
                  case 'High':
                    fillColor = [255, 99, 71];
                    break; // Rougeâtre
                  case 'Medium':
                    fillColor = [255, 165, 0];
                    break; // Orange
                  case 'Low':
                    fillColor = [50, 205, 50];
                    break; // Vert
                  default:
                    fillColor = [200, 200, 200]; // Gris par défaut
                }

                // Dessiner un rectangle de couleur
                doc.setFillColor(fillColor[0], fillColor[1], fillColor[2]);
                doc.rect(data.cell.x + 1, currentTextY - 2, 3, 3, 'F');

                // Ajouter le texte à côté du rectangle
                doc.setTextColor(0, 0, 0);
                doc.text(line, data.cell.x + 5, currentTextY);

                // Avancer pour la prochaine ligne
                currentTextY += 4;
              }
            }
          }
        }
      },
    });

    // Pied de page
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.text(
        `Page ${i} sur ${pageCount} - Généré le ${format(new Date(), 'dd/MM/yyyy à HH:mm')}`,
        105,
        doc.internal.pageSize.height - 10,
        { align: 'center' }
      );
    }

    // Télécharger le PDF
    doc.save(
      `Planning_${format(days[0].date, 'yyyyMMdd')}_${format(days[6].date, 'yyyyMMdd')}.pdf`
    );
  };

  // Fonction pour personnaliser l'affichage des tâches dans le calendrier
  const renderTaskContent = (eventInfo: any) => {
    const priority = eventInfo.event.extendedProps.calendar || 'Medium';

    const colorClass =
      priority === 'High'
        ? 'bg-rose-500 text-white'
        : priority === 'Medium'
          ? 'bg-amber-500 text-white'
          : 'bg-emerald-500 text-white';

    const employe = eventInfo.event.extendedProps.employe || 'Non assigné';
    const departement = eventInfo.event.extendedProps.departementId || '';

    return (
      <div className={`p-1.5 rounded-md ${colorClass} shadow-sm overflow-hidden`}>
        <div className='font-medium text-xs truncate'>{eventInfo.event.title}</div>
        <div className='flex items-center justify-between text-xs text-white/80 mt-0.5'>
          <span className='truncate'>👤 {employe}</span>
          {departement && <span className='truncate hidden md:inline'>📁 {departement}</span>}
        </div>
      </div>
    );
  };

  return (
    <div className='min-h-screen bg-slate-50 flex flex-col'>
      <header className='bg-white shadow-sm border-b border-slate-200'>
        <div className='container mx-auto p-4 md:px-6 lg:px-8 flex items-center justify-between'>
          <h1 className='text-2xl font-semibold text-slate-800'>Planning Hebdomadaire</h1>
          <div className='flex gap-2'>
            <button
              onClick={() => setView('grid')}
              className={`px-3 py-1 rounded-md ${view === 'grid' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}
            >
              Vue Grille
            </button>
            <button
              onClick={() => setView('calendar')}
              className={`px-3 py-1 rounded-md ${view === 'calendar' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'}`}
            >
              Vue Calendrier
            </button>
          </div>
        </div>
      </header>

      <main className='container mx-auto p-4 md:px-6 lg:px-8 flex-1'>
        {/* Message d'erreur */}
        {error && (
          <div className='bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded'>
            <p>{error}</p>
            <button onClick={() => window.location.reload()} className='mt-2 text-sm underline'>
              Actualiser la page
            </button>
          </div>
        )}

        {/* Contrôles et filtres */}
        <div className='bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6'>
          <div className='p-4 md:p-6 border-b border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4'>
            <div className='flex items-center gap-2'>
              <button
                onClick={() => changeWeek(-1)}
                className='h-9 w-9 flex items-center justify-center rounded border border-gray-300 hover:bg-gray-50'
                aria-label="Semaine précédente"
              >
                <ChevronLeft className='h-4 w-4 text-blue-800' />
              </button>
              <div className='text-lg font-medium text-slate-800 flex items-center gap-2'>
                <CalendarIcon className='h-5 w-5 text-blue-600' />
                <span>
                  Semaine du {format(days[0].date, 'dd MMMM', { locale: fr })} au{' '}
                  {format(days[6].date, 'dd MMMM yyyy', { locale: fr })}
                </span>
              </div>
              <button
                onClick={() => changeWeek(1)}
                className='h-9 w-9 flex items-center justify-center rounded border border-gray-300 hover:bg-gray-50'
                aria-label="Semaine suivante"
              >
                <ChevronRight className='h-4 w-4 text-amber-700' />
              </button>
            </div>

            <div className='flex items-center gap-3 flex-wrap text-slate-700'>
              <div className='flex items-center gap-2'>
                <span className='text-sm font-medium text-slate-700'>Mois:</span>
                <select
                  value={selectedMonth.toString()}
                  onChange={(e) => handleMonthChange(e.target.value)}
                  className='h-9 rounded border border-gray-300 text-sm'
                  aria-label="Sélectionner le mois"
                >
                  {months.map((month) => (
                    <option key={month.value} value={month.value}>
                      {month.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className='flex items-center gap-2'>
                <span className='text-sm font-medium text-slate-700'>Année:</span>
                <select
                  value={selectedYear.toString()}
                  onChange={(e) => handleYearChange(e.target.value)}
                  className='h-9 rounded border border-gray-300 text-sm'
                  aria-label="Sélectionner l'année"
                >
                  {years.map((year) => (
                    <option key={year} value={year.toString()}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={exportToPDF}
                className='ml-2 h-9 px-3 rounded bg-blue-600 text-white hover:bg-blue-700 transition-colors flex items-center gap-1'
              >
                <Download className='h-4 w-4' />
                <span>Exporter</span>
              </button>
            </div>
          </div>

          {/* Filtres */}
          <div className='p-4 flex flex-wrap items-center gap-4 text-slate-700'>
            <div className='flex items-center gap-2'>
              <Filter className='h-4 w-4 text-slate-400' />
              <span className='text-sm font-medium'>Filtres:</span>
            </div>

            <div className='flex-1 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3'>
              <div>
                <label
                  htmlFor='dept-filter'
                  className='block text-xs font-medium text-gray-700 mb-1'
                >
                  Département
                </label>
                <select
                  id='dept-filter'
                  value={selectedDepartment || ''}
                  onChange={(e) => setSelectedDepartment(e.target.value || null)}
                  className='w-full rounded border-gray-300 shadow-sm text-sm'
                >
                  <option value=''>Tous les départements</option>
                  {departments.map((dept) => (
                    <option key={dept.titre} value={dept.titre}>
                      {dept.titre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor='user-filter'
                  className='block text-xs font-medium text-gray-700 mb-1'
                >
                  Employé
                </label>
                <select
                  id='user-filter'
                  value={selectedUser?.toString() || ''}
                  onChange={(e) =>
                    setSelectedUser(e.target.value ? parseInt(e.target.value) : null)
                  }
                  className='w-full rounded border-gray-300 shadow-sm text-sm'
                >
                  <option value=''>Tous les employés</option>
                  {users
                    .filter(
                      (user) =>
                        !selectedDepartment || user.departement?.titre === selectedDepartment
                    )
                    .map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.nom_complet}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor='project-filter'
                  className='block text-xs font-medium text-gray-700 mb-1'
                >
                  Projet
                </label>
                <select
                  id='project-filter'
                  value={selectedProject?.toString() || ''}
                  onChange={(e) =>
                    setSelectedProject(e.target.value ? parseInt(e.target.value) : null)
                  }
                  className='w-full rounded border-gray-300 shadow-sm text-sm'
                >
                  <option value=''>Tous les projets</option>
                  {projets.map((projet) => (
                    <option className='text-slate-700' key={projet.id} value={projet.id}>
                      {projet.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor='priority-filter'
                  className='block text-xs font-medium text-gray-700 mb-1'
                >
                  Priorité
                </label>
                <select
                  id='priority-filter'
                  value={selectedPriority || ''}
                  onChange={(e) => setSelectedPriority(e.target.value || null)}
                  className='w-full rounded border-gray-300 shadow-sm text-sm'
                >
                  <option value=''>Toutes les priorités</option>
                  <option value='Low'>Basse</option>
                  <option value='Medium'>Moyenne</option>
                  <option value='High'>Haute</option>
                </select>
              </div>
            </div>

            <button
              onClick={() => {
                setSelectedDepartment(null);
                setSelectedUser(null);
                setSelectedProject(null);
                setSelectedPriority(null);
              }}
              className='px-3 py-1 text-xs text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-full'
            >
              Réinitialiser
            </button>
          </div>
        </div>

        {/* Affichage du contenu principal */}
        {isLoading ? (
          <div className='flex items-center justify-center h-64'>
            <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
            <span className='ml-3 text-sm text-slate-600'>Chargement du planning...</span>
          </div>
        ) : (
          <>
            {/* Vue Grille */}
            {view === 'grid' && (
              <div className='bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden'>
                {/* En-têtes des jours */}
                <div className='grid grid-cols-8 border-b border-slate-200'>
                  <div className='p-3 bg-slate-50 border-r border-slate-200'>
                    <div className='font-medium text-sm text-slate-500'>Employé</div>
                  </div>

                  {days.map((day, index) => (
                    <div
                      key={index}
                      className={`p-3 ${day.isWeekend ? 'bg-slate-50/70' : 'bg-slate-50'} text-center border-r border-slate-200 last:border-r-0`}
                    >
                      <div className='font-medium text-sm text-slate-900'>
                        {day.label.charAt(0).toUpperCase() + day.label.slice(1)}
                      </div>
                      <div className='text-xs text-slate-500'>{day.formattedDate}</div>
                    </div>
                  ))}
                </div>

                {/* Grille des employés et tâches */}
                <div className='divide-y divide-slate-200'>
                  {/* Pour chaque employé */}
                  {users
                    .filter(
                      (user) =>
                        !selectedDepartment || user.departement?.titre === selectedDepartment
                    )
                    .filter((user) => !selectedUser || user.id === selectedUser)
                    .map((user) => (
                      <div key={user.id} className='grid grid-cols-8'>
                        {/* Colonne de l'employé */}
                        <div className='p-3 bg-white border-r border-slate-200 flex items-center space-x-2'>
                          <div className='w-8 h-8 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center font-medium text-sm'>
                            {user.nom_complet.charAt(0)}
                          </div>
                          <div>
                            <div className='font-medium text-sm text-slate-900 truncate max-w-[120px]'>
                              {user.nom_complet}
                            </div>
                            <div className='text-xs text-slate-500'>{user.departement?.titre}</div>
                          </div>
                        </div>

                        {/* Cellules pour chaque jour */}
                        {days.map((day, dayIndex) => {
                          const tachesForDay = getTachesForDayAndUser(day.date, user.id);
                          const totalItems = tachesForDay.length;

                          return (
                            <div
                              key={dayIndex}
                              className={`p-2 border-r border-slate-200 last:border-r-0 ${day.isWeekend ? 'bg-slate-50/30' : 'bg-white'} relative min-h-[100px]`}
                            >
                              {/* Afficher les tâches du jour */}
                              <div className='space-y-2 h-full flex flex-col'>
                                {tachesForDay.map((tache, tacheIndex) => {
                                  const priority = tache.priority;
                                  const priorityColor =
                                    priority === 'High'
                                      ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                      : priority === 'Medium'
                                        ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                        : 'bg-emerald-100 text-emerald-800 border border-emerald-200';

                                  return (
                                    <div
                                      key={tacheIndex}
                                      onClick={() => handleEventClick({ event: tache })}
                                      className={`p-2 rounded-lg shadow-sm text-sm font-medium truncate ${priorityColor} cursor-pointer hover:shadow-md transition-shadow`}
                                    >
                                      {tache.title}
                                      {tache.extendedProps.projet && (
                                        <div className='text-xs mt-1 opacity-75 truncate'>
                                          {tache.extendedProps.projet}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}

                                {/* Bouton d'ajout si moins de 3 tâches */}
                                {totalItems < 3 && (
                                  <button
                                    onClick={() => handleAddTask(day.date, user)}
                                    className='mt-auto text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors flex items-center justify-center gap-1 py-1 rounded-md hover:bg-slate-200/50'
                                  >
                                    <Plus className='h-3 w-3' />
                                    <span>{totalItems > 0 ? 'Ajouter' : 'Ajouter une tâche'}</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))}

                  {/* Message si aucun résultat */}
                  {users
                    .filter(
                      (user) =>
                        !selectedDepartment || user.departement?.titre === selectedDepartment
                    )
                    .filter((user) => !selectedUser || user.id === selectedUser).length === 0 && (
                      <div className='p-8 text-center text-slate-500'>
                        Aucun employé ne correspond aux critères de filtrage.
                      </div>
                    )}
                </div>
              </div>
            )}

            {/* Vue Calendrier */}
            {view === 'calendar' && (
              <div className='bg-white rounded-xl shadow-sm border border-slate-200 p-4'>
                <div className='h-[600px]'>
                  <FullCalendar
                    ref={calendarRef}
                    plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                    initialView='dayGridMonth'
                    headerToolbar={{
                      left: 'prev,next today',
                      center: 'title',
                      right: 'dayGridMonth,timeGridWeek,timeGridDay',
                    }}
                    events={filteredEvents}
                    selectable={true}
                    selectMirror={true}
                    select={handleDateSelect}
                    eventClick={handleEventClick}
                    eventContent={renderTaskContent}
                    height='100%'
                    locale='fr'
                    firstDay={1}
                  />
                </div>
              </div>
            )}
          </>
        )}

        {/* Zone de débogage (à supprimer en production) */}
        {/*{taches.length === 0 && !isLoading && (
          <div className='mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md'>
            <p className='text-yellow-700 mb-2 font-medium'>Information de débogage:</p>
            <pre className='text-xs text-yellow-800 whitespace-pre-wrap'>{debug}</pre>
            <hr className='my-2 border-yellow-200' />
            <p className='text-yellow-700 text-sm'>
              Nombre de tâches: {taches.length}
              <br />
              Nombre d'utilisateurs: {users.length}
              <br />
              Nombre de projets: {projets.length}
            </p>
          </div>
        )}*/}
      </main>

      {/* Modal d'ajout/édition de tâche */}
      {showModal && (
        <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 text-gray-800'>
          <div className='bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden'>
            <div className='p-4 border-b border-gray-200 flex justify-between items-center'>
              <h3 className='text-lg font-medium'>
                {modalData.id_tache ? 'Modifier la tâche' : 'Ajouter une tâche'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className='text-gray-400 hover:text-gray-500'
                aria-label="Fermer"
              >
                <X className='h-5 w-5' />
              </button>
            </div>

            <div className='p-4 space-y-4'>
              <div>
                <label htmlFor='libelle' className='block text-sm font-medium text-gray-700 mb-1'>
                  Libellé*
                </label>
                <input
                  type='text'
                  id='libelle'
                  value={modalData.libelle}
                  onChange={(e) => setModalData({ ...modalData, libelle: e.target.value })}
                  className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm'
                  placeholder='Titre de la tâche'
                  required
                />
              </div>

              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label htmlFor='id' className='block text-sm font-medium text-gray-700 mb-1'>
                    Employé*
                  </label>
                  <select
                    id='id'
                    value={modalData.id}
                    onChange={(e) => setModalData({ ...modalData, id: parseInt(e.target.value) })}
                    className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm'
                    required
                  >
                    <option value=''>-- Sélectionner --</option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        {user.nom_complet}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor='departement'
                    className='block text-sm font-medium text-gray-700 mb-1'
                  >
                    Département*
                  </label>
                  <select
                    id='departement'
                    value={modalData.departement}
                    onChange={(e) => setModalData({ ...modalData, departement: e.target.value })}
                    className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm'
                    required
                  >
                    <option value=''>-- Sélectionner --</option>
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.titre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label
                    htmlFor='id_projet'
                    className='block text-sm font-medium text-gray-700 mb-1'
                  >
                    Projet
                  </label>
                  <select
                    id='id_projet'
                    value={modalData.id_projet || ''}
                    onChange={(e) =>
                      setModalData({
                        ...modalData,
                        id_projet: e.target.value ? parseInt(e.target.value) : null,
                      })
                    }
                    required
                    className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm'
                  >
                    <option value=''>Sélectionner un projet</option>
                    {projets.map((projet) => (
                      <option key={projet.id} value={projet.id}>
                        {projet.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor='priorite' className='block text-sm font-medium text-gray-700 mb-1'>
                    Priorité*
                  </label>
                  <select
                    id='priorite'
                    value={modalData.priorite}
                    onChange={(e) =>
                      setModalData({ ...modalData, priorite: parseInt(e.target.value) })
                    }
                    className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm'
                    required
                  >
                    <option value='1'>Basse</option>
                    <option value='2'>Moyenne</option>
                    <option value='3'>Haute</option>
                  </select>
                </div>
              </div>

              <div className='grid grid-cols-2 gap-4'>
                <div>
                  <label
                    htmlFor='datedebut'
                    className='block text-sm font-medium text-gray-700 mb-1'
                  >
                    Date de début*
                  </label>
                  <input
                    type='date'
                    id='datedebut'
                    value={modalData.datedebut}
                    onChange={(e) => setModalData({ ...modalData, datedebut: e.target.value })}
                    className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm'
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor='echeance'
                    className='block text-sm font-medium text-gray-700 mb-1'
                  >
                    Échéance (jours)*
                  </label>
                  <input
                    type='number'
                    id='echeance'
                    min='1'
                    value={modalData.echeance}
                    onChange={(e) =>
                      setModalData({ ...modalData, echeance: parseInt(e.target.value) })
                    }
                    className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm'
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor='status' className='block text-sm font-medium text-gray-700 mb-1'>
                  Statut*
                </label>
                <select
                  id='status'
                  value={modalData.status}
                  onChange={(e) => setModalData({ ...modalData, status: e.target.value })}
                  className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm'
                  required
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor='motif' className='block text-sm font-medium text-gray-700 mb-1'>
                  Description
                </label>
                <textarea
                  id='motif'
                  value={modalData.motif || ''}
                  onChange={(e) => setModalData({ ...modalData, motif: e.target.value })}
                  className='w-full rounded-md border border-gray-300 px-3 py-2 text-sm'
                  rows={3}
                  placeholder='Description optionnelle de la tâche'
                />
              </div>

              <div className='flex justify-between items-center mt-6'>
                {modalData.id_tache && (
                  <button
                    onClick={handleDeleteTask}
                    className='px-3 py-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1'
                    disabled={isSubmitting}
                  >
                    <Trash2 className='h-4 w-4' />
                    {isSubmitting ? 'Suppression...' : 'Supprimer'}
                  </button>
                )}

                <div className='flex gap-3 ml-auto'>
                  <button
                    onClick={() => setShowModal(false)}
                    className='px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50'
                    disabled={isSubmitting}
                  >
                    Annuler
                  </button>

                  <button
                    onClick={handleSaveTask}
                    className='px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700'
                    disabled={isSubmitting || !modalData.libelle || !modalData.datedebut}
                  >
                    {isSubmitting
                      ? 'Enregistrement...'
                      : modalData.id_tache
                        ? 'Mettre à jour'
                        : 'Ajouter la tâche'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Note au bas de la page */}
      <footer className='mt-6 p-4 text-sm text-gray-500 text-center'>
        <p>
          Note: Les tâches sont organisées par département, avec les employés et projets associés.
          Un maximum de 3 tâches peut être assigné par jour pour chaque employé.
        </p>
      </footer>
    </div>
  );
};

export default PlanningPage;
