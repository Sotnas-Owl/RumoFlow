import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Inbox,
  Grid,
  ListOrdered,
  Repeat,
  Timer,
  BookOpen,
  LayoutDashboard,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Zap,
  Clock,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Check,
  X,
  Menu,
  Compass,
  Bell,
  Sparkles,
  Download,
  Upload,
  HardDrive,
  Star,
  FileText,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

// ============================================================================
// CONSTANTES E CONFIGURAÇÕES DO MODELO RUMOFLOW
// ============================================================================

const STORAGE_KEY = 'rumoflow_workspace_v2_2';

const EISENHOWER_META = {
  Q1: {
    id: 'Q1',
    title: 'Q1 • Fazer Agora',
    subtitle: 'Urgente e Importante',
    badge:
      'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800',
    bgSoft: 'bg-rose-50/60 dark:bg-rose-950/20',
    dot: 'bg-rose-500'
  },
  Q2: {
    id: 'Q2',
    title: 'Q2 • Agendar',
    subtitle: 'Importante, Não Urgente',
    badge:
      'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-800',
    bgSoft: 'bg-indigo-50/60 dark:bg-indigo-950/20',
    dot: 'bg-indigo-500'
  },
  Q3: {
    id: 'Q3',
    title: 'Q3 • Delegar',
    subtitle: 'Urgente, Não Importante',
    badge:
      'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800',
    bgSoft: 'bg-amber-50/60 dark:bg-amber-950/20',
    dot: 'bg-amber-500'
  },
  Q4: {
    id: 'Q4',
    title: 'Q4 • Eliminar',
    subtitle: 'Nem Urgente, Nem Importante',
    badge:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    bgSoft: 'bg-slate-50/80 dark:bg-slate-900/40',
    dot: 'bg-slate-400'
  }
};

const INITIAL_TASKS = [
  {
    id: 't-1',
    title: 'Responder e-mail de confirmação de reunião',
    notes: 'Resposta objetiva com horário disponível',
    estimatedMinutes: 2,
    eisenhower: null,
    inIvyLee: false,
    ivyLeeOrder: null,
    isFrog: false,
    completed: false,
    completedBy2MinRule: false,
    createdAt: '2026-12-13'
  },
  {
    id: 't-2',
    title: 'Definir variáveis do estudo de caso N=1 (RumoFlow)',
    notes: 'Estruturar métricas de procrastinação e aderência',
    estimatedMinutes: 45,
    eisenhower: 'Q1',
    inIvyLee: true,
    ivyLeeOrder: 1,
    isFrog: true,
    completed: false,
    completedBy2MinRule: false,
    createdAt: '2026-12-13'
  },
  {
    id: 't-3',
    title: 'Revisar demandas pendentes da semana',
    notes: 'Classificar na Matriz de Eisenhower',
    estimatedMinutes: 20,
    eisenhower: null,
    inIvyLee: false,
    ivyLeeOrder: null,
    isFrog: false,
    completed: false,
    completedBy2MinRule: false,
    createdAt: '2026-12-13'
  }
];

const INITIAL_ROUTINES = [
  { id: 'r-1', title: 'Revisar Central de Tarefas ao iniciar o dia', frequency: 'Diária', completed: false },
  { id: 'r-2', title: 'Executar o Sapo do Dia antes de checar mensagens', frequency: 'Diária', completed: false },
  { id: 'r-3', title: 'Registrar feedback diário do auto-teste (N=1)', frequency: 'Diária', completed: false },
  { id: 'r-4', title: 'Fazer backup local (.json) do RumoFlow', frequency: 'Semanal', completed: false }
];

const INITIAL_TWO_LISTS = [
  { id: 'g-1', title: 'Validar o protótipo RumoFlow no auto-teste (N=1)', isTop5: true },
  { id: 'g-2', title: 'Escrever e submeter o artigo científico', isTop5: true },
  { id: 'g-3', title: 'Manter consistência diária nas metas essenciais', isTop5: true },
  { id: 'g-4', title: 'Testar ferramentas aleatórias sem critério', isTop5: false }
];

const INITIAL_ARTICLE_NOTES = `# Estudo Científico RumoFlow (Início: 13/12/2026)

## 1. Problema de Pesquisa
Pessoas com dificuldade em manter metas costumam falhar em ferramentas passivas de produtividade devido à sobrecarga decisória e à procrastinação inicial.

## 2. Hipótese Central
Um sistema condutor baseado em funil evolutivo (Filtro <= 2 min -> Matriz de Eisenhower -> Preenchimento guiado do Ivy Lee -> Foco único no Sapo -> Feedback diário) reduz a fricção de decisão e aumenta a aderência às metas.

## 3. Metodologia Inicial
Estudo de Caso Único (N=1) com coleta longitudinal diária pelo próprio pesquisador utilizando o protótipo RumoFlow.`;

// ============================================================================
// ERROR BOUNDARY (GARANTE QUE NUNCA FIQUE TELA BRANCA)
// ============================================================================

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Erro inesperado na interface.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-rose-200 rounded-2xl p-6 shadow-sm text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Ops! Algo saiu do esperado</h2>
            <p className="text-xs text-slate-600 break-words">{this.state.message}</p>
            <button
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2.5 rounded-xl"
            >
              <RotateCcw className="w-4 h-4" /> Recarregar RumoFlow
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// APLICAÇÃO PRINCIPAL RUMOFLOW
// ============================================================================

function RumoFlowApp() {
  // Carregamento inicial seguro do localStorage
  const loadSavedData = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const saved = useMemo(() => loadSavedData(), []);

  // Estados de Navegação
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [centralSubTab, setCentralSubTab] = useState('triagem'); // 'triagem' | 'banco'

  // Estados de Dados Persistidos
  const [tasks, setTasks] = useState(saved?.tasks || INITIAL_TASKS);
  const [routines, setRoutines] = useState(saved?.routines || INITIAL_ROUTINES);
  const [twoLists, setTwoLists] = useState(saved?.twoLists || INITIAL_TWO_LISTS);
  const [pomodoroCycles, setPomodoroCycles] = useState(saved?.pomodoroCycles ?? 0);
  const [autoPilot, setAutoPilot] = useState(saved?.autoPilot ?? true);
  const [feedbackLogs, setFeedbackLogs] = useState(saved?.feedbackLogs || []);
  const [articleNotes, setArticleNotes] = useState(saved?.articleNotes || INITIAL_ARTICLE_NOTES);

  // Estado de Toast (Feedback Visual sem usar alert())
  const [toast, setToast] = useState(null);
  const fileInputRef = useRef(null);

  // Formulários
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskMinutes, setNewTaskMinutes] = useState(15);
  const [newTaskNotes, setNewTaskNotes] = useState('');

  const [newRoutineTitle, setNewRoutineTitle] = useState('');
  const [newRoutineFreq, setNewRoutineFreq] = useState('Diária');

  const [newGoalTitle, setNewGoalTitle] = useState('');

  // Formulário de Feedback N=1
  const [fbProcrastination, setFbProcrastination] = useState(2);
  const [fbAdherence, setFbAdherence] = useState(4);
  const [fbNote, setFbNote] = useState('');

  // Estados do Pomodoro
  const [pomoMode, setPomoMode] = useState('focus'); // 'focus' | 'short' | 'long'
  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);
  const [pomoTaskId, setPomoTaskId] = useState(null);

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type });
    setTimeout(() => {
      setToast((current) => (current?.msg === msg ? null : current));
    }, 3200);
  };

  // Persistência Automática no Dispositivo
  useEffect(() => {
    try {
      const payload = {
        version: '2.2',
        updatedAt: new Date().toISOString(),
        tasks,
        routines,
        twoLists,
        pomodoroCycles,
        autoPilot,
        feedbackLogs,
        articleNotes
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Falha silenciosa caso armazenamento esteja indisponível
    }
  }, [tasks, routines, twoLists, pomodoroCycles, autoPilot, feedbackLogs, articleNotes]);

  // Timer do Pomodoro
  useEffect(() => {
    if (!pomoRunning) return;
    const interval = setInterval(() => {
      setPomoSeconds((prev) => {
        if (prev <= 1) {
          setPomoRunning(false);
          if (pomoMode === 'focus') {
            setPomodoroCycles((c) => c + 1);
            showToast('Ciclo Pomodoro concluído! Hora de uma pausa curta.', 'success');
          } else {
            showToast('Pausa encerrada! Pronto para o próximo foco.', 'info');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [pomoRunning, pomoMode]);

  // ==========================================================================
  // DADOS DERIVADOS DO FUNIL EVOLUTIVO
  // ==========================================================================

  const activeTasks = useMemo(() => tasks.filter((t) => !t.completed), [tasks]);
  const completedTasks = useMemo(() => tasks.filter((t) => t.completed), [tasks]);

  const twoMinTasks = useMemo(
    () => activeTasks.filter((t) => t.estimatedMinutes <= 2 && !t.eisenhower),
    [activeTasks]
  );

  const unclassifiedTasks = useMemo(
    () => activeTasks.filter((t) => t.estimatedMinutes > 2 && !t.eisenhower),
    [activeTasks]
  );

  const ivyLeeTasks = useMemo(
    () =>
      activeTasks
        .filter((t) => t.inIvyLee)
        .sort((a, b) => (a.ivyLeeOrder || 99) - (b.ivyLeeOrder || 99)),
    [activeTasks]
  );

  const frogTask = useMemo(() => tasks.find((t) => t.isFrog && !t.completed) || null, [tasks]);
  const dailyRoutines = useMemo(() => routines.filter((r) => r.frequency === 'Diária'), [routines]);

  // Motor do Condutor Ativo (Define a próxima ação recomendada)
  const guidedStep = useMemo(() => {
    if (twoMinTasks.length > 0) {
      return {
        stage: 'ALERTA 2 MINUTOS',
        title: `Você tem ${twoMinTasks.length} tarefa(s) rápida(s) de ≤ 2 min.`,
        description: 'Resolva agora para evitar acúmulo mental antes de ir para a Matriz.',
        actionLabel: 'Resolver Agora',
        targetTab: 'central',
        color: 'from-emerald-600 to-teal-600'
      };
    }

    if (unclassifiedTasks.length > 0) {
      return {
        stage: 'CHAMADA EISENHOWER',
        title: `${unclassifiedTasks.length} demanda(s) aguardando classificação na Matriz.`,
        description: 'Defina urgência e importância para que o RumoFlow monte seu Ivy Lee.',
        actionLabel: 'Classificar Agora',
        targetTab: 'central',
        color: 'from-amber-600 to-orange-600'
      };
    }

    const eligibleForIvy = activeTasks.filter(
      (t) => (t.eisenhower === 'Q1' || t.eisenhower === 'Q2') && !t.inIvyLee
    );
    if (ivyLeeTasks.length < 6 && eligibleForIvy.length > 0) {
      return {
        stage: 'PREENCHER IVY LEE',
        title: `Há ${eligibleForIvy.length} tarefa(s) Q1/Q2 pronta(s) para o Ivy Lee.`,
        description: 'Preencha automaticamente sua lista de até 6 prioridades do dia.',
        actionLabel: 'Preencher Ivy Lee',
        targetTab: 'ivylee',
        isAutoFillAction: true,
        color: 'from-indigo-600 to-blue-600'
      };
    }

    if (ivyLeeTasks.length > 0 && !frogTask) {
      return {
        stage: 'ELEGER SAPO DO DIA',
        title: 'Escolha a tarefa mais crítica para atacar primeiro.',
        description: 'Definir o Sapo elimina a paralisia de decisão no início do trabalho.',
        actionLabel: 'Definir Sapo',
        targetTab: 'ivylee',
        color: 'from-rose-600 to-pink-600'
      };
    }

    if (frogTask) {
      return {
        stage: 'FOCO NO SAPO',
        title: `Atacar primeiro: "${frogTask.title}"`,
        description: 'Inicie um bloco Pomodoro dedicado exclusivamente ao seu Sapo.',
        actionLabel: 'Focar com Pomodoro',
        targetTab: 'extras',
        attackFrog: true,
        color: 'from-rose-600 to-orange-600'
      };
    }

    return {
      stage: 'FECHAMENTO & FEEDBACK',
      title: 'Demandas sob controle! Registre o feedback do dia.',
      description: 'Anote procrastinação e aderência no diário do seu auto-teste (N=1).',
      actionLabel: 'Registrar Feedback',
      targetTab: 'artigo',
      color: 'from-slate-800 to-indigo-900'
    };
  }, [twoMinTasks, unclassifiedTasks, activeTasks, ivyLeeTasks, frogTask]);

  // ==========================================================================
  // AÇÕES DE TAREFAS E CONDUÇÃO AUTOMÁTICA
  // ==========================================================================

  const handleAddTask = (e) => {
    e.preventDefault();
    const title = newTaskTitle.trim();
    if (!title) return;
    const mins = Math.max(1, parseInt(newTaskMinutes, 10) || 15);

    const newTask = {
      id: `t-${Date.now()}`,
      title,
      notes: newTaskNotes.trim(),
      estimatedMinutes: mins,
      eisenhower: null,
      inIvyLee: false,
      ivyLeeOrder: null,
      isFrog: false,
      completed: false,
      completedBy2MinRule: false,
      createdAt: new Date().toISOString().slice(0, 10)
    };

    setTasks((prev) => [newTask, ...prev]);
    setNewTaskTitle('');
    setNewTaskNotes('');
    setNewTaskMinutes(15);
    setCentralSubTab('triagem');

    if (mins <= 2) {
      showToast('Tarefa ≤ 2 min adicionada na Fila de Triagem! Resolva agora.', 'success');
    } else {
      showToast('Demanda adicionada! Classifique na Matriz de Eisenhower.', 'info');
    }
  };

  const completeByTwoMinRule = (id) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, completed: true, completedBy2MinRule: true, inIvyLee: false, isFrog: false }
          : t
      )
    );
    showToast('Resolvida pela regra dos 2 minutos!', 'success');
  };

  const classifyEisenhower = (id, quadrant) => {
    setTasks((prev) => {
      const currentIvyCount = prev.filter((t) => !t.completed && t.inIvyLee).length;
      const hasActiveFrog = prev.some((t) => !t.completed && t.isFrog);

      return prev.map((t) => {
        if (t.id !== id) return t;
        const shouldAutoIvy =
          autoPilot && (quadrant === 'Q1' || quadrant === 'Q2') && !t.inIvyLee && currentIvyCount < 6;
        const shouldAutoFrog = autoPilot && quadrant === 'Q1' && !hasActiveFrog;

        return {
          ...t,
          eisenhower: quadrant,
          inIvyLee: shouldAutoIvy ? true : t.inIvyLee,
          ivyLeeOrder: shouldAutoIvy ? currentIvyCount + 1 : t.ivyLeeOrder,
          isFrog: shouldAutoFrog ? true : t.isFrog
        };
      });
    });

    if (autoPilot && (quadrant === 'Q1' || quadrant === 'Q2')) {
      showToast(`Classificada em ${quadrant} e promovida ao Ivy Lee!`, 'success');
    } else {
      showToast(`Classificada em ${quadrant}.`, 'info');
    }
  };

  const autoFillIvyLee = () => {
    setTasks((prev) => {
      const currentIvy = prev.filter((t) => !t.completed && t.inIvyLee);
      let slots = 6 - currentIvy.length;
      if (slots <= 0) return prev;

      const candidates = [
        ...prev.filter((t) => !t.completed && !t.inIvyLee && t.eisenhower === 'Q1'),
        ...prev.filter((t) => !t.completed && !t.inIvyLee && t.eisenhower === 'Q2')
      ].slice(0, slots);

      const candidateIds = new Set(candidates.map((c) => c.id));
      let nextOrder = currentIvy.length + 1;
      let hasFrog = prev.some((t) => !t.completed && t.isFrog);

      return prev.map((t) => {
        if (!candidateIds.has(t.id)) return t;
        const makeFrog = !hasFrog && t.eisenhower === 'Q1';
        if (makeFrog) hasFrog = true;
        const updated = {
          ...t,
          inIvyLee: true,
          ivyLeeOrder: nextOrder++,
          isFrog: makeFrog ? true : t.isFrog
        };
        return updated;
      });
    });
    setActiveTab('ivylee');
    showToast('Ivy Lee preenchido a partir de Q1 e Q2!', 'success');
  };

  const toggleIvyLee = (id) => {
    setTasks((prev) => {
      const target = prev.find((t) => t.id === id);
      if (!target) return prev;

      if (target.inIvyLee) {
        return prev.map((t) =>
          t.id === id ? { ...t, inIvyLee: false, ivyLeeOrder: null, isFrog: false } : t
        );
      }

      const activeIvyCount = prev.filter((t) => !t.completed && t.inIvyLee).length;
      if (activeIvyCount >= 6) {
        showToast('O Método Ivy Lee permite no máximo 6 prioridades por dia.', 'warning');
        return prev;
      }

      return prev.map((t) =>
        t.id === id ? { ...t, inIvyLee: true, ivyLeeOrder: activeIvyCount + 1 } : t
      );
    });
  };

  const setAsFrog = (id) => {
    setTasks((prev) => {
      const target = prev.find((t) => t.id === id);
      if (!target) return prev;
      const activeIvyCount = prev.filter((t) => !t.completed && t.inIvyLee).length;

      return prev.map((t) => {
        if (t.id === id) {
          return {
            ...t,
            isFrog: !t.isFrog,
            inIvyLee: !t.isFrog ? true : t.inIvyLee,
            ivyLeeOrder: !t.isFrog && !t.inIvyLee ? Math.min(6, activeIvyCount + 1) : t.ivyLeeOrder
          };
        }
        return { ...t, isFrog: false };
      });
    });
    showToast('Sapo do Dia atualizado!', 'success');
  };

  const moveIvyLee = (id, direction) => {
    const ordered = [...ivyLeeTasks];
    const index = ordered.findIndex((t) => t.id === id);
    if (index === -1) return;
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= ordered.length) return;

    [ordered[index], ordered[swapIndex]] = [ordered[swapIndex], ordered[index]];
    const orderMap = {};
    ordered.forEach((t, idx) => {
      orderMap[t.id] = idx + 1;
    });

    setTasks((prev) =>
      prev.map((t) => (orderMap[t.id] ? { ...t, ivyLeeOrder: orderMap[t.id] } : t))
    );
  };

  const toggleTaskComplete = (id) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              isFrog: !t.completed ? false : t.isFrog
            }
          : t
      )
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    showToast('Tarefa removida.', 'info');
  };

  const focusWithPomodoro = (taskId) => {
    setPomoTaskId(taskId);
    setPomoMode('focus');
    setPomoSeconds(25 * 60);
    setPomoRunning(false);
    setActiveTab('extras');
    showToast('Pomodoro preparado para a tarefa selecionada!', 'info');
  };

  // ==========================================================================
  // AÇÕES DE ROTINAS, DUAS LISTAS, FEEDBACK E BACKUP LOCAL
  // ==========================================================================

  const handleAddRoutine = (e) => {
    e.preventDefault();
    if (!newRoutineTitle.trim()) return;
    setRoutines((prev) => [
      ...prev,
      { id: `r-${Date.now()}`, title: newRoutineTitle.trim(), frequency: newRoutineFreq, completed: false }
    ]);
    setNewRoutineTitle('');
    showToast('Rotina adicionada ao protocolo.', 'success');
  };

  const toggleRoutine = (id) => {
    setRoutines((prev) => prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r)));
  };

  const resetDailyRoutines = () => {
    setRoutines((prev) =>
      prev.map((r) => (r.frequency === 'Diária' ? { ...r, completed: false } : r))
    );
    showToast('Protocolo diário reiniciado para um novo dia!', 'info');
  };

  const deleteRoutine = (id) => {
    setRoutines((prev) => prev.filter((r) => r.id !== id));
  };

  const handleAddGoal = (e) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    const top5Count = twoLists.filter((g) => g.isTop5).length;
    setTwoLists((prev) => [
      ...prev,
      { id: `g-${Date.now()}`, title: newGoalTitle.trim(), isTop5: top5Count < 5 }
    ]);
    setNewGoalTitle('');
  };

  const toggleGoalTop5 = (id) => {
    setTwoLists((prev) => {
      const target = prev.find((g) => g.id === id);
      if (!target) return prev;
      const top5Count = prev.filter((g) => g.isTop5).length;
      if (!target.isTop5 && top5Count >= 5) {
        showToast('A Lista A aceita no máximo 5 prioridades vitais.', 'warning');
        return prev;
      }
      return prev.map((g) => (g.id === id ? { ...g, isTop5: !g.isTop5 } : g));
    });
  };

  const deleteGoal = (id) => {
    setTwoLists((prev) => prev.filter((g) => g.id !== id));
  };

  const handleSaveFeedback = (e) => {
    e.preventDefault();
    const entry = {
      id: `fb-${Date.now()}`,
      date: new Date().toLocaleDateString('pt-BR'),
      procrastination: fbProcrastination,
      adherence: fbAdherence,
      completedCount: completedTasks.length,
      twoMinCount: tasks.filter((t) => t.completedBy2MinRule).length,
      pomodoroCycles,
      note: fbNote.trim() || 'Sem observações adicionais.'
    };
    setFeedbackLogs((prev) => [entry, ...prev]);
    setFbNote('');
    showToast('Registro salvo no diário do estudo N=1!', 'success');
  };

  const handleExportBackup = () => {
    try {
      const data = {
        app: 'RumoFlow',
        version: '2.2',
        exportedAt: new Date().toISOString(),
        tasks,
        routines,
        twoLists,
        pomodoroCycles,
        autoPilot,
        feedbackLogs,
        articleNotes
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rumoflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Backup local (.json) baixado com sucesso!', 'success');
    } catch {
      showToast('Não foi possível gerar o arquivo de backup.', 'warning');
    }
  };

  const handleRestoreBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (Array.isArray(parsed.tasks)) setTasks(parsed.tasks);
        if (Array.isArray(parsed.routines)) setRoutines(parsed.routines);
        if (Array.isArray(parsed.twoLists)) setTwoLists(parsed.twoLists);
        if (typeof parsed.pomodoroCycles === 'number') setPomodoroCycles(parsed.pomodoroCycles);
        if (typeof parsed.autoPilot === 'boolean') setAutoPilot(parsed.autoPilot);
        if (Array.isArray(parsed.feedbackLogs)) setFeedbackLogs(parsed.feedbackLogs);
        if (typeof parsed.articleNotes === 'string') setArticleNotes(parsed.articleNotes);
        showToast('Backup restaurado com sucesso!', 'success');
      } catch {
        showToast('Arquivo de backup inválido.', 'warning');
      } finally {
        e.target.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleExportCSV = () => {
    try {
      const headers = [
        'Data',
        'Procrastinacao_1a5',
        'Aderencia_Metas_1a5',
        'Tarefas_Concluidas',
        'Resolvidas_2Min',
        'Ciclos_Pomodoro',
        'Observacoes'
      ];
      const rows = feedbackLogs.map((f) => [
        f.date,
        f.procrastination,
        f.adherence,
        f.completedCount,
        f.twoMinCount,
        f.pomodoroCycles,
        `"${(f.note || '').replace(/"/g, '""')}"`
      ]);
      const csv = '\uFEFF' + [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rumoflow-estudo-n1-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Planilha CSV do estudo N=1 exportada!', 'success');
    } catch {
      showToast('Erro ao exportar CSV.', 'warning');
    }
  };

  const formatTimer = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  // Itens de Navegação
  const navItems = [
    { id: 'dashboard', label: 'Início (Painel)', icon: LayoutDashboard, badge: null },
    {
      id: 'central',
      label: 'Central de Tarefas',
      icon: Inbox,
      badge: twoMinTasks.length + unclassifiedTasks.length || null
    },
    {
      id: 'eisenhower',
      label: 'Matriz Eisenhower',
      icon: Grid,
      badge: activeTasks.filter((t) => t.eisenhower).length || null
    },
    { id: 'ivylee', label: 'Ivy Lee & Sapo', icon: ListOrdered, badge: ivyLeeTasks.length || null },
    { id: 'rotinas', label: 'Tarefas Rotineiras', icon: Repeat, badge: null },
    { id: 'extras', label: 'Pomodoro & 2 Listas', icon: Timer, badge: null },
    { id: 'artigo', label: 'Estudo & Artigo', icon: BookOpen, badge: null }
  ];

  // ==========================================================================
  // CONTEÚDO DA SIDEBAR (COMPARTILHADO MOBILE/DESKTOP)
  // ==========================================================================

  const renderSidebarContent = () => (
    <>
      <div className="space-y-4 min-h-0 flex-1 flex flex-col">
        {/* Marca */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 flex items-center justify-center text-white shadow-sm shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-sm text-slate-900 dark:text-white leading-tight truncate">
                RumoFlow
              </h1>
              <p className="text-[10px] text-slate-500 truncate">Condutor Anti-Procrastinação</p>
            </div>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Fechar menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Toggle Condução Automática */}
        <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-xl p-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">
              Condução Automática
            </p>
            <p className="text-[10px] text-slate-500 truncate">Q1/Q2 → Ivy Lee & Sapo</p>
          </div>
          <button
            type="button"
            onClick={() => setAutoPilot((v) => !v)}
            className={`w-10 h-5 rounded-full transition-colors p-0.5 shrink-0 ${
              autoPilot ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-600'
            }`}
            aria-label="Alternar condução automática"
          >
            <div
              className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                autoPilot ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Lista de Janelas */}
        <nav className="space-y-1 overflow-y-auto flex-1 pr-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== null && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Rodapé: Status Local + Backup/Restaurar */}
      <div className="pt-3 mt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
        <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium px-1">
          <HardDrive className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Salvo automaticamente aqui</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Backup
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold transition-colors"
          >
            <Upload className="w-3.5 h-3.5" /> Restaurar
          </button>
        </div>
      </div>
    </>
  );

  // ==========================================================================
  // JANELA 1: PAINEL INICIAL (DASHBOARD)
  // ==========================================================================

  const renderDashboard = () => (
    <div className="lg:h-full flex flex-col gap-4 lg:min-h-0 pb-6 lg:pb-0">
      {/* Funil Evolutivo */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-4 sm:p-5 shadow-md border border-indigo-500/20 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              Funil Evolutivo RumoFlow • Início 13/12/2026
            </p>
            <h3 className="text-sm sm:text-base font-bold">Fluxo Ativo das Suas Demandas</h3>
          </div>
          <span className="text-[11px] bg-white/10 px-2.5 py-1 rounded-full">
            {completedTasks.length} concluída(s) • {pomodoroCycles} Pomodoro(s)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <button
            onClick={() => {
              setCentralSubTab('triagem');
              setActiveTab('central');
            }}
            className="text-left bg-white/10 hover:bg-white/15 rounded-xl p-3 transition-all"
          >
            <div className="text-[10px] text-emerald-300 font-bold">1. REGRA ≤ 2 MIN</div>
            <div className="text-xl font-extrabold mt-0.5">{twoMinTasks.length}</div>
            <div className="text-[11px] text-white/75 truncate">Fazer imediato</div>
          </button>

          <button
            onClick={() => setActiveTab('eisenhower')}
            className="text-left bg-white/10 hover:bg-white/15 rounded-xl p-3 transition-all"
          >
            <div className="text-[10px] text-amber-300 font-bold">2. EISENHOWER</div>
            <div className="text-xl font-extrabold mt-0.5">{unclassifiedTasks.length}</div>
            <div className="text-[11px] text-white/75 truncate">P/ classificar</div>
          </button>

          <button
            onClick={() => setActiveTab('ivylee')}
            className="text-left bg-white/10 hover:bg-white/15 rounded-xl p-3 transition-all"
          >
            <div className="text-[10px] text-indigo-300 font-bold">3. IVY LEE</div>
            <div className="text-xl font-extrabold mt-0.5">{ivyLeeTasks.length}/6</div>
            <div className="text-[11px] text-white/75 truncate">Prioridades hoje</div>
          </button>

          <button
            onClick={() => setActiveTab('ivylee')}
            className="text-left bg-white/10 hover:bg-white/15 rounded-xl p-3 transition-all"
          >
            <div className="text-[10px] text-rose-300 font-bold">4. SAPO DO DIA</div>
            <div className="text-xl font-extrabold mt-0.5">{frogTask ? '1' : '0'}</div>
            <div className="text-[11px] text-white/75 truncate">
              {frogTask ? frogTask.title : 'Não definido'}
            </div>
          </button>
        </div>
      </div>

      {/* Atalhos Rápidos de Janelas (Excelente no Mobile e Desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 shrink-0">
        {navItems
          .filter((n) => n.id !== 'dashboard')
          .map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 hover:border-indigo-400 rounded-xl p-3 text-left transition-all shadow-xs flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <Icon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  {item.badge !== null && (
                    <span className="text-[10px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300 px-1.5 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
      </div>

      {/* Painéis Inferiores: Sapo do Dia + Protocolo Diário */}
      <div className="lg:flex-1 lg:min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Card do Sapo */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col lg:min-h-0 lg:overflow-hidden">
          <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 truncate">
              <span>🐸</span> Sapo do Dia (Foco #1)
            </h3>
            <button
              onClick={() => setActiveTab('ivylee')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
            >
              Gerenciar →
            </button>
          </div>
          <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto">
            {frogTask ? (
              <div className="p-4 rounded-xl border bg-rose-50/70 border-rose-200 dark:bg-rose-950/20 dark:border-rose-900/50 space-y-3">
                <div>
                  <span className="text-[10px] font-bold uppercase text-rose-700 dark:text-rose-300">
                    Prioridade Máxima • {frogTask.estimatedMinutes} min
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-1 break-words">
                    {frogTask.title}
                  </h4>
                  {frogTask.notes && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 break-words">
                      {frogTask.notes}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => focusWithPomodoro(frogTask.id)}
                    className="inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-all"
                  >
                    <Timer className="w-3.5 h-3.5" /> Iniciar Pomodoro
                  </button>
                  <button
                    onClick={() => toggleTaskComplete(frogTask.id)}
                    className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold px-3 py-2 rounded-lg"
                  >
                    <Check className="w-3.5 h-3.5" /> Concluir Sapo
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-slate-500">
                Nenhum Sapo definido no momento. Classifique suas demandas para eleger o foco #1.
              </div>
            )}
          </div>
        </div>

        {/* Resumo do Protocolo Diário */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col lg:min-h-0 lg:overflow-hidden">
          <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 truncate">
              <Repeat className="w-4 h-4 text-emerald-500 shrink-0" /> Protocolo Diário (Rotinas)
            </h3>
            <button
              onClick={() => setActiveTab('rotinas')}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
            >
              Ver todas →
            </button>
          </div>
          <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto space-y-2 pr-0.5">
            {dailyRoutines.map((r) => (
              <button
                key={r.id}
                onClick={() => toggleRoutine(r.id)}
                className={`w-full text-left p-2.5 rounded-xl border flex items-center gap-2.5 transition-all ${
                  r.completed
                    ? 'bg-emerald-50/70 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/50'
                    : 'bg-slate-50/70 border-slate-200/80 dark:bg-slate-800/40 dark:border-slate-800'
                }`}
              >
                {r.completed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                )}
                <span
                  className={`text-xs font-medium break-words ${
                    r.completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'
                  }`}
                >
                  {r.title}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  // ==========================================================================
  // JANELA 2: CENTRAL DE TAREFAS (TRIAGEM + BANCO GERAL)
  // ==========================================================================

  const renderCentral = () => {
    const triagemCount = twoMinTasks.length + unclassifiedTasks.length;
    const bancoTasks = tasks.filter((t) => t.eisenhower || t.completed);

    return (
      <div className="lg:h-full flex flex-col lg:grid lg:grid-cols-12 gap-4 lg:min-h-0 pb-6 lg:pb-0">
        {/* Coluna Esquerda: Captura + Fila de Triagem */}
        <div className="lg:col-span-5 flex flex-col gap-4 lg:min-h-0 lg:overflow-hidden">
          {/* Formulário de Captura */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-sm shrink-0">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-1">
              <Inbox className="w-4 h-4 text-indigo-500 shrink-0" /> Capturar Nova Demanda
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3">
              Tarefas ≤ <strong>2 min</strong> ativam o alerta imediato; acima disso seguem para Eisenhower.
            </p>

            <form onSubmit={handleAddTask} className="space-y-2.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Descreva a tarefa..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                  required
                />
                <div className="w-20 shrink-0 relative">
                  <input
                    type="number"
                    min="1"
                    max="480"
                    value={newTaskMinutes}
                    onChange={(e) => setNewTaskMinutes(e.target.value)}
                    className="w-full pl-2.5 pr-7 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                    title="Tempo estimado em minutos"
                  />
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-slate-400 pointer-events-none">
                    min
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTaskNotes}
                  onChange={(e) => setNewTaskNotes(e.target.value)}
                  placeholder="Contexto opcional..."
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-transparent text-slate-700 dark:text-slate-300 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2 px-3.5 rounded-xl transition-all shadow-sm text-xs shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> Adicionar
                </button>
              </div>
            </form>
          </div>

          {/* Sub-abas no Mobile (Fila de Triagem 100% visível e sem esmagamento) */}
          <div className="lg:hidden grid grid-cols-2 gap-1.5 bg-slate-200/80 dark:bg-slate-800/80 p-1 rounded-xl shrink-0">
            <button
              type="button"
              onClick={() => setCentralSubTab('triagem')}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                centralSubTab === 'triagem'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <span>Fila de Triagem</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                  triagemCount > 0
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {triagemCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCentralSubTab('banco')}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                centralSubTab === 'banco'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <span>Banco Geral</span>
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                {bancoTasks.length}
              </span>
            </button>
          </div>

          {/* Fila de Triagem */}
          <div
            className={`${
              centralSubTab === 'triagem' ? 'flex' : 'hidden lg:flex'
            } lg:flex-1 lg:min-h-0 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex-col lg:overflow-hidden`}
          >
            <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Fila de Triagem ({triagemCount})
              </h3>
              {twoMinTasks.length > 0 && (
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 px-2 py-0.5 rounded-full">
                  ⚡ {twoMinTasks.length} de ≤ 2m
                </span>
              )}
            </div>

            <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto space-y-3 pr-0.5">
              {triagemCount === 0 && (
                <div className="flex flex-col items-center justify-center text-center p-6 text-slate-400 text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                  <CheckCircle2 className="w-7 h-7 text-emerald-500/70 mb-2" />
                  Caixa de triagem zerada! Todas as demandas já foram resolvidas ou classificadas.
                </div>
              )}

              {/* Tarefas <= 2 min */}
              {twoMinTasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-emerald-50/80 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800/60 rounded-xl p-3.5 space-y-2.5 min-w-0"
                >
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full mb-1.5">
                      <Zap className="w-2.5 h-2.5" /> {task.estimatedMinutes} min • FAÇA AGORA
                    </span>
                    <p className="font-semibold text-sm text-slate-900 dark:text-white break-words">
                      {task.title}
                    </p>
                    {task.notes && (
                      <p className="text-xs text-slate-500 mt-1 break-words">{task.notes}</p>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      onClick={() => completeByTwoMinRule(task.id)}
                      className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-all shadow-sm"
                    >
                      <Check className="w-3.5 h-3.5" /> Concluir Agora
                    </button>
                    <button
                      onClick={() => classifyEisenhower(task.id, 'Q1')}
                      className="text-xs text-slate-600 dark:text-slate-300 hover:text-indigo-600 px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
                    >
                      Enviar p/ Matriz
                    </button>
                  </div>
                </div>
              ))}

              {/* Classificação Eisenhower */}
              {unclassifiedTasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/60 rounded-xl p-3.5 space-y-2.5 min-w-0"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                        <AlertTriangle className="w-3 h-3" /> CLASSIFICAR EM EISENHOWER •{' '}
                        {task.estimatedMinutes}m
                      </span>
                      <p className="font-semibold text-sm text-slate-900 dark:text-white mt-0.5 break-words">
                        {task.title}
                      </p>
                      {task.notes && (
                        <p className="text-xs text-slate-500 mt-0.5 break-words">{task.notes}</p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-slate-400 hover:text-rose-500 shrink-0 p-1"
                      title="Excluir"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.values(EISENHOWER_META).map((q) => (
                      <button
                        key={q.id}
                        onClick={() => classifyEisenhower(task.id, q.id)}
                        className={`text-left px-2.5 py-2 rounded-lg border text-xs font-medium transition-all min-w-0 ${q.badge}`}
                      >
                        <div className="font-bold truncate">{q.title}</div>
                        <div className="opacity-80 text-[10px] truncate">{q.subtitle}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Coluna Direita: Banco Geral */}
        <div
          className={`${
            centralSubTab === 'banco' ? 'flex' : 'hidden lg:flex'
          } lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex-col lg:min-h-0 lg:overflow-hidden`}
        >
          <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-100 dark:border-slate-800 shrink-0">
            <div className="min-w-0">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                Banco Geral da Central ({bancoTasks.length})
              </h3>
              <p className="text-[11px] text-slate-500 truncate">
                Demandas classificadas prontas para evoluir ao Ivy Lee ou Sapo
              </p>
            </div>
            <span className="text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2.5 py-1 rounded-lg shrink-0">
              {completedTasks.length} concluída(s)
            </span>
          </div>

          <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto space-y-2 pr-0.5">
            {bancoTasks.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                Nenhuma tarefa classificada ainda.
              </div>
            )}

            {bancoTasks.map((task) => (
              <div
                key={task.id}
                className={`p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 transition-all min-w-0 ${
                  task.completed
                    ? 'opacity-60 bg-slate-50 dark:bg-slate-900/40'
                    : 'bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <button
                    onClick={() => toggleTaskComplete(task.id)}
                    className="mt-0.5 text-slate-400 hover:text-emerald-500 transition-colors shrink-0"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`font-semibold text-xs break-words ${
                        task.completed
                          ? 'line-through text-slate-500'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      {task.isFrog && (
                        <span className="text-[10px] font-bold bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300 px-1.5 py-0.5 rounded-md">
                          🐸 Sapo
                        </span>
                      )}
                      {task.inIvyLee && !task.isFrog && (
                        <span className="text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 px-1.5 py-0.5 rounded-md">
                          Ivy #{task.ivyLeeOrder}
                        </span>
                      )}
                      {task.completedBy2MinRule && (
                        <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-md">
                          ⚡ ≤2m
                        </span>
                      )}
                      {task.eisenhower && (
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border ${
                            EISENHOWER_META[task.eisenhower].badge
                          }`}
                        >
                          {task.eisenhower}
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400 inline-flex items-center gap-0.5">
                        <Clock className="w-2.5 h-2.5" /> {task.estimatedMinutes}m
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 pl-6 sm:pl-0 shrink-0">
                  {!task.completed && (
                    <>
                      <button
                        onClick={() => toggleIvyLee(task.id)}
                        className={`text-[11px] font-semibold px-2 py-1 rounded-lg border transition-all ${
                          task.inIvyLee
                            ? 'bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/40 dark:border-amber-700 dark:text-amber-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                        }`}
                      >
                        {task.inIvyLee ? 'Ivy ✓' : '+ Ivy'}
                      </button>
                      <button
                        onClick={() => setAsFrog(task.id)}
                        className={`text-[11px] font-semibold px-2 py-1 rounded-lg border transition-all ${
                          task.isFrog
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-rose-400'
                        }`}
                        title="Eleger como Sapo do Dia"
                      >
                        🐸
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => deleteTask(task.id)}
                    className="p-1 text-slate-400 hover:text-rose-500 rounded-lg"
                    title="Excluir tarefa"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // JANELA 3: MATRIZ DE EISENHOWER (2x2)
  // ==========================================================================

  const renderEisenhower = () => (
    <div className="lg:h-full flex flex-col gap-3 lg:min-h-0 pb-6 lg:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Grid className="w-4 h-4 text-indigo-500 shrink-0" /> Matriz de Eisenhower (2×2)
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Organize urgência e importância. Promova itens de Q1 e Q2 para o Ivy Lee.
          </p>
        </div>
        {unclassifiedTasks.length > 0 && (
          <button
            onClick={() => {
              setCentralSubTab('triagem');
              setActiveTab('central');
            }}
            className="text-xs font-semibold bg-amber-100 text-amber-800 px-3 py-1.5 rounded-xl border border-amber-200 hover:bg-amber-200 transition-all shrink-0"
          >
            {unclassifiedTasks.length} na triagem →
          </button>
        )}
      </div>

      <div className="lg:flex-1 lg:min-h-0 grid grid-cols-1 md:grid-cols-2 lg:grid-rows-2 gap-3">
        {['Q1', 'Q2', 'Q3', 'Q4'].map((qKey) => {
          const meta = EISENHOWER_META[qKey];
          const qTasks = activeTasks.filter((t) => t.eisenhower === qKey);

          return (
            <div
              key={qKey}
              className={`rounded-2xl border border-slate-200/90 dark:border-slate-800 p-3.5 flex flex-col lg:min-h-0 lg:overflow-hidden ${meta.bgSoft}`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${meta.dot}`} />
                  <div className="min-w-0">
                    <h3 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {meta.title}
                    </h3>
                    <p className="text-[10px] text-slate-500 truncate">{meta.subtitle}</p>
                  </div>
                </div>
                <span className="text-[11px] font-bold bg-white/80 dark:bg-slate-900/80 px-2 py-0.5 rounded-full text-slate-700 dark:text-slate-200 shrink-0">
                  {qTasks.length}
                </span>
              </div>

              <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto space-y-2 pr-0.5">
                {qTasks.length === 0 ? (
                  <div className="lg:h-full flex items-center justify-center text-xs text-slate-400 italic py-4">
                    Quadrante livre.
                  </div>
                ) : (
                  qTasks.map((task) => (
                    <div
                      key={task.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-2.5 space-y-2 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white break-words">
                          {task.title}
                        </p>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {task.estimatedMinutes}m
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1">
                          {['Q1', 'Q2', 'Q3', 'Q4']
                            .filter((x) => x !== qKey)
                            .map((dest) => (
                              <button
                                key={dest}
                                onClick={() => classifyEisenhower(task.id, dest)}
                                className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-indigo-100 hover:text-indigo-700"
                              >
                                → {dest}
                              </button>
                            ))}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => toggleIvyLee(task.id)}
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${
                              task.inIvyLee
                                ? 'bg-amber-100 border-amber-300 text-amber-800'
                                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {task.inIvyLee ? 'Ivy ✓' : '+ Ivy'}
                          </button>
                          <button
                            onClick={() => setAsFrog(task.id)}
                            className={`text-[10px] px-1.5 py-0.5 rounded-md border ${
                              task.isFrog
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            🐸
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  // ==========================================================================
  // JANELA 4: IVY LEE & COMA O SAPO PRIMEIRO
  // ==========================================================================

  const renderIvyLeeAndFrog = () => (
    <div className="lg:h-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:min-h-0 pb-6 lg:pb-0">
      {/* Coluna Esquerda: Sapo do Dia */}
      <div className="lg:col-span-5 bg-gradient-to-br from-rose-600 via-rose-600 to-orange-600 rounded-2xl p-5 text-white shadow-md flex flex-col justify-between lg:min-h-0 lg:overflow-hidden">
        <div className="shrink-0">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider bg-black/20 px-2.5 py-1 rounded-full">
            🐸 Estágio Final • Coma o Sapo Primeiro
          </span>
          <h2 className="text-lg font-extrabold mt-2">Seu Foco #1 de Hoje</h2>
          <p className="text-xs text-white/85 mt-1">
            Conclua a tarefa mais difícil e importante antes de qualquer distração.
          </p>
        </div>

        <div className="my-4 lg:flex-1 lg:min-h-0 lg:overflow-y-auto flex items-center">
          {frogTask ? (
            <div className="w-full bg-white/15 backdrop-blur-xs border border-white/25 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between text-[11px] text-white/85">
                <span>{frogTask.eisenhower || 'Prioridade Máxima'}</span>
                <span>⏱ {frogTask.estimatedMinutes} min</span>
              </div>
              <h3 className="text-base font-bold break-words">{frogTask.title}</h3>
              {frogTask.notes && <p className="text-xs text-white/85 break-words">{frogTask.notes}</p>}
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  onClick={() => focusWithPomodoro(frogTask.id)}
                  className="inline-flex items-center gap-1.5 bg-white text-rose-700 hover:bg-rose-50 font-bold text-xs px-3.5 py-2 rounded-xl shadow-sm"
                >
                  <Timer className="w-3.5 h-3.5" /> Focar no Pomodoro
                </button>
                <button
                  onClick={() => toggleTaskComplete(frogTask.id)}
                  className="inline-flex items-center gap-1.5 bg-black/25 hover:bg-black/35 text-white font-semibold text-xs px-3.5 py-2 rounded-xl"
                >
                  <Check className="w-3.5 h-3.5" /> Concluir Sapo
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full bg-black/15 border border-white/20 border-dashed rounded-2xl p-5 text-center text-xs text-white/85">
              Nenhum Sapo eleito ainda. Clique no ícone 🐸 em qualquer tarefa da lista Ivy Lee ao lado.
            </div>
          )}
        </div>

        <p className="text-[11px] text-white/75 shrink-0">
          Dica científica: atacar o Sapo nos primeiros 90 minutos do dia reduz a ansiedade residual.
        </p>
      </div>

      {/* Coluna Direita: Método Ivy Lee (Top 6) */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col lg:min-h-0 lg:overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ListOrdered className="w-4 h-4 text-indigo-500" /> Método Ivy Lee ({ivyLeeTasks.length}/6)
            </h2>
            <p className="text-[11px] text-slate-500">
              Execute estritamente na ordem numerada, uma de cada vez.
            </p>
          </div>
          <button
            onClick={autoFillIvyLee}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 px-3 py-1.5 rounded-xl"
          >
            <Sparkles className="w-3.5 h-3.5" /> Auto-Preencher (Q1/Q2)
          </button>
        </div>

        <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto space-y-2.5 pr-0.5">
          {ivyLeeTasks.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              Sua fila Ivy Lee está vazia. Classifique tarefas na Matriz de Eisenhower ou clique em{' '}
              <strong>Auto-Preencher</strong>.
            </div>
          ) : (
            ivyLeeTasks.map((task, idx) => (
              <div
                key={task.id}
                className={`p-3 rounded-xl border flex items-center justify-between gap-2.5 ${
                  task.isFrog
                    ? 'bg-rose-50/70 border-rose-200 dark:bg-rose-950/20 dark:border-rose-800'
                    : 'bg-slate-50/60 border-slate-200/80 dark:bg-slate-800/40 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 dark:text-white break-words">
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500">
                      {task.eisenhower && <span>{task.eisenhower}</span>}
                      <span>• {task.estimatedMinutes} min</span>
                      {task.isFrog && <span className="text-rose-600 font-bold">• 🐸 Sapo</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => moveIvyLee(task.id, 'up')}
                    disabled={idx === 0}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 disabled:opacity-30"
                    title="Subir prioridade"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => moveIvyLee(task.id, 'down')}
                    disabled={idx === ivyLeeTasks.length - 1}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 disabled:opacity-30"
                    title="Descer prioridade"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setAsFrog(task.id)}
                    className={`px-2 py-1 rounded-lg text-xs border ${
                      task.isFrog
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                    }`}
                    title="Definir como Sapo"
                  >
                    🐸
                  </button>
                  <button
                    onClick={() => toggleTaskComplete(task.id)}
                    className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-500"
                    title="Concluir"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  // ==========================================================================
  // JANELA 5: TAREFAS ROTINEIRAS (PROTOCOLOS)
  // ==========================================================================

  const renderRoutines = () => (
    <div className="lg:h-full bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 sm:p-5 shadow-sm flex flex-col lg:min-h-0 lg:overflow-hidden mb-6 lg:mb-0">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 shrink-0">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Repeat className="w-4 h-4 text-emerald-500" /> Tarefas Rotineiras (Protocolos)
          </h2>
          <p className="text-[11px] text-slate-500">
            Atividades recorrentes separadas para não poluir sua Central de Demandas.
          </p>
        </div>
        <button
          onClick={resetDailyRoutines}
          className="inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-xl"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reiniciar Diárias
        </button>
      </div>

      <form onSubmit={handleAddRoutine} className="flex flex-col sm:flex-row gap-2 mb-4 shrink-0">
        <input
          type="text"
          value={newRoutineTitle}
          onChange={(e) => setNewRoutineTitle(e.target.value)}
          placeholder="Nova atividade de protocolo..."
          className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
          required
        />
        <div className="flex gap-2">
          <select
            value={newRoutineFreq}
            onChange={(e) => setNewRoutineFreq(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none"
          >
            <option value="Diária">Diária</option>
            <option value="Semanal">Semanal</option>
            <option value="Mensal">Mensal</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl shrink-0"
          >
            <Plus className="w-3.5 h-3.5" /> Adicionar
          </button>
        </div>
      </form>

      <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto space-y-2 pr-0.5">
        {routines.map((r) => (
          <div
            key={r.id}
            className="p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/50 dark:bg-slate-800/30"
          >
            <button
              onClick={() => toggleRoutine(r.id)}
              className="flex items-center gap-2.5 text-left min-w-0 flex-1"
            >
              {r.completed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              ) : (
                <Circle className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <span
                className={`text-xs font-medium break-words ${
                  r.completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'
                }`}
              >
                {r.title}
              </span>
            </button>
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
                {r.frequency}
              </span>
              <button
                onClick={() => deleteRoutine(r.id)}
                className="text-slate-400 hover:text-rose-500 p-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ==========================================================================
  // JANELA 6: POMODORO & ESTRATÉGIA DAS DUAS LISTAS (5/25)
  // ==========================================================================

  const renderExtras = () => {
    const selectedPomoTask = tasks.find((t) => t.id === pomoTaskId) || frogTask;
    const top5Goals = twoLists.filter((g) => g.isTop5);
    const avoidGoals = twoLists.filter((g) => !g.isTop5);

    return (
      <div className="lg:h-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:min-h-0 pb-6 lg:pb-0">
        {/* Pomodoro */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4 lg:min-h-0 lg:overflow-hidden">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Timer className="w-4 h-4 text-rose-500" /> Módulo Pomodoro
              </h2>
              <span className="text-[11px] font-bold bg-rose-100 text-rose-700 px-2.5 py-0.5 rounded-full">
                {pomodoroCycles} ciclo(s)
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              {[
                { id: 'focus', label: 'Foco 25m', sec: 25 * 60 },
                { id: 'short', label: 'Pausa 5m', sec: 5 * 60 },
                { id: 'long', label: 'Longa 15m', sec: 15 * 60 }
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setPomoMode(m.id);
                    setPomoSeconds(m.sec);
                    setPomoRunning(false);
                  }}
                  className={`py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                    pomoMode === m.id
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="text-center py-4">
            <div className="text-5xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white tabular-nums">
              {formatTimer(pomoSeconds)}
            </div>
            <p className="text-xs text-slate-500 mt-2 truncate px-2">
              {selectedPomoTask
                ? `Focando em: ${selectedPomoTask.title}`
                : 'Selecione ou eleja um Sapo para vincular'}
            </p>
          </div>

          <div className="flex items-center justify-center gap-2.5">
            <button
              onClick={() => setPomoRunning((r) => !r)}
              className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white shadow-sm transition-all ${
                pomoRunning ? 'bg-amber-600 hover:bg-amber-500' : 'bg-indigo-600 hover:bg-indigo-500'
              }`}
            >
              {pomoRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {pomoRunning ? 'Pausar' : 'Iniciar'}
            </button>
            <button
              onClick={() => {
                setPomoRunning(false);
                setPomoSeconds(pomoMode === 'focus' ? 25 * 60 : pomoMode === 'short' ? 5 * 60 : 15 * 60);
              }}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
              title="Reiniciar timer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Estratégia das Duas Listas */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col lg:min-h-0 lg:overflow-hidden">
          <div className="mb-3 shrink-0">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" /> Estratégia das Duas Listas (Top 5)
            </h2>
            <p className="text-[11px] text-slate-500">
              Escolha até 5 metas vitais (Lista A). Todo o resto vai para "Evitar a Todo Custo".
            </p>
          </div>

          <form onSubmit={handleAddGoal} className="flex gap-2 mb-4 shrink-0">
            <input
              type="text"
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              placeholder="Adicionar meta ou projeto..."
              className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:ring-2 focus:ring-indigo-500"
              required
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3.5 py-2 rounded-xl shrink-0"
            >
              <Plus className="w-3.5 h-3.5" /> Incluir
            </button>
          </form>

          <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto space-y-4 pr-0.5">
            <div>
              <h3 className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400 mb-2">
                Lista A • Foco Absoluto ({top5Goals.length}/5)
              </h3>
              <div className="space-y-1.5">
                {top5Goals.map((g) => (
                  <div
                    key={g.id}
                    className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/60 flex items-center justify-between gap-2"
                  >
                    <span className="text-xs font-semibold text-slate-900 dark:text-white break-words">
                      {g.title}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => toggleGoalTop5(g.id)}
                        className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600"
                      >
                        Mover p/ B
                      </button>
                      <button
                        onClick={() => deleteGoal(g.id)}
                        className="p-1 text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-[11px] font-bold uppercase text-slate-500 mb-2">
                Lista B • Evitar a Todo Custo ({avoidGoals.length})
              </h3>
              <div className="space-y-1.5">
                {avoidGoals.map((g) => (
                  <div
                    key={g.id}
                    className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2"
                  >
                    <span className="text-xs text-slate-600 dark:text-slate-300 break-words">
                      {g.title}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => toggleGoalTop5(g.id)}
                        className="text-[10px] font-semibold px-2 py-1 rounded-lg bg-indigo-50 text-indigo-700"
                      >
                        Promover A
                      </button>
                      <button
                        onClick={() => deleteGoal(g.id)}
                        className="p-1 text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ==========================================================================
  // JANELA 7: ESTUDO CIENTÍFICO & FEEDBACK DIÁRIO (N=1)
  // ==========================================================================

  const renderResearchTab = () => (
    <div className="lg:h-full grid grid-cols-1 lg:grid-cols-12 gap-4 lg:min-h-0 pb-6 lg:pb-0">
      {/* Coluna Esquerda: Diário N=1 */}
      <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col lg:min-h-0 lg:overflow-hidden">
        <div className="flex items-center justify-between gap-2 mb-3 shrink-0">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Feedback Diário (Auto-Teste N=1)
            </h2>
            <p className="text-[11px] text-slate-500">Coleta real para o artigo científico</p>
          </div>
          <button
            onClick={handleExportCSV}
            disabled={feedbackLogs.length === 0}
            className="inline-flex items-center gap-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 disabled:opacity-40 px-2.5 py-1.5 rounded-lg shrink-0"
          >
            <FileText className="w-3.5 h-3.5" /> CSV
          </button>
        </div>

        <form onSubmit={handleSaveFeedback} className="space-y-3 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Procrastinação (1-5): <strong>{fbProcrastination}</strong>
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={fbProcrastination}
                onChange={(e) => setFbProcrastination(Number(e.target.value))}
                className="w-full accent-rose-600"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Aderência Metas (1-5): <strong>{fbAdherence}</strong>
              </label>
              <input
                type="range"
                min="1"
                max="5"
                value={fbAdherence}
                onChange={(e) => setFbAdherence(Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
            </div>
          </div>

          <textarea
            rows={2}
            value={fbNote}
            onChange={(e) => setFbNote(e.target.value)}
            placeholder="O que destravou seu dia hoje? Onde o fluxo ajudou ou travou?"
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
          />

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs py-2 rounded-xl shadow-sm"
          >
            Registrar Dia no Estudo N=1
          </button>
        </form>

        <div className="lg:flex-1 lg:min-h-0 lg:overflow-y-auto space-y-2 pr-0.5">
          {feedbackLogs.length > 0 ? (
            feedbackLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-1"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-800 dark:text-slate-200">{log.date}</span>
                  <span className="text-slate-500">
                    Procr: <strong>{log.procrastination}</strong> • Ader: <strong>{log.adherence}</strong>
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 break-words">{log.note}</p>
              </div>
            ))
          ) : (
            <p className="text-center text-xs text-slate-400 py-4">
              Nenhum registro ainda. Faça o primeiro fechamento hoje!
            </p>
          )}
        </div>
      </div>

      {/* Coluna Direita: Caderno Científico */}
      <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl p-4 shadow-sm flex flex-col lg:min-h-0 lg:overflow-hidden">
        <div className="mb-3 shrink-0">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-500" /> Caderno do Artigo Científico
          </h2>
          <p className="text-[11px] text-slate-500">
            Rascunho vivo salvo automaticamente com as hipóteses e evolução do método.
          </p>
        </div>

        <textarea
          value={articleNotes}
          onChange={(e) => setArticleNotes(e.target.value)}
          className="w-full min-h-[260px] lg:flex-1 lg:min-h-0 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 text-xs font-mono leading-relaxed outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
        />
      </div>
    </div>
  );

  // ==========================================================================
  // LAYOUT PRINCIPAL (RESPONSIVO MOBILE + DESKTOP APP SHELL)
  // ==========================================================================

  return (
    <div className="h-screen w-full bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row overflow-hidden">
      {/* Input oculto para Restaurar Backup */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        onChange={handleRestoreBackup}
        className="hidden"
      />

      {/* Toast flutuante */}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 max-w-xs bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg border border-slate-700/40">
          {toast.msg}
        </div>
      )}

      {/* Header Mobile com Botão Voltar (em sub-janelas) e Menu */}
      <header className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-3.5 py-2.5 flex items-center justify-between gap-2 shrink-0 z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          {activeTab !== 'dashboard' ? (
            <button
              onClick={() => setActiveTab('dashboard')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold shrink-0 hover:bg-slate-200 transition-colors"
              aria-label="Voltar ao Início"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Voltar
            </button>
          ) : (
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-600 to-teal-500 flex items-center justify-center text-white font-bold shrink-0">
              <Compass className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="font-bold text-xs leading-tight truncate text-slate-900 dark:text-white">
              {activeTab === 'dashboard'
                ? 'RumoFlow'
                : navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <p className="text-[10px] text-slate-500 truncate">
              {activeTab === 'dashboard' ? 'Condutor v2.2' : 'RumoFlow'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold shrink-0"
          aria-label="Abrir menu"
        >
          <Menu className="w-4 h-4" /> Menu
        </button>
      </header>

      {/* Drawer Mobile */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[82vw] h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-3.5 flex flex-col justify-between z-50 shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Sidebar Desktop Recolhível */}
      {desktopSidebarOpen && (
        <aside className="hidden lg:flex lg:w-60 xl:w-64 h-full bg-white dark:bg-slate-900 border-r border-slate-200/90 dark:border-slate-800 shrink-0 flex-col justify-between p-3.5">
          {renderSidebarContent()}
        </aside>
      )}

      {/* Área Principal */}
      <main className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        {/* Barra Superior Desktop */}
        <div className="hidden lg:flex items-center justify-between px-5 py-2.5 bg-white/90 dark:bg-slate-900/90 border-b border-slate-200/80 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setDesktopSidebarOpen((o) => !o)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-colors"
            >
              {desktopSidebarOpen ? (
                <ChevronLeft className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
              <span>{desktopSidebarOpen ? 'Foco' : 'Menu'}</span>
            </button>

            {activeTab !== 'dashboard' && (
              <button
                onClick={() => setActiveTab('dashboard')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 text-indigo-700 dark:text-indigo-300 text-xs font-semibold transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Voltar ao Início
              </button>
            )}

            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 mx-1" />

            <h2 className="text-sm font-bold text-slate-900 dark:text-white truncate">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h2>
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-300">
            <Sparkles className="w-3 h-3 text-indigo-500" />
            {autoPilot ? 'Condução Automática Ativa' : 'Modo Manual'}
          </span>
        </div>

        {/* Faixa do Condutor Ativo */}
        <div className="px-3 sm:px-4 lg:px-5 pt-3 shrink-0">
          <div
            className={`rounded-2xl bg-gradient-to-r ${guidedStep.color} text-white px-4 py-2.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 min-w-0`}
          >
            <div className="flex items-start sm:items-center gap-3 min-w-0">
              <div className="p-1.5 bg-white/15 rounded-lg shrink-0 hidden sm:flex">
                <Bell className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[9px] font-bold uppercase tracking-wider bg-black/25 px-2 py-0.5 rounded-full shrink-0">
                    {guidedStep.stage}
                  </span>
                  <h2 className="font-bold text-xs sm:text-sm leading-snug">{guidedStep.title}</h2>
                </div>
                <p className="text-[11px] text-white/85 mt-0.5 hidden md:block">
                  {guidedStep.description}
                </p>
              </div>
            </div>
            {(activeTab !== guidedStep.targetTab ||
              guidedStep.isAutoFillAction ||
              guidedStep.attackFrog) && (
              <button
                onClick={() => {
                  if (guidedStep.isAutoFillAction) {
                    autoFillIvyLee();
                  } else if (guidedStep.attackFrog && frogTask) {
                    focusWithPomodoro(frogTask.id);
                  } else {
                    if (guidedStep.targetTab === 'central') setCentralSubTab('triagem');
                    setActiveTab(guidedStep.targetTab);
                  }
                }}
                className="inline-flex items-center justify-center gap-1.5 bg-white text-slate-900 hover:bg-slate-100 font-bold text-xs px-3 py-1.5 rounded-lg shadow-sm transition-all shrink-0"
              >
                {guidedStep.actionLabel} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Conteúdo da Janela Ativa */}
        <section className="flex-1 min-h-0 p-3 sm:p-4 lg:p-5 overflow-y-auto lg:overflow-hidden">
          <div className="lg:h-full max-w-7xl mx-auto min-w-0">
            {activeTab === 'dashboard' && renderDashboard()}
            {activeTab === 'central' && renderCentral()}
            {activeTab === 'eisenhower' && renderEisenhower()}
            {activeTab === 'ivylee' && renderIvyLeeAndFrog()}
            {activeTab === 'rotinas' && renderRoutines()}
            {activeTab === 'extras' && renderExtras()}
            {activeTab === 'artigo' && renderResearchTab()}
          </div>
        </section>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <RumoFlowApp />
    </ErrorBoundary>
  );
}