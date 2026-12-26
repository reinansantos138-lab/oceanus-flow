import React, { useState, useEffect, useMemo, useCallback, useRef, createContext, useContext, Component } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  collection,
  runTransaction,
  writeBatch
} from 'firebase/firestore';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import {
  LayoutDashboard,
  ClipboardList,
  Package,
  FlaskConical,
  Beaker,
  ShieldCheck,
  Boxes,
  ArrowLeftRight,
  ShoppingCart,
  Microscope,
  Wrench,
  Building2,
  Truck,
  BarChart3,
  ShieldAlert,
  Users,
  Settings,
  History,
  Search,
  Bell,
  Sun,
  Moon,
  Plus,
  Edit3,
  Trash2,
  Download,
  Upload,
  Printer,
  Filter,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Clock,
  Eye,
  X,
  ChevronLeft,
  ChevronRight,
  Menu,
  LogOut,
  Lock,
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  FileText,
  Calendar,
  Tag,
  Layers,
  Database,
  Check,
  AlertCircle,
  Info,
  SlidersHorizontal,
  ArrowRight,
  RotateCcw,
  KeyRound,
  Save,
  UserCheck,
  Send,
  Ban,
  FileSpreadsheet,
  Sparkles,
  MapPin,
  Phone,
  Mail,
  Hash,
  Droplets,
  PackagePlus,
  PackageMinus,
  Activity,
  TrendingUp,
  Copy
} from 'lucide-react';

// =============================================================================
// 1. INICIALIZAÇÃO DO BANCO DE DADOS E AUTENTICAÇÃO (FIREBASE)
// =============================================================================
const appId = 'oceanus-flow';
let firebaseApp = null;
let auth = null;
let db = null;

try {
  const firebaseConfig = {
    apiKey: 'AIzaSyAowFbiw6vqAm4TzC-x5zHwcT0jCajEOho',
    authDomain: 'oceanus-flow.firebaseapp.com',
    projectId: 'oceanus-flow',
    storageBucket: 'oceanus-flow.firebasestorage.app',
    messagingSenderId: '109741234446',
    appId: '1:109741234446:web:878f271214c79a761edf5f'
  };
  if (firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId) {
    firebaseApp = initializeApp(firebaseConfig);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
  }
} catch (err) {
  console.error('Erro ao inicializar configuração do banco de dados:', err);
}

// Helper centralizado para caminhos estritos de coleções públicas colaborativas
const getPublicCol = (colName) => collection(db, 'artifacts', appId, 'public', 'data', colName);
const getPublicDoc = (colName, id) => doc(db, 'artifacts', appId, 'public', 'data', colName, id);

// Nomes oficiais das coleções da plataforma OCEANUS FLOW
const COLLECTIONS = {
  USERS: 'users',
  UNITS: 'units',
  LABS: 'laboratories',
  CATEGORIES: 'material_categories',
  MATERIALS: 'materials',
  REAGENT_LOTS: 'reagent_lots',
  MOVEMENTS: 'stock_movements',
  REQUESTS: 'requests',
  PURCHASES: 'purchase_orders',
  SUPPLIERS: 'suppliers',
  EPI_DELIVERIES: 'epi_deliveries',
  CONTAINERS: 'sampling_containers',
  KITS: 'sampling_kits',
  EQUIPMENT: 'equipment',
  MAINTENANCE: 'equipment_maintenance',
  CALIBRATIONS: 'equipment_calibrations',
  FIELD_OPS: 'field_operations',
  NOTIFICATIONS: 'notifications',
  AUDIT: 'audit_logs',
  SETTINGS: 'system_settings',
  CHANGELOG: 'changelog'
};

// =============================================================================
// 2. PALETA INSTITUCIONAL, PERMISSÕES (RBAC) E CONSTANTES DE DOMÍNIO
// =============================================================================
const BRAND = {
  navy: '#092344',
  institutional: '#075B91',
  ocean: '#078DBB',
  light: '#55C7E8',
  bgLight: '#F2F5F8',
  slate: '#303B49'
};

const CHART_COLORS = ['#075B91', '#078DBB', '#55C7E8', '#092344', '#10B981', '#F59E0B', '#EF4444', '#6366F1', '#14B8A6'];

// 9 Laboratórios de referência do Centro de Biologia Experimental Oceanus
const OCEANUS_DEFAULT_LABS = [
  { code: 'LAB-REC', name: 'Recepção de Amostras', unit: 'Matriz', responsible: 'A definir', stockType: 'Compartilhado', description: 'Triagem, conferência, preservação inicial e encaminhamento de amostras (integrado operacionalmente ao fluxo my LIMS).' },
  { code: 'LAB-CRO', name: 'Cromatografia', unit: 'Matriz', responsible: 'A definir', stockType: 'Próprio', description: 'Análises orgânicas por GC-MS, GC-FID, HPLC e LC-MS/MS.' },
  { code: 'LAB-FIS', name: 'Físico-Química', unit: 'Matriz', responsible: 'A definir', stockType: 'Próprio', description: 'Parâmetros clássicos, DBO, DQO, nutrientes, pH, turbidez e titulometria.' },
  { code: 'LAB-MET', name: 'Metais', unit: 'Matriz', responsible: 'A definir', stockType: 'Próprio', description: 'Digestão ácida e determinação por ICP-OES, ICP-MS e absorção atômica.' },
  { code: 'LAB-MIC', name: 'Microbiologia', unit: 'Matriz', responsible: 'A definir', stockType: 'Próprio', description: 'Coliformes, bactérias heterotróficas, meios de cultura e esterilização.' },
  { code: 'LAB-HID', name: 'Hidrobiologia e Análises Biológicas', unit: 'Matriz', responsible: 'A definir', stockType: 'Próprio', description: 'Fitoplâncton, zooplâncton, clorofila-a, bentos e comunidade aquática.' },
  { code: 'LAB-PAR', name: 'Parasitologia', unit: 'Matriz', responsible: 'A definir', stockType: 'Próprio', description: 'Identificação de ovos de helmintos, protozoários e cistos ambientais.' },
  { code: 'LAB-ECO', name: 'Ecotoxicologia Ambiental', unit: 'Matriz', responsible: 'A definir', stockType: 'Próprio', description: 'Ensaios ecotoxicológicos agudos e crônicos com organismos aquáticos.' },
  { code: 'LAB-GEO', name: 'Geoquímica Orgânica', unit: 'Matriz', responsible: 'A definir', stockType: 'Próprio', description: 'Hidrocarbonetos, HPA, biomarcadores e análises de sedimentos.' }
];

const DEFAULT_CATEGORIES = [
  'Reagentes', 'Padrões Analíticos', 'Vidrarias', 'Ponteiras', 'Tubos', 'Frascos',
  'Filtros', 'Membranas', 'Papel-filtro', 'Luvas', 'Máscaras', 'EPIs',
  'Materiais Descartáveis', 'Meios de Cultura', 'Materiais de Escritório',
  'Produtos de Limpeza', 'Materiais de Acondicionamento', 'Outros'
];

const CONSUMABLE_CATEGORIES = [
  'Vidrarias', 'Ponteiras', 'Tubos', 'Frascos', 'Filtros', 'Membranas',
  'Papel-filtro', 'Luvas', 'Máscaras', 'Materiais Descartáveis',
  'Materiais de Escritório', 'Produtos de Limpeza', 'Materiais de Acondicionamento'
];

// Estrutura RBAC Centralizada
const ROLES = [
  'Superadministrador',
  'Gestor',
  'Responsável pelo Laboratório',
  'Almoxarifado / Logística',
  'Compras',
  'Técnico',
  'Consulta / Auditoria'
];

const ROLE_PERMISSIONS = {
  'Superadministrador': {
    dashboard: ['view'], requests: ['view', 'create', 'edit', 'delete', 'approve'],
    inventory: ['view', 'create', 'edit', 'delete', 'move', 'export'],
    reagents: ['view', 'create', 'edit', 'delete', 'move', 'export'],
    consumables: ['view', 'create', 'edit', 'delete', 'move', 'export'],
    epis: ['view', 'create', 'edit', 'delete', 'move', 'export'],
    sampling_kits: ['view', 'create', 'edit', 'delete', 'move'],
    movements: ['view', 'create', 'compensate', 'export'],
    purchases: ['view', 'create', 'edit', 'delete', 'approve', 'receive'],
    equipment: ['view', 'create', 'edit', 'delete'],
    maintenance: ['view', 'create', 'edit', 'delete'],
    laboratories: ['view', 'create', 'edit', 'delete'],
    logistics: ['view', 'create', 'edit', 'delete'],
    reports: ['view', 'export'],
    audit: ['view', 'export'],
    users: ['view', 'create', 'edit', 'delete'],
    settings: ['view', 'edit'],
    changelog: ['view', 'create']
  },
  'Gestor': {
    dashboard: ['view'], requests: ['view', 'create', 'approve'],
    inventory: ['view', 'export'], reagents: ['view', 'export'], consumables: ['view', 'export'],
    epis: ['view', 'export'], sampling_kits: ['view'], movements: ['view', 'export'],
    purchases: ['view', 'approve'], equipment: ['view'], maintenance: ['view'],
    laboratories: ['view', 'edit'], logistics: ['view'], reports: ['view', 'export'],
    audit: ['view', 'export'], users: ['view'], settings: ['view'], changelog: ['view']
  },
  'Responsável pelo Laboratório': {
    dashboard: ['view'], requests: ['view', 'create', 'edit', 'approve'],
    inventory: ['view', 'create', 'edit', 'move', 'export'],
    reagents: ['view', 'create', 'edit', 'move', 'export'],
    consumables: ['view', 'create', 'edit', 'move', 'export'],
    epis: ['view', 'move'], sampling_kits: ['view', 'move'], movements: ['view', 'create', 'export'],
    purchases: ['view', 'create'], equipment: ['view', 'create', 'edit'],
    maintenance: ['view', 'create', 'edit'], laboratories: ['view', 'edit'],
    logistics: ['view'], reports: ['view', 'export'], changelog: ['view']
  },
  'Almoxarifado / Logística': {
    dashboard: ['view'], requests: ['view', 'create', 'approve'],
    inventory: ['view', 'create', 'edit', 'move', 'export'],
    reagents: ['view', 'create', 'edit', 'move', 'export'],
    consumables: ['view', 'create', 'edit', 'move', 'export'],
    epis: ['view', 'create', 'edit', 'move', 'export'],
    sampling_kits: ['view', 'create', 'edit', 'delete', 'move'],
    movements: ['view', 'create', 'compensate', 'export'],
    purchases: ['view', 'create', 'receive'], equipment: ['view'], maintenance: ['view'],
    laboratories: ['view'], logistics: ['view', 'create', 'edit', 'delete'],
    reports: ['view', 'export'], changelog: ['view']
  },
  'Compras': {
    dashboard: ['view'], requests: ['view', 'create'],
    inventory: ['view', 'export'], reagents: ['view'], consumables: ['view'],
    epis: ['view'], movements: ['view'],
    purchases: ['view', 'create', 'edit', 'delete', 'approve', 'receive'],
    suppliers: ['view', 'create', 'edit', 'delete'],
    laboratories: ['view'], reports: ['view', 'export'], changelog: ['view']
  },
  'Técnico': {
    dashboard: ['view'], requests: ['view', 'create'],
    inventory: ['view'], reagents: ['view'], consumables: ['view'],
    epis: ['view'], sampling_kits: ['view'], equipment: ['view'],
    maintenance: ['view'], laboratories: ['view'], logistics: ['view'],
    changelog: ['view']
  },
  'Consulta / Auditoria': {
    dashboard: ['view'], requests: ['view'], inventory: ['view', 'export'],
    reagents: ['view', 'export'], consumables: ['view', 'export'], epis: ['view', 'export'],
    sampling_kits: ['view'], movements: ['view', 'export'], purchases: ['view'],
    equipment: ['view'], maintenance: ['view'], laboratories: ['view'], logistics: ['view'],
    reports: ['view', 'export'], audit: ['view', 'export'], changelog: ['view']
  }
};

// Definição de todos os 18 módulos na Sidebar
const NAV_SECTIONS = [
  {
    label: 'Visão Geral',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'requests', label: 'Solicitações', icon: ClipboardList }
    ]
  },
  {
    label: 'Gestão de Materiais',
    items: [
      { id: 'inventory', label: 'Estoque Geral', icon: Package },
      { id: 'reagents', label: 'Estoque de Reagentes', icon: FlaskConical },
      { id: 'consumables', label: 'Estoque de Consumíveis', icon: Beaker },
      { id: 'epis', label: 'Controle de EPIs', icon: ShieldCheck },
      { id: 'sampling_kits', label: 'Frascarias e Kits', icon: Boxes },
      { id: 'movements', label: 'Movimentações', icon: ArrowLeftRight }
    ]
  },
  {
    label: 'Operações e Ativos',
    items: [
      { id: 'purchases', label: 'Compras e Reposição', icon: ShoppingCart },
      { id: 'equipment', label: 'Equipamentos', icon: Microscope },
      { id: 'maintenance', label: 'Manutenção e Calibração', icon: Wrench },
      { id: 'laboratories', label: 'Laboratórios', icon: Building2 },
      { id: 'logistics', label: 'Logística e Coletas', icon: Truck }
    ]
  },
  {
    label: 'Governança e Sistema',
    items: [
      { id: 'reports', label: 'Relatórios', icon: BarChart3 },
      { id: 'audit', label: 'Auditoria', icon: ShieldAlert },
      { id: 'users', label: 'Gestão de Usuários', icon: Users },
      { id: 'settings', label: 'Configurações', icon: Settings },
      { id: 'changelog', label: 'Histórico de Atualizações', icon: History }
    ]
  }
];

// =============================================================================
// 3. FUNÇÕES UTILITÁRIAS (CLASSIFICAÇÃO, DATAS, EXPORTAÇÃO, LOGOS)
// =============================================================================
const formatCurrency = (val) => {
  const num = Number(val) || 0;
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(num);
};

const formatNumber = (val) => {
  const num = Number(val) || 0;
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 }).format(num);
};

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  try {
    const iso = String(dateStr).length === 10 ? `${dateStr}T12:00:00` : dateStr;
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString('pt-BR');
  } catch {
    return String(dateStr);
  }
};

const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
  } catch {
    return String(dateStr);
  }
};

const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const daysUntil = (dateStr) => {
  if (!dateStr) return null;
  const target = new Date(String(dateStr).length === 10 ? `${dateStr}T12:00:00` : dateStr);
  if (isNaN(target.getTime())) return null;
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
};

const genCode = (prefix) => {
  const rand = Math.floor(1000 + Math.random() * 9000);
  const ts = String(Date.now()).slice(-4);
  return `${prefix}-${ts}${rand}`;
};

// Classificação inteligente automática de status do estoque
const classifyStock = (item) => {
  const qty = Number(item?.currentQty) || 0;
  const min = Number(item?.minQty) || 0;
  const max = Number(item?.maxQty) || 0;
  const safety = Number(item?.safetyQty) || 0;

  if (qty <= 0) return { label: 'Zerado', key: 'zerado', color: 'rose' };
  if (qty < min) return { label: 'Crítico', key: 'critico', color: 'red' };
  if (qty <= min + (safety > 0 ? safety : min * 0.25)) return { label: 'Atenção', key: 'atencao', color: 'amber' };
  if (max > 0 && qty > max) return { label: 'Excesso', key: 'excesso', color: 'indigo' };
  return { label: 'Normal', key: 'normal', color: 'emerald' };
};

// Exportação CSV real com BOM UTF-8 para abrir corretamente no Excel PT-BR
const exportToCSV = (filename, headers, rows) => {
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csvContent = '\uFEFF' + [
    headers.map(escape).join(';'),
    ...rows.map((r) => r.map(escape).join(';'))
  ].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}_${todayISO()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Exportação Excel (.xls formatado em XML/HTML compatível com Excel/LibreOffice)
const exportToExcel = (filename, title, metaRows, headers, rows) => {
  const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const html = `
    <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
    <head><meta charset="utf-8"><style>
      body { font-family: Arial, sans-serif; }
      h2 { color: #092344; margin-bottom: 4px; }
      .meta { color: #303B49; font-size: 11px; margin-bottom: 12px; }
      table { border-collapse: collapse; width: 100%; }
      th { background: #092344; color: #FFFFFF; font-weight: bold; padding: 8px; border: 1px solid #cbd5e1; text-align: left; }
      td { padding: 6px 8px; border: 1px solid #cbd5e1; font-size: 12px; }
      tr:nth-child(even) td { background: #F2F5F8; }
    </style></head>
    <body>
      <h2>OCEANUS FLOW — ${esc(title)}</h2>
      <div class="meta">${metaRows.map((m) => `<div><strong>${esc(m.label)}:</strong> ${esc(m.value)}</div>`).join('')}</div>
      <table>
        <thead><tr>${headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </body></html>`;
  const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}_${todayISO()}.xls`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Leitor CSV para importação em massa de materiais
const parseCSVFile = (text) => {
  const clean = text.replace(/^\uFEFF/, '');
  const lines = clean.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const delim = lines[0].includes(';') ? ';' : ',';
  const splitLine = (line) => {
    const result = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = !inQuotes;
      } else if (ch === delim && !inQuotes) {
        result.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    result.push(cur.trim());
    return result;
  };
  const headers = splitLine(lines[0]).map((h) => h.toLowerCase());
  return lines.slice(1).map((line) => {
    const vals = splitLine(line);
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = vals[idx] ?? ''; });
    return obj;
  });
};

// =============================================================================
// 4. LOGOMARCA OFICIAL VETORIAL (OCEANUS FLOW) E ERROR BOUNDARY
// =============================================================================
const OceanusLogo = ({ compact = false, dark = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <svg viewBox="0 0 48 48" className={`${compact ? 'w-9 h-9' : 'w-10 h-10'} shrink-0`} aria-label="Logo Oceanus">
      <defs>
        <linearGradient id="ocGradMain" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#092344" />
          <stop offset="55%" stopColor="#075B91" />
          <stop offset="100%" stopColor="#55C7E8" />
        </linearGradient>
        <linearGradient id="ocWave" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#55C7E8" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill="url(#ocGradMain)" />
      <circle cx="24" cy="24" r="18.5" fill="none" stroke="#55C7E8" strokeWidth="1" strokeOpacity="0.45" />
      <path d="M10 26 C15 19, 21 31, 27 23 C31 18, 35 20, 38 24" fill="none" stroke="url(#ocWave)" strokeWidth="3" strokeLinecap="round" />
      <path d="M11 31.5 C16 25.5, 22 36, 29 29 C33 25, 36 27, 38 29.5" fill="none" stroke="#55C7E8" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
      <path d="M24 10 C24 10, 29.5 16.5, 29.5 19.5 A5.5 5.5 0 0 1 18.5 19.5 C18.5 16.5, 24 10, 24 10 Z" fill="#FFFFFF" opacity="0.95" />
      <circle cx="22.5" cy="18.5" r="1.4" fill="#078DBB" />
    </svg>
    {!compact && (
      <div className="leading-tight min-w-0">
        <div className="flex items-center gap-1">
          <span className={`font-extrabold tracking-tight text-base ${dark ? 'text-white' : 'text-[#092344]'}`}>OCEANUS</span>
          <span className="font-bold text-xs px-1.5 py-0.5 rounded bg-[#078DBB] text-white tracking-wider">FLOW</span>
        </div>
        <p className={`text-[10px] truncate font-medium ${dark ? 'text-[#55C7E8]' : 'text-[#075B91]'}`}>
          Centro de Biologia Experimental
        </p>
      </div>
    )}
  </div>
);

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Erro inesperado de renderização.' };
  }
  componentDidCatch(error, info) {
    console.error('ErrorBoundary capturou erro:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F2F5F8] p-6">
          <div className="max-w-lg w-full bg-white rounded-2xl shadow-xl border border-slate-200 p-8 text-center">
            <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-[#092344] mb-2">Ocorreu um erro inesperado</h1>
            <p className="text-sm text-slate-600 mb-6">{this.state.errorMessage}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#075B91] text-white rounded-xl font-medium hover:bg-[#092344] transition"
            >
              Recarregar Plataforma
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// =============================================================================
// 5. CONTEXTO GLOBAL DA PLATAFORMA (DADOS, AUTH, RBAC, TOAST, AUDITORIA)
// =============================================================================
const OceanusContext = createContext(null);
const useOceanus = () => useContext(OceanusContext);

// =============================================================================
// 6. COMPONENTES DE UI REUTILIZÁVEIS (DESIGN SYSTEM OCEANUS)
// =============================================================================
const Badge = ({ children, variant = 'slate', className = '' }) => {
  const styles = {
    emerald: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
    amber: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/25',
    red: 'bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/25',
    rose: 'bg-rose-600/15 text-rose-700 dark:text-rose-300 border-rose-500/25',
    blue: 'bg-[#078DBB]/15 text-[#075B91] dark:text-[#55C7E8] border-[#078DBB]/25',
    indigo: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
    slate: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/20',
    purple: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/25',
    demo: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/30 font-bold tracking-wider'
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${styles[variant] || styles.slate} ${className}`}>
      {children}
    </span>
  );
};

const Button = ({ children, variant = 'primary', size = 'md', icon: Icon, className = '', disabled, ...props }) => {
  const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[#078DBB]/40 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.99]';
  const sizes = {
    xs: 'px-2.5 py-1 text-xs',
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-sm font-semibold'
  };
  const variants = {
    primary: 'bg-[#075B91] hover:bg-[#092344] text-white shadow-sm',
    ocean: 'bg-[#078DBB] hover:bg-[#075B91] text-white shadow-sm',
    secondary: 'bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700',
    ghost: 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300',
    danger: 'bg-red-600 hover:bg-red-700 text-white shadow-sm',
    success: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm',
    outline: 'border border-[#075B91]/40 text-[#075B91] dark:text-[#55C7E8] dark:border-[#55C7E8]/40 hover:bg-[#075B91]/5'
  };
  return (
    <button disabled={disabled} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...props}>
      {Icon && <Icon className={size === 'xs' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />}
      {children}
    </button>
  );
};

const Card = ({ children, className = '' }) => (
  <div className={`bg-white dark:bg-[#0D1E33] border border-slate-200/80 dark:border-slate-700/60 rounded-2xl shadow-sm ${className}`}>
    {children}
  </div>
);

const Input = ({ label, error, className = '', ...props }) => (
  <div className={className}>
    {label && <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">{label}</label>}
    <input
      {...props}
      className={`w-full px-3 py-2 text-sm rounded-xl border bg-white dark:bg-[#091526] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#078DBB]/40 focus:border-[#078DBB] transition ${error ? 'border-red-500' : 'border-slate-200 dark:border-slate-700'}`}
    />
    {error && <p className="text-[11px] text-red-500 mt-1">{error}</p>}
  </div>
);

const Select = ({ label, children, className = '', ...props }) => (
  <div className={className}>
    {label && <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">{label}</label>}
    <select
      {...props}
      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#091526] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#078DBB]/40 focus:border-[#078DBB] transition"
    >
      {children}
    </select>
  </div>
);

const Textarea = ({ label, className = '', ...props }) => (
  <div className={className}>
    {label && <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">{label}</label>}
    <textarea
      rows={3}
      {...props}
      className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#091526] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#078DBB]/40 focus:border-[#078DBB] transition resize-y"
    />
  </div>
);

const Modal = ({ open, onClose, title, subtitle, size = 'lg', children, footer }) => {
  if (!open) return null;
  const widths = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl'
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#092344]/60 backdrop-blur-xs overflow-y-auto print:hidden">
      <div className={`relative w-full ${widths[size]} bg-white dark:bg-[#0D1E33] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 flex flex-col max-h-[92vh] animate-fadeIn`}>
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-700/70 shrink-0">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-bold text-[#092344] dark:text-white truncate">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto flex-1 space-y-4">{children}</div>
        {footer && (
          <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-700/70 bg-slate-50/70 dark:bg-[#091526]/60 rounded-b-2xl flex items-center justify-end gap-2.5 flex-wrap shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

const ConfirmDialog = ({ state, onClose }) => {
  if (!state?.open) return null;
  return (
    <Modal
      open={state.open}
      onClose={onClose}
      title={state.title || 'Confirmar Operação'}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button
            variant={state.danger ? 'danger' : 'primary'}
            onClick={async () => {
              await state.onConfirm?.();
              onClose();
            }}
          >
            {state.confirmLabel || 'Confirmar'}
          </Button>
        </>
      }
    >
      <div className="flex gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${state.danger ? 'bg-red-500/10 text-red-600' : 'bg-[#078DBB]/10 text-[#075B91]'}`}>
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{state.message}</p>
      </div>
    </Modal>
  );
};

const EmptyState = ({ icon: Icon = Package, title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-12 px-4">
    <div className="w-14 h-14 rounded-2xl bg-[#078DBB]/10 text-[#075B91] dark:text-[#55C7E8] flex items-center justify-center mb-3">
      <Icon className="w-7 h-7" />
    </div>
    <h4 className="text-sm font-bold text-[#092344] dark:text-white">{title}</h4>
    {description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

const Pagination = ({ page, totalPages, totalItems, pageSize, onPage }) => {
  if (totalItems === 0) return null;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-2 px-4 py-3 border-t border-slate-200 dark:border-slate-700/70 text-xs text-slate-500 dark:text-slate-400 print:hidden">
      <span>Exibindo <strong className="text-slate-700 dark:text-slate-200">{start}-{end}</strong> de <strong className="text-slate-700 dark:text-slate-200">{totalItems}</strong> registros</span>
      <div className="flex items-center gap-1.5">
        <Button variant="secondary" size="xs" disabled={page <= 1} onClick={() => onPage(page - 1)} icon={ChevronLeft}>Anterior</Button>
        <span className="px-2 font-semibold text-slate-700 dark:text-slate-200">{page} / {totalPages}</span>
        <Button variant="secondary" size="xs" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>Próxima <ChevronRight className="w-3.5 h-3.5" /></Button>
      </div>
    </div>
  );
};

const PageHeader = ({ title, subtitle, actions, badge }) => (
  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5">
    <div className="min-w-0">
      <div className="flex items-center gap-2.5 flex-wrap">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#092344] dark:text-white tracking-tight">{title}</h1>
        {badge}
      </div>
      {subtitle && <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
    </div>
    {actions && <div className="flex items-center gap-2 flex-wrap shrink-0 print:hidden">{actions}</div>}
  </div>
);

const StockStatusBadge = ({ item }) => {
  const s = classifyStock(item);
  return <Badge variant={s.color}>{s.label}</Badge>;
};

const DemoTag = ({ isDemo }) => isDemo ? <Badge variant="demo">DEMO</Badge> : null;

// Hook auxiliar de paginação
const usePagination = (items, pageSize = 10) => {
  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = useMemo(() => items.slice((safePage - 1) * pageSize, safePage * pageSize), [items, safePage, pageSize]);
  return { page: safePage, setPage, totalPages, totalItems: items.length, paged, pageSize };
};

// =============================================================================
// 7. MÓDULO: DASHBOARD GERAL
// =============================================================================
const DashboardView = ({ navigateWithFilter }) => {
  const { data, isDark, seedDemoData, initializeOceanusLabs, loadingSeed, hasDemoData } = useOceanus();
  const [filterPeriod, setFilterPeriod] = useState('all');
  const [filterLab, setFilterLab] = useState('');
  const [filterUnit, setFilterUnit] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterOwner, setFilterOwner] = useState('');

  const { materials, reagentLots, movements, requests, purchases, equipment, calibrations, maintenances, epiDeliveries, laboratories } = data;

  // Filtragem unificada do painel
  const filteredMaterials = useMemo(() => materials.filter((m) => {
    if (filterLab && m.laboratory !== filterLab) return false;
    if (filterUnit && m.unit !== filterUnit) return false;
    if (filterCategory && m.category !== filterCategory) return false;
    if (filterOwner && !(m.createdBy || '').toLowerCase().includes(filterOwner.toLowerCase())) return false;
    return true;
  }), [materials, filterLab, filterUnit, filterCategory, filterOwner]);

  const filteredMovements = useMemo(() => {
    const now = new Date();
    return movements.filter((mv) => {
      if (filterLab && mv.laboratory !== filterLab) return false;
      if (filterPeriod !== 'all') {
        const d = new Date(mv.timestamp || mv.date);
        const days = filterPeriod === '30' ? 30 : filterPeriod === '90' ? 90 : 180;
        if (isNaN(d.getTime()) || (now - d) / 86400000 > days) return false;
      }
      return true;
    });
  }, [movements, filterLab, filterPeriod]);

  const alertDays = Number(data.settings?.reagentAlertDays) || 60;
  const calAlertDays = Number(data.settings?.calibrationAlertDays) || 30;

  // KPIs em tempo real
  const stats = useMemo(() => {
    const totalItems = filteredMaterials.length;
    const totalValue = filteredMaterials.reduce((acc, m) => acc + ((Number(m.currentQty) || 0) * (Number(m.unitCost) || 0)), 0);
    const belowMin = filteredMaterials.filter((m) => ['critico', 'zerado'].includes(classifyStock(m).key)).length;
    const critical = filteredMaterials.filter((m) => classifyStock(m).key === 'critico').length;
    const zeroed = filteredMaterials.filter((m) => classifyStock(m).key === 'zerado').length;

    const expiringReagents = reagentLots.filter((l) => {
      const d = daysUntil(l.expiryDate);
      return Number(l.currentQty) > 0 && d !== null && d >= 0 && d <= alertDays;
    }).length;
    const expiredReagents = reagentLots.filter((l) => {
      const d = daysUntil(l.expiryDate);
      return Number(l.currentQty) > 0 && d !== null && d < 0;
    }).length;

    const episAvailable = filteredMaterials
      .filter((m) => m.category === 'EPIs')
      .reduce((acc, m) => acc + (Number(m.currentQty) || 0), 0);

    const reqFiltered = requests.filter((r) => !filterLab || r.laboratory === filterLab);
    const pendingReqs = reqFiltered.filter((r) => ['Pendente', 'Em análise', 'Aguardando reposição'].includes(r.status)).length;
    const fulfilledReqs = reqFiltered.filter((r) => r.status === 'Atendida').length;

    const activePurchases = purchases.filter((p) => !['Recebido', 'Cancelado'].includes(p.status)).length;

    const eqFiltered = equipment.filter((e) => !filterLab || e.laboratory === filterLab);
    const eqAvailable = eqFiltered.filter((e) => e.status === 'Disponível' || e.status === 'Em utilização').length;
    const eqMaintenance = eqFiltered.filter((e) => ['Em manutenção', 'Aguardando manutenção', 'Interditado'].includes(e.status)).length;

    const calExpiring = calibrations.filter((c) => {
      const d = daysUntil(c.nextDate);
      return d !== null && d <= calAlertDays;
    }).length;

    return {
      totalItems, totalValue, belowMin, critical, zeroed, expiringReagents, expiredReagents,
      episAvailable, pendingReqs, fulfilledReqs, activePurchases, eqAvailable, eqMaintenance, calExpiring
    };
  }, [filteredMaterials, reagentLots, requests, purchases, equipment, calibrations, filterLab, alertDays, calAlertDays]);

  // Gráficos Recharts
  const monthlyMovData = useMemo(() => {
    const map = {};
    filteredMovements.forEach((mv) => {
      const dt = (mv.timestamp || mv.date || todayISO()).slice(0, 7);
      if (!map[dt]) map[dt] = { month: dt, entradas: 0, saidas: 0, valor: 0 };
      const q = Number(mv.quantity) || 0;
      if ((mv.type || '').startsWith('Entrada') || mv.type === 'Desmontagem de kit') map[dt].entradas += q;
      else if ((mv.type || '').startsWith('Saída') || (mv.type || '').startsWith('Baixa') || mv.type === 'Entrega de EPI' || mv.type === 'Montagem de kit') map[dt].saidas += q;
      map[dt].valor += Number(mv.totalValue) || 0;
    });
    return Object.values(map).sort((a, b) => a.month.localeCompare(b.month)).slice(-8);
  }, [filteredMovements]);

  const consumptionByLab = useMemo(() => {
    const map = {};
    filteredMovements.forEach((mv) => {
      if ((mv.type || '').startsWith('Saída') || mv.type === 'Entrega de EPI') {
        const key = mv.laboratory || 'Sem Lab';
        map[key] = (map[key] || 0) + (Number(mv.quantity) || 0);
      }
    });
    return Object.entries(map).map(([name, qty]) => ({ name: name.length > 16 ? name.slice(0, 15) + '…' : name, full: name, qty })).sort((a, b) => b.qty - a.qty).slice(0, 7);
  }, [filteredMovements]);

  const categoryDistribution = useMemo(() => {
    const map = {};
    filteredMaterials.forEach((m) => {
      const c = m.category || 'Outros';
      map[c] = (map[c] || 0) + ((Number(m.currentQty) || 0) * (Number(m.unitCost) || 0));
    });
    return Object.entries(map).map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value).slice(0, 6);
  }, [filteredMaterials]);

  const equipmentStatusData = useMemo(() => {
    const map = {};
    equipment.filter((e) => !filterLab || e.laboratory === filterLab).forEach((e) => {
      const st = e.status || 'Disponível';
      map[st] = (map[st] || 0) + 1;
    });
    return Object.entries(map).map(([name, count]) => ({ name, count }));
  }, [equipment, filterLab]);

  const requestStatusData = useMemo(() => {
    const map = {};
    requests.filter((r) => !filterLab || r.laboratory === filterLab).forEach((r) => {
      map[r.status || 'Pendente'] = (map[r.status || 'Pendente'] || 0) + 1;
    });
    return Object.entries(map).map(([name, count]) => ({ name, count }));
  }, [requests, filterLab]);

  const topReplenish = useMemo(() => {
    return filteredMaterials
      .map((m) => ({ ...m, deficit: Math.max(0, (Number(m.minQty) || 0) - (Number(m.currentQty) || 0)), statusInfo: classifyStock(m) }))
      .filter((m) => ['zerado', 'critico', 'atencao'].includes(m.statusInfo.key))
      .sort((a, b) => b.deficit - a.deficit)
      .slice(0, 6);
  }, [filteredMaterials]);

  const topUsed = useMemo(() => {
    const map = {};
    filteredMovements.forEach((mv) => {
      if ((mv.type || '').startsWith('Saída') || mv.type === 'Entrega de EPI') {
        const key = mv.materialName || mv.materialCode;
        if (!key) return;
        map[key] = (map[key] || 0) + (Number(mv.quantity) || 0);
      }
    });
    return Object.entries(map).map(([name, qty]) => ({ name, qty })).sort((a, b) => b.qty - a.qty).slice(0, 6);
  }, [filteredMovements]);

  const monthlySpendData = useMemo(() => {
    const map = {};
    purchases.filter((p) => p.status !== 'Cancelado').forEach((p) => {
      const m = (p.createdAt || p.orderDate || todayISO()).slice(0, 7);
      map[m] = (map[m] || 0) + (Number(p.totalValue) || 0);
    });
    return Object.entries(map).map(([month, total]) => ({ month, total })).sort((a, b) => a.month.localeCompare(b.month)).slice(-8);
  }, [purchases]);

  const kpiCards = [
    { label: 'Itens Cadastrados', value: stats.totalItems, icon: Package, color: 'text-[#075B91] bg-[#075B91]/10', onClick: () => navigateWithFilter('inventory', {}) },
    { label: 'Valor Estimado', value: formatCurrency(stats.totalValue), icon: TrendingUp, color: 'text-emerald-600 bg-emerald-500/10', onClick: () => navigateWithFilter('inventory', {}) },
    { label: 'Abaixo do Mínimo', value: stats.belowMin, icon: AlertTriangle, color: 'text-amber-600 bg-amber-500/10', onClick: () => navigateWithFilter('inventory', { status: 'critico' }) },
    { label: 'Críticos / Zerados', value: `${stats.critical} / ${stats.zeroed}`, icon: XCircle, color: 'text-red-600 bg-red-500/10', onClick: () => navigateWithFilter('inventory', { status: 'zerado' }) },
    { label: 'Reagentes Próx. Venc.', value: stats.expiringReagents, icon: Clock, color: 'text-orange-600 bg-orange-500/10', onClick: () => navigateWithFilter('reagents', { filter: 'expiring' }) },
    { label: 'Reagentes Vencidos', value: stats.expiredReagents, icon: Ban, color: 'text-rose-600 bg-rose-500/10', onClick: () => navigateWithFilter('reagents', { filter: 'expired' }) },
    { label: 'EPIs Disponíveis', value: formatNumber(stats.episAvailable), icon: ShieldCheck, color: 'text-[#078DBB] bg-[#078DBB]/10', onClick: () => navigateWithFilter('epis', {}) },
    { label: 'Solicitações Pendentes', value: stats.pendingReqs, icon: ClipboardList, color: 'text-indigo-600 bg-indigo-500/10', onClick: () => navigateWithFilter('requests', { status: 'Pendente' }) },
    { label: 'Solicitações Atendidas', value: stats.fulfilledReqs, icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-500/10', onClick: () => navigateWithFilter('requests', { status: 'Atendida' }) },
    { label: 'Compras em Andamento', value: stats.activePurchases, icon: ShoppingCart, color: 'text-cyan-600 bg-cyan-500/10', onClick: () => navigateWithFilter('purchases', {}) },
    { label: 'Equipamentos Disp.', value: stats.eqAvailable, icon: Microscope, color: 'text-[#075B91] bg-[#075B91]/10', onClick: () => navigateWithFilter('equipment', {}) },
    { label: 'Em Manutenção / Interd.', value: stats.eqMaintenance, icon: Wrench, color: 'text-amber-600 bg-amber-500/10', onClick: () => navigateWithFilter('equipment', { status: 'Em manutenção' }) },
    { label: 'Calibrações Próx./Venc.', value: stats.calExpiring, icon: Calendar, color: 'text-red-600 bg-red-500/10', onClick: () => navigateWithFilter('maintenance', {}) }
  ];

  const uniqueUnits = [...new Set(materials.map((m) => m.unit).filter(Boolean))];
  const uniqueCats = [...new Set(materials.map((m) => m.category).filter(Boolean))];
  const isDatabaseEmpty = materials.length === 0 && equipment.length === 0 && laboratories.length === 0;
  const chartText = isDark ? '#94A3B8' : '#475569';
  const chartGrid = isDark ? '#1E3A5F' : '#E2E8F0';

  return (
    <div className="space-y-5">
      <PageHeader
        title="Painel Gerencial"
        subtitle="Indicadores operacionais em tempo real — Centro de Biologia Experimental Oceanus"
        badge={hasDemoData ? <Badge variant="demo">MODO DEMO ATIVO</Badge> : <Badge variant="emerald">DADOS REAIS</Badge>}
        actions={
          <>
            {laboratories.length === 0 && (
              <Button variant="secondary" size="sm" icon={Building2} onClick={initializeOceanusLabs} disabled={loadingSeed}>
                Inicializar 9 Laboratórios
              </Button>
            )}
            <Button variant="ocean" size="sm" icon={RefreshCw} onClick={() => { setFilterPeriod('all'); setFilterLab(''); setFilterUnit(''); setFilterCategory(''); setFilterOwner(''); }}>
              Limpar Filtros
            </Button>
          </>
        }
      />

      {/* Guia de primeiro uso quando a base está vazia */}
      {isDatabaseEmpty && (
        <Card className="p-6 border-[#078DBB]/40 bg-linear-to-br from-[#092344] to-[#075B91] text-white">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-[#55C7E8] text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-4 h-4" /> Ambiente Pronto para Operação
              </div>
              <h2 className="text-xl font-bold">Bem-vindo ao OCEANUS FLOW</h2>
              <p className="text-sm text-sky-100/90 max-w-2xl">
                A base de dados está limpa para uso real. Você pode cadastrar seus primeiros registros manualmente, inicializar apenas a estrutura dos 9 laboratórios oficiais da Oceanus ou carregar um conjunto claramente identificado de dados de demonstração (removível a qualquer momento em Configurações).
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Button variant="secondary" onClick={initializeOceanusLabs} disabled={loadingSeed} icon={Building2}>
                Criar 9 Laboratórios
              </Button>
              <Button className="bg-[#55C7E8] hover:bg-white text-[#092344] font-bold" onClick={seedDemoData} disabled={loadingSeed} icon={Database}>
                {loadingSeed ? 'Carregando...' : 'Carregar Dados Demo'}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Barra de Filtros Globais do Dashboard */}
      <Card className="p-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <Select label="Período" value={filterPeriod} onChange={(e) => setFilterPeriod(e.target.value)}>
            <option value="all">Todo o período</option>
            <option value="30">Últimos 30 dias</option>
            <option value="90">Últimos 90 dias</option>
            <option value="180">Últimos 180 dias</option>
          </Select>
          <Select label="Unidade" value={filterUnit} onChange={(e) => setFilterUnit(e.target.value)}>
            <option value="">Todas as unidades</option>
            {uniqueUnits.map((u) => <option key={u} value={u}>{u}</option>)}
          </Select>
          <Select label="Laboratório" value={filterLab} onChange={(e) => setFilterLab(e.target.value)}>
            <option value="">Todos os laboratórios</option>
            {laboratories.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
          </Select>
          <Select label="Categoria" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
            <option value="">Todas as categorias</option>
            {uniqueCats.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Input label="Responsável" placeholder="Buscar por nome..." value={filterOwner} onChange={(e) => setFilterOwner(e.target.value)} />
        </div>
      </Card>

      {/* Cards de Indicadores Clicáveis */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {kpiCards.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <button
              key={i}
              onClick={kpi.onClick}
              className="text-left group bg-white dark:bg-[#0D1E33] border border-slate-200/80 dark:border-slate-700/60 hover:border-[#078DBB] rounded-2xl p-3.5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 leading-snug">{kpi.label}</span>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${kpi.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-end justify-between gap-2">
                <span className="text-lg sm:text-xl font-extrabold text-[#092344] dark:text-white tracking-tight truncate">{kpi.value}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#078DBB] group-hover:translate-x-0.5 transition shrink-0" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Gráficos Principais */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-[#092344] dark:text-white">Evolução das Movimentações (Entradas vs Saídas)</h3>
              <p className="text-[11px] text-slate-500">Volume mensal de itens movimentados</p>
            </div>
          </div>
          <div className="h-64 w-full">
            {monthlyMovData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyMovData}>
                  <defs>
                    <linearGradient id="gIn" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#078DBB" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#078DBB" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gOut" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#092344" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#092344" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: chartText }} />
                  <YAxis tick={{ fontSize: 11, fill: chartText }} />
                  <Tooltip contentStyle={{ backgroundColor: isDark ? '#091526' : '#fff', borderColor: chartGrid, borderRadius: 12, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Area type="monotone" dataKey="entradas" name="Entradas" stroke="#078DBB" strokeWidth={2} fill="url(#gIn)" />
                  <Area type="monotone" dataKey="saidas" name="Saídas" stroke="#F59E0B" strokeWidth={2} fill="url(#gOut)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : <EmptyState icon={Activity} title="Sem movimentações no período" description="Registre entradas ou saídas para visualizar a série temporal." />}
          </div>
        </Card>

        <Card className="p-4">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-[#092344] dark:text-white">Consumo por Laboratório</h3>
            <p className="text-[11px] text-slate-500">Saídas registradas por unidade operacional</p>
          </div>
          <div className="h-64 w-full">
            {consumptionByLab.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={consumptionByLab} layout="vertical" margin={{ left: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: chartText }} />
                  <YAxis type="category" dataKey="name" width={115} tick={{ fontSize: 11, fill: chartText }} />
                  <Tooltip contentStyle={{ backgroundColor: isDark ? '#091526' : '#fff', borderColor: chartGrid, borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="qty" name="Unidades Consumidas" fill="#075B91" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <EmptyState icon={Building2} title="Sem dados de consumo" description="As saídas e atendimentos aparecerão aqui." />}
          </div>
        </Card>

        <Card className="p-4">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-[#092344] dark:text-white">Valor do Estoque por Categoria</h3>
            <p className="text-[11px] text-slate-500">Distribuição financeira estimada (R$)</p>
          </div>
          <div className="h-64 w-full">
            {categoryDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryDistribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={52} outerRadius={84} paddingAngle={3}>
                    {categoryDistribution.map((_, idx) => <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(val) => formatCurrency(val)} contentStyle={{ backgroundColor: isDark ? '#091526' : '#fff', borderColor: chartGrid, borderRadius: 12, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <EmptyState icon={Package} title="Sem valoração cadastrada" description="Informe o custo unitário nos itens do estoque." />}
          </div>
        </Card>

        <Card className="p-4">
          <div className="mb-3">
            <h3 className="text-sm font-bold text-[#092344] dark:text-white">Evolução dos Gastos em Compras</h3>
            <p className="text-[11px] text-slate-500">Pedidos e aquisições registrados por mês</p>
          </div>
          <div className="h-64 w-full">
            {monthlySpendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlySpendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: chartText }} />
                  <YAxis tick={{ fontSize: 11, fill: chartText }} />
                  <Tooltip formatter={(val) => formatCurrency(val)} contentStyle={{ backgroundColor: isDark ? '#091526' : '#fff', borderColor: chartGrid, borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="total" name="Valor (R$)" fill="#078DBB" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <EmptyState icon={ShoppingCart} title="Sem pedidos registrados" description="As aquisições aparecerão aqui após emissão." />}
          </div>
        </Card>
      </div>

      {/* Terceira Linha: Equipamentos, Solicitações, Top Utilizados e Necessidade de Reposição */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-4">
          <h3 className="text-sm font-bold text-[#092344] dark:text-white mb-2">Situação dos Equipamentos</h3>
          <div className="space-y-2 mt-3">
            {equipmentStatusData.length > 0 ? equipmentStatusData.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 dark:bg-[#091526]">
                <span className="font-medium text-slate-700 dark:text-slate-300">{s.name}</span>
                <Badge variant={s.name === 'Disponível' ? 'emerald' : s.name.includes('manutenção') ? 'amber' : s.name === 'Interditado' ? 'red' : 'blue'}>{s.count}</Badge>
              </div>
            )) : <p className="text-xs text-slate-400 py-6 text-center">Nenhum equipamento cadastrado.</p>}
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-bold text-[#092344] dark:text-white mb-2">Solicitações por Status</h3>
          <div className="space-y-2 mt-3">
            {requestStatusData.length > 0 ? requestStatusData.map((s) => (
              <div key={s.name} className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 dark:bg-[#091526]">
                <span className="font-medium text-slate-700 dark:text-slate-300">{s.name}</span>
                <Badge variant={s.name === 'Atendida' ? 'emerald' : s.name === 'Recusada' ? 'red' : 'blue'}>{s.count}</Badge>
              </div>
            )) : <p className="text-xs text-slate-400 py-6 text-center">Nenhuma solicitação registrada.</p>}
          </div>
        </Card>

        <Card className="p-4">
          <h3 className="text-sm font-bold text-[#092344] dark:text-white mb-2">Materiais Mais Utilizados</h3>
          <div className="space-y-2 mt-3">
            {topUsed.length > 0 ? topUsed.map((u, idx) => (
              <div key={idx} className="flex items-center justify-between gap-2 text-xs p-2 rounded-xl bg-slate-50 dark:bg-[#091526]">
                <span className="truncate text-slate-700 dark:text-slate-300 font-medium">{u.name}</span>
                <span className="font-bold text-[#075B91] dark:text-[#55C7E8] shrink-0">{formatNumber(u.qty)}</span>
              </div>
            )) : <p className="text-xs text-slate-400 py-6 text-center">Sem saídas registradas.</p>}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-bold text-[#092344] dark:text-white">Prioridade de Reposição</h3>
            <button onClick={() => navigateWithFilter('purchases', {})} className="text-[11px] font-semibold text-[#078DBB] hover:underline">Ver compras</button>
          </div>
          <div className="space-y-2 mt-3">
            {topReplenish.length > 0 ? topReplenish.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2 text-xs p-2 rounded-xl bg-slate-50 dark:bg-[#091526]">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-800 dark:text-slate-200">{m.name}</p>
                  <p className="text-[10px] text-slate-500">Atual: {formatNumber(m.currentQty)} / Mín: {formatNumber(m.minQty)}</p>
                </div>
                <StockStatusBadge item={m} />
              </div>
            )) : <p className="text-xs text-emerald-600 py-6 text-center font-medium">Todos os níveis estão normais.</p>}
          </div>
        </Card>
      </div>
    </div>
  );
};

// =============================================================================
// 8. MÓDULO: ESTOQUE GERAL (+ CONSUMÍVEIS REUTILIZÁVEL)
// =============================================================================
const InventoryView = ({ mode = 'all', presetFilter = {} }) => {
  const { data, currentUser, userProfile, can, logAudit, toast, confirm, registerMovement } = useOceanus();
  const [search, setSearch] = useState(presetFilter.search || '');
  const [catFilter, setCatFilter] = useState(presetFilter.category || '');
  const [labFilter, setLabFilter] = useState(presetFilter.laboratory || '');
  const [locFilter, setLocFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState(presetFilter.status || '');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [moveModal, setMoveModal] = useState(null);
  const [historyItem, setHistoryItem] = useState(null);
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const fileRef = useRef(null);

  const isConsumableMode = mode === 'consumables';
  const moduleKey = isConsumableMode ? 'consumables' : 'inventory';

  const allCategories = useMemo(() => {
    const custom = data.categories.map((c) => c.name);
    const base = isConsumableMode ? CONSUMABLE_CATEGORIES : DEFAULT_CATEGORIES;
    return [...new Set([...base, ...custom])];
  }, [data.categories, isConsumableMode]);

  const initialForm = {
    code: '', name: '', description: '', category: isConsumableMode ? 'Vidrarias' : 'Materiais Descartáveis',
    subcategory: '', brand: '', manufacturer: '', supplier: '', measureUnit: 'un',
    currentQty: 0, minQty: 5, maxQty: 50, safetyQty: 2, unitCost: 0,
    location: '', unit: 'Matriz', laboratory: data.laboratories[0]?.name || 'Almoxarifado Central',
    notes: '', status: 'Ativo'
  };
  const [form, setForm] = useState(initialForm);
  const [moveForm, setMoveForm] = useState({ type: 'Entrada por compra', quantity: 1, destination: '', justification: '', documentRef: '', lotId: '' });

  const filtered = useMemo(() => {
    return data.materials.filter((m) => {
      if (isConsumableMode && (m.category === 'Reagentes' || m.category === 'EPIs')) return false;
      const q = search.toLowerCase();
      if (q && !(`${m.code} ${m.name} ${m.brand} ${m.manufacturer} ${m.category}`.toLowerCase().includes(q))) return false;
      if (catFilter && m.category !== catFilter) return false;
      if (labFilter && m.laboratory !== labFilter) return false;
      if (locFilter && !(m.location || '').toLowerCase().includes(locFilter.toLowerCase())) return false;
      if (statusFilter && classifyStock(m).key !== statusFilter) return false;
      return true;
    }).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  }, [data.materials, isConsumableMode, search, catFilter, labFilter, locFilter, statusFilter]);

  const pag = usePagination(filtered, 12);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...initialForm, code: genCode(isConsumableMode ? 'CON' : 'MAT') });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ ...initialForm, ...item });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.code.trim()) {
      toast('Código e nome do material são obrigatórios.', 'error');
      return;
    }
    // Validação inteligente contra duplicidade de código
    const duplicate = data.materials.find((m) => m.code.toLowerCase() === form.code.trim().toLowerCase() && m.id !== editing?.id);
    if (duplicate) {
      toast(`Código "${form.code}" já existe no material "${duplicate.name}". Utilize consolidação ou código único.`, 'error');
      return;
    }
    try {
      const payload = {
        ...form,
        code: form.code.trim().toUpperCase(),
        name: form.name.trim(),
        currentQty: Number(form.currentQty) || 0,
        minQty: Number(form.minQty) || 0,
        maxQty: Number(form.maxQty) || 0,
        safetyQty: Number(form.safetyQty) || 0,
        unitCost: Number(form.unitCost) || 0,
        updatedAt: new Date().toISOString()
      };
      if (editing) {
        await updateDoc(getPublicDoc(COLLECTIONS.MATERIALS, editing.id), payload);
        await logAudit('Edição', moduleKey, `${payload.code} - ${payload.name}`, editing, payload);
        toast('Material atualizado com sucesso!');
      } else {
        payload.createdAt = todayISO();
        payload.createdBy = userProfile?.name || currentUser?.uid;
        payload.isDemo = false;
        const ref = await addDoc(getPublicCol(COLLECTIONS.MATERIALS), payload);
        await logAudit('Cadastro', moduleKey, `${payload.code} - ${payload.name}`, null, payload);
        if (payload.currentQty > 0) {
          await addDoc(getPublicCol(COLLECTIONS.MOVEMENTS), {
            code: genCode('MOV'),
            materialId: ref.id,
            materialCode: payload.code,
            materialName: payload.name,
            quantity: payload.currentQty,
            measureUnit: payload.measureUnit,
            unitCost: payload.unitCost,
            totalValue: payload.currentQty * payload.unitCost,
            type: 'Ajuste de inventário',
            origin: 'Saldo inicial',
            destination: payload.location || payload.laboratory,
            laboratory: payload.laboratory,
            responsible: userProfile?.name || 'Usuário',
            timestamp: new Date().toISOString(),
            justification: 'Saldo inicial no cadastro do material',
            documentRef: payload.code,
            isDemo: false
          });
        }
        toast('Material cadastrado com sucesso!');
      }
      setModalOpen(false);
    } catch (err) {
      toast('Erro ao salvar material: ' + err.message, 'error');
    }
  };

  const handleDelete = (item) => {
    confirm({
      title: 'Excluir Material',
      message: `Deseja realmente excluir "${item.code} - ${item.name}"? Esta ação ficará registrada na auditoria e não apaga movimentações antigas.`,
      danger: true,
      confirmLabel: 'Excluir',
      onConfirm: async () => {
        try {
          await deleteDoc(getPublicDoc(COLLECTIONS.MATERIALS, item.id));
          await logAudit('Exclusão', moduleKey, `${item.code} - ${item.name}`, item, null);
          toast('Material excluído.');
        } catch (err) {
          toast('Erro ao excluir: ' + err.message, 'error');
        }
      }
    });
  };

  const handleMoveSubmit = async (e) => {
    e.preventDefault();
    if (!moveModal) return;
    try {
      await registerMovement({
        materialId: moveModal.id,
        type: moveForm.type,
        quantity: Number(moveForm.quantity),
        destination: moveForm.destination || moveModal.laboratory,
        origin: moveModal.location || moveModal.laboratory,
        laboratory: moveModal.laboratory,
        justification: moveForm.justification,
        documentRef: moveForm.documentRef,
        lotId: moveForm.lotId || null
      });
      setMoveModal(null);
      setMoveForm({ type: 'Entrada por compra', quantity: 1, destination: '', justification: '', documentRef: '', lotId: '' });
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleImportCSV = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const rows = parseCSVFile(text);
      if (rows.length === 0) {
        toast('Arquivo CSV vazio ou inválido.', 'error');
        return;
      }
      let added = 0;
      for (const r of rows) {
        const name = r.nome || r.name || r.material;
        if (!name) continue;
        const code = (r.codigo || r.code || genCode('IMP')).toUpperCase();
        if (data.materials.some((m) => m.code === code)) continue;
        await addDoc(getPublicCol(COLLECTIONS.MATERIALS), {
          code, name,
          description: r.descricao || '',
          category: r.categoria || (isConsumableMode ? 'Materiais Descartáveis' : 'Outros'),
          brand: r.marca || '',
          manufacturer: r.fabricante || '',
          supplier: r.fornecedor || '',
          measureUnit: r.unidade || 'un',
          currentQty: Number(r.quantidade || r.qtd || 0) || 0,
          minQty: Number(r.minimo || r.min || 5) || 5,
          maxQty: Number(r.maximo || r.max || 50) || 50,
          safetyQty: Number(r.seguranca || 2) || 2,
          unitCost: Number(String(r.custo || r.valor || 0).replace(',', '.')) || 0,
          location: r.localizacao || 'Almoxarifado',
          unit: r.filial || 'Matriz',
          laboratory: r.laboratorio || data.laboratories[0]?.name || 'Almoxarifado Central',
          status: 'Ativo',
          createdAt: todayISO(),
          createdBy: userProfile?.name || 'Importação CSV',
          isDemo: false
        });
        added++;
      }
      await logAudit('Cadastro', moduleKey, `Importação CSV (${added} materiais)`, null, { file: file.name, added });
      toast(`${added} materiais importados com sucesso!`);
    } catch (err) {
      toast('Falha na importação CSV: ' + err.message, 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    try {
      await addDoc(getPublicCol(COLLECTIONS.CATEGORIES), { name: newCatName.trim(), type: isConsumableMode ? 'Consumível' : 'Geral', createdAt: todayISO() });
      await logAudit('Cadastro', 'settings', `Nova categoria: ${newCatName.trim()}`, null, { name: newCatName.trim() });
      setNewCatName('');
      setCatModalOpen(false);
      toast('Categoria criada!');
    } catch (err) {
      toast('Erro ao criar categoria: ' + err.message, 'error');
    }
  };

  const exportRows = () => filtered.map((m) => [
    m.code, m.name, m.category, m.brand, m.currentQty, m.minQty, m.maxQty,
    m.measureUnit, formatCurrency(m.unitCost), m.laboratory, m.location, classifyStock(m).label
  ]);
  const exportHeaders = ['Código', 'Material', 'Categoria', 'Marca', 'Qtd Atual', 'Mínimo', 'Máximo', 'Unidade', 'Custo Unit.', 'Laboratório', 'Localização', 'Classificação'];

  const itemHistory = useMemo(() => {
    if (!historyItem) return [];
    return data.movements.filter((mv) => mv.materialId === historyItem.id).sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
  }, [data.movements, historyItem]);

  return (
    <div className="space-y-4">
      <PageHeader
        title={isConsumableMode ? 'Estoque de Consumíveis' : 'Estoque Geral'}
        subtitle={isConsumableMode ? 'Vidrarias, ponteiras, filtros, descartáveis e materiais administrativos.' : 'Controle unificado de materiais com alertas automáticos de estoque.'}
        actions={
          <>
            {isConsumableMode && can(moduleKey, 'create') && (
              <Button variant="secondary" size="sm" icon={Tag} onClick={() => setCatModalOpen(true)}>Nova Categoria</Button>
            )}
            {can(moduleKey, 'create') && (
              <>
                <input ref={fileRef} type="file" accept=".csv,.txt" onChange={handleImportCSV} className="hidden" />
                <Button variant="secondary" size="sm" icon={Upload} onClick={() => fileRef.current?.click()}>Importar CSV</Button>
              </>
            )}
            {can(moduleKey, 'export') && (
              <>
                <Button variant="secondary" size="sm" icon={FileSpreadsheet} onClick={() => exportToExcel('estoque_oceanus', 'Estoque Geral', [{ label: 'Gerado por', value: userProfile?.name || 'Usuário' }, { label: 'Data', value: formatDateTime(new Date().toISOString()) }], exportHeaders, exportRows())}>Excel</Button>
                <Button variant="secondary" size="sm" icon={Printer} onClick={() => window.print()}>PDF</Button>
              </>
            )}
            {can(moduleKey, 'create') && (
              <Button variant="primary" size="sm" icon={Plus} onClick={openCreate}>Novo Material</Button>
            )}
          </>
        }
      />

      {/* Filtros */}
      <Card className="p-3.5 print:hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <Input label="Pesquisar" placeholder="Nome, código ou marca..." value={search} onChange={(e) => { setSearch(e.target.value); pag.setPage(1); }} />
          <Select label="Categoria" value={catFilter} onChange={(e) => { setCatFilter(e.target.value); pag.setPage(1); }}>
            <option value="">Todas</option>
            {allCategories.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Select label="Laboratório" value={labFilter} onChange={(e) => { setLabFilter(e.target.value); pag.setPage(1); }}>
            <option value="">Todos</option>
            {data.laboratories.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
          </Select>
          <Input label="Localização Física" placeholder="Ex: Armário A2..." value={locFilter} onChange={(e) => { setLocFilter(e.target.value); pag.setPage(1); }} />
          <Select label="Disponibilidade" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); pag.setPage(1); }}>
            <option value="">Todos os status</option>
            <option value="normal">Normal</option>
            <option value="atencao">Atenção</option>
            <option value="critico">Crítico</option>
            <option value="zerado">Zerado</option>
            <option value="excesso">Excesso</option>
          </Select>
        </div>
      </Card>

      {/* Tabela Principal */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[920px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 px-4 font-bold">Código</th>
                <th className="py-3 px-4 font-bold">Material / Descrição</th>
                <th className="py-3 px-4 font-bold">Categoria</th>
                <th className="py-3 px-4 font-bold text-right">Saldo</th>
                <th className="py-3 px-4 font-bold text-right">Mín / Máx</th>
                <th className="py-3 px-4 font-bold">Laboratório / Local</th>
                <th className="py-3 px-4 font-bold">Status</th>
                <th className="py-3 px-4 font-bold text-right print:hidden">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {pag.paged.length > 0 ? pag.paged.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition">
                  <td className="py-3 px-4 font-mono text-xs font-bold text-[#075B91] dark:text-[#55C7E8] whitespace-nowrap">{m.code}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#092344] dark:text-white">{m.name}</span>
                      <DemoTag isDemo={m.isDemo} />
                    </div>
                    <p className="text-[11px] text-slate-500 truncate max-w-xs">{m.brand || m.manufacturer || '—'} • {formatCurrency(m.unitCost)}/{m.measureUnit}</p>
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-300">{m.category}</td>
                  <td className="py-3 px-4 text-right font-extrabold text-[#092344] dark:text-white whitespace-nowrap">
                    {formatNumber(m.currentQty)} <span className="text-[11px] font-medium text-slate-500">{m.measureUnit}</span>
                  </td>
                  <td className="py-3 px-4 text-right text-xs text-slate-500 whitespace-nowrap">{formatNumber(m.minQty)} / {formatNumber(m.maxQty)}</td>
                  <td className="py-3 px-4 text-xs">
                    <div className="font-medium text-slate-700 dark:text-slate-200">{m.laboratory}</div>
                    <div className="text-[11px] text-slate-500">{m.location || '—'} ({m.unit})</div>
                  </td>
                  <td className="py-3 px-4"><StockStatusBadge item={m} /></td>
                  <td className="py-3 px-4 text-right print:hidden">
                    <div className="inline-flex items-center gap-1">
                      <button title="Histórico" onClick={() => setHistoryItem(m)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-[#075B91]"><History className="w-4 h-4" /></button>
                      {can(moduleKey, 'move') && (
                        <button title="Movimentar" onClick={() => { setMoveModal(m); setMoveForm({ type: m.category === 'Reagentes' ? 'Entrada por compra' : 'Saída por consumo', quantity: 1, destination: m.laboratory, justification: '', documentRef: '', lotId: '' }); }} className="p-1.5 rounded-lg hover:bg-[#078DBB]/10 text-[#078DBB]"><ArrowLeftRight className="w-4 h-4" /></button>
                      )}
                      {can(moduleKey, 'edit') && (
                        <button title="Editar" onClick={() => openEdit(m)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-[#075B91]"><Edit3 className="w-4 h-4" /></button>
                      )}
                      {can(moduleKey, 'delete') && (
                        <button title="Excluir" onClick={() => handleDelete(m)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={8}><EmptyState icon={Package} title="Nenhum material encontrado" description="Ajuste os filtros ou cadastre um novo material." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination {...pag} onPage={pag.setPage} />
      </Card>

      {/* Modal Cadastro / Edição */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Editar Material' : 'Cadastrar Novo Material'}
        subtitle="Mantenha os limites mínimo, máximo e de segurança atualizados para alertas automáticos."
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" icon={Save} onClick={handleSave}>{editing ? 'Salvar Alterações' : 'Cadastrar Material'}</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <Input label="Código Interno Único *" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required />
          <Input label="Nome do Material *" className="sm:col-span-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Select label="Categoria *" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {allCategories.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Input label="Subcategoria" value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })} />
          <Input label="Unidade de Medida" placeholder="un, L, mL, cx, pct, kg" value={form.measureUnit} onChange={(e) => setForm({ ...form, measureUnit: e.target.value })} />
          <Input label="Marca" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
          <Input label="Fabricante" value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} />
          <Input label="Fornecedor Principal" value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} />
          <Input label="Qtd. Atual" type="number" step="any" disabled={!!editing} value={form.currentQty} onChange={(e) => setForm({ ...form, currentQty: e.target.value })} />
          <Input label="Estoque Mínimo *" type="number" step="any" value={form.minQty} onChange={(e) => setForm({ ...form, minQty: e.target.value })} />
          <Input label="Estoque Máximo" type="number" step="any" value={form.maxQty} onChange={(e) => setForm({ ...form, maxQty: e.target.value })} />
          <Input label="Estoque de Segurança" type="number" step="any" value={form.safetyQty} onChange={(e) => setForm({ ...form, safetyQty: e.target.value })} />
          <Input label="Custo Unitário Estimado (R$)" type="number" step="0.01" value={form.unitCost} onChange={(e) => setForm({ ...form, unitCost: e.target.value })} />
          <Input label="Unidade / Filial" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          <Select label="Laboratório Responsável" value={form.laboratory} onChange={(e) => setForm({ ...form, laboratory: e.target.value })}>
            <option value="Almoxarifado Central">Almoxarifado Central</option>
            {data.laboratories.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
          </Select>
          <Input label="Localização Física" placeholder="Ex: Prateleira B3" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <Select label="Status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="Ativo">Ativo</option>
            <option value="Inativo">Inativo</option>
          </Select>
          <Textarea label="Descrição Detalhada" className="sm:col-span-2 lg:col-span-3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Textarea label="Observações" className="sm:col-span-2 lg:col-span-3" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </form>
        {editing && <p className="text-[11px] text-amber-600 mt-1">* Para alterar o saldo atual de um material existente, utilize o botão de Movimentação garantindo rastreabilidade.</p>}
      </Modal>

      {/* Modal de Movimentação Rápida */}
      <Modal
        open={!!moveModal}
        onClose={() => setMoveModal(null)}
        title={`Movimentar: ${moveModal?.name || ''}`}
        subtitle={`Saldo disponível: ${formatNumber(moveModal?.currentQty)} ${moveModal?.measureUnit}`}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setMoveModal(null)}>Cancelar</Button>
            <Button variant="ocean" icon={Check} onClick={handleMoveSubmit}>Confirmar Movimentação</Button>
          </>
        }
      >
        <form onSubmit={handleMoveSubmit} className="space-y-3.5">
          <Select label="Tipo de Movimentação" value={moveForm.type} onChange={(e) => setMoveForm({ ...moveForm, type: e.target.value })}>
            <option value="Entrada por compra">Entrada por compra</option>
            <option value="Entrada por devolução">Entrada por devolução</option>
            <option value="Entrada por transferência">Entrada por transferência</option>
            <option value="Saída por consumo">Saída por consumo</option>
            <option value="Saída por descarte">Saída por descarte</option>
            <option value="Transferência entre setores">Transferência entre setores</option>
            <option value="Ajuste de inventário">Ajuste de inventário (+)</option>
            <option value="Baixa por vencimento">Baixa por vencimento</option>
          </Select>
          {moveModal?.category === 'Reagentes' && (
            <Select label="Lote (Obrigatório para Reagentes — Ordem FEFO)" value={moveForm.lotId} onChange={(e) => setMoveForm({ ...moveForm, lotId: e.target.value })}>
              <option value="">Selecione o lote...</option>
              {data.reagentLots
                .filter((l) => l.materialId === moveModal.id && Number(l.currentQty) > 0)
                .sort((a, b) => (a.expiryDate || '9999').localeCompare(b.expiryDate || '9999'))
                .map((l, idx) => {
                  const expired = (daysUntil(l.expiryDate) ?? 1) < 0;
                  return (
                    <option key={l.id} value={l.id}>
                      {idx === 0 && !expired ? '[FEFO] ' : ''}{expired ? '[VENCIDO] ' : ''}Lote {l.lotNumber} — Val: {formatDate(l.expiryDate)} — Saldo: {l.currentQty}
                    </option>
                  );
                })}
            </Select>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Quantidade *" type="number" step="any" min="0.001" value={moveForm.quantity} onChange={(e) => setMoveForm({ ...moveForm, quantity: e.target.value })} required />
            <Input label="Destino / Setor" value={moveForm.destination} onChange={(e) => setMoveForm({ ...moveForm, destination: e.target.value })} />
          </div>
          <Input label="Documento Relacionado (NF / OS / Req)" value={moveForm.documentRef} onChange={(e) => setMoveForm({ ...moveForm, documentRef: e.target.value })} />
          <Textarea label="Justificativa *" value={moveForm.justification} onChange={(e) => setMoveForm({ ...moveForm, justification: e.target.value })} placeholder="Descreva o motivo desta movimentação..." />
        </form>
      </Modal>

      {/* Modal Histórico Individual */}
      <Modal open={!!historyItem} onClose={() => setHistoryItem(null)} title={`Histórico: ${historyItem?.code} — ${historyItem?.name}`} size="lg">
        {itemHistory.length > 0 ? (
          <div className="space-y-2">
            {itemHistory.map((mv) => (
              <div key={mv.id} className="flex items-start justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-[#091526] text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant={(mv.type || '').startsWith('Entrada') ? 'emerald' : 'amber'}>{mv.type}</Badge>
                    <span className="font-mono text-slate-500">{mv.code}</span>
                    {mv.lotNumber && <Badge variant="blue">Lote: {mv.lotNumber}</Badge>}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 mt-1">{mv.justification || 'Sem justificativa informada'}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">{mv.responsible} • {formatDateTime(mv.timestamp)}</p>
                </div>
                <span className="font-extrabold text-sm text-[#092344] dark:text-white whitespace-nowrap">{formatNumber(mv.quantity)} {mv.measureUnit}</span>
              </div>
            ))}
          </div>
        ) : <EmptyState icon={History} title="Sem movimentações" description="Este item ainda não possui histórico registrado." />}
      </Modal>

      {/* Modal Nova Categoria Consumível */}
      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="Criar Categoria Personalizada"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCatModalOpen(false)}>Cancelar</Button>
            <Button variant="primary" onClick={handleAddCategory}>Criar Categoria</Button>
          </>
        }
      >
        <Input label="Nome da Categoria" placeholder="Ex: Materiais de Limnologia" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
      </Modal>
    </div>
  );
};

// =============================================================================
// 9. MÓDULO: ESTOQUE DE REAGENTES (CONTROLE POR LOTE, FEFO, BLOQUEIO VENCIDOS)
// =============================================================================
const ReagentsView = ({ presetFilter = {} }) => {
  const { data, userProfile, can, logAudit, toast, registerMovement } = useOceanus();
  const [search, setSearch] = useState('');
  const [validityFilter, setValidityFilter] = useState(presetFilter.filter || 'all');
  const [storageFilter, setStorageFilter] = useState('');
  const [lotModal, setLotModal] = useState(false);
  const [consumeModal, setConsumeModal] = useState(null);
  const [consumeQty, setConsumeQty] = useState(1);
  const [consumeJust, setConsumeJust] = useState('');
  const [consumeType, setConsumeType] = useState('Saída por consumo');
  const alertDays = Number(data.settings?.reagentAlertDays) || 60;

  const initialLot = {
    materialId: '', chemicalName: '', commercialName: '', formula: '', casNumber: '',
    purity: '', concentration: '', molarMass: '', manufacturer: '', lotNumber: '',
    catalogNumber: '', mfgDate: '', receivedDate: todayISO(), openedDate: '', expiryDate: '',
    originalQty: 1, currentQty: 1, measureUnit: 'L', storageLocation: '',
    storageCondition: 'Temperatura Ambiente (15-25°C)', fdsUrl: '', technicalResponsible: userProfile?.name || '',
    laboratory: data.laboratories[0]?.name || 'Cromatografia', unitCost: 0
  };
  const [lotForm, setLotForm] = useState(initialLot);

  const enrichedLots = useMemo(() => {
    // Agrupar para identificar o primeiro lote válido por material (regra FEFO)
    const activeByMat = {};
    data.reagentLots.forEach((l) => {
      const d = daysUntil(l.expiryDate);
      if (Number(l.currentQty) > 0 && d !== null && d >= 0) {
        if (!activeByMat[l.materialId]) activeByMat[l.materialId] = [];
        activeByMat[l.materialId].push(l);
      }
    });
    const fefoIds = new Set();
    Object.values(activeByMat).forEach((arr) => {
      arr.sort((a, b) => (a.expiryDate || '9999').localeCompare(b.expiryDate || '9999'));
      if (arr[0]) fefoIds.add(arr[0].id);
    });

    return data.reagentLots.map((l) => {
      const d = daysUntil(l.expiryDate);
      const isExpired = d !== null && d < 0;
      const isExpiring = d !== null && d >= 0 && d <= alertDays;
      return { ...l, daysLeft: d, isExpired, isExpiring, isFEFO: fefoIds.has(l.id) };
    }).filter((l) => {
      const q = search.toLowerCase();
      if (q && !(`${l.commercialName} ${l.chemicalName} ${l.casNumber} ${l.lotNumber} ${l.formula}`.toLowerCase().includes(q))) return false;
      if (storageFilter && l.storageCondition !== storageFilter) return false;
      if (validityFilter === 'expired' && !(l.isExpired && Number(l.currentQty) > 0)) return false;
      if (validityFilter === 'expiring' && !(l.isExpiring && Number(l.currentQty) > 0)) return false;
      if (validityFilter === 'active' && (l.isExpired || Number(l.currentQty) <= 0)) return false;
      return true;
    }).sort((a, b) => (a.expiryDate || '9999').localeCompare(b.expiryDate || '9999'));
  }, [data.reagentLots, search, validityFilter, storageFilter, alertDays]);

  const handleSaveLot = async (e) => {
    e.preventDefault();
    if (!lotForm.lotNumber.trim() || !lotForm.expiryDate || (!lotForm.chemicalName.trim() && !lotForm.commercialName.trim())) {
      toast('Nome químico/comercial, número do lote e validade são obrigatórios.', 'error');
      return;
    }
    try {
      let matId = lotForm.materialId;
      // Cria automaticamente o registro mestre no Estoque Geral se não estiver vinculado
      if (!matId) {
        const matCode = genCode('REA');
        const newMatRef = await addDoc(getPublicCol(COLLECTIONS.MATERIALS), {
          code: matCode,
          name: lotForm.commercialName || lotForm.chemicalName,
          description: `${lotForm.chemicalName} | CAS: ${lotForm.casNumber || 'N/A'} | Fórmula: ${lotForm.formula || 'N/A'}`,
          category: 'Reagentes',
          brand: lotForm.manufacturer,
          manufacturer: lotForm.manufacturer,
          measureUnit: lotForm.measureUnit,
          currentQty: 0,
          minQty: 2,
          maxQty: 20,
          safetyQty: 1,
          unitCost: Number(lotForm.unitCost) || 0,
          location: lotForm.storageLocation,
          unit: 'Matriz',
          laboratory: lotForm.laboratory,
          status: 'Ativo',
          createdAt: todayISO(),
          createdBy: userProfile?.name || 'Sistema',
          isDemo: false
        });
        matId = newMatRef.id;
      }

      const payload = {
        ...lotForm,
        materialId: matId,
        originalQty: Number(lotForm.originalQty) || 0,
        currentQty: Number(lotForm.currentQty) || Number(lotForm.originalQty) || 0,
        createdAt: new Date().toISOString(),
        isDemo: false
      };
      const lotRef = await addDoc(getPublicCol(COLLECTIONS.REAGENT_LOTS), payload);

      // Atualiza o saldo consolidado do material mestre atomicamente
      await runTransaction(db, async (tx) => {
        const mRef = getPublicDoc(COLLECTIONS.MATERIALS, matId);
        const snap = await tx.get(mRef);
        if (snap.exists()) {
          const cur = Number(snap.data().currentQty) || 0;
          tx.update(mRef, { currentQty: cur + payload.currentQty });
        }
      });

      await addDoc(getPublicCol(COLLECTIONS.MOVEMENTS), {
        code: genCode('MOV'),
        materialId: matId,
        materialName: payload.commercialName || payload.chemicalName,
        lotId: lotRef.id,
        lotNumber: payload.lotNumber,
        quantity: payload.currentQty,
        measureUnit: payload.measureUnit,
        totalValue: payload.currentQty * (Number(payload.unitCost) || 0),
        type: 'Entrada por compra',
        origin: payload.manufacturer || 'Recebimento',
        destination: payload.storageLocation || payload.laboratory,
        laboratory: payload.laboratory,
        responsible: userProfile?.name || 'Usuário',
        timestamp: new Date().toISOString(),
        justification: `Entrada de novo lote de reagente (Val: ${formatDate(payload.expiryDate)})`,
        documentRef: payload.lotNumber,
        isDemo: false
      });

      await logAudit('Cadastro', 'reagents', `Lote ${payload.lotNumber} — ${payload.commercialName || payload.chemicalName}`, null, payload);
      setLotModal(false);
      setLotForm(initialLot);
      toast('Lote de reagente cadastrado e saldo consolidado atualizado!');
    } catch (err) {
      toast('Erro ao salvar lote: ' + err.message, 'error');
    }
  };

  const handleOpenBottle = async (lot) => {
    try {
      const dt = todayISO();
      await updateDoc(getPublicDoc(COLLECTIONS.REAGENT_LOTS, lot.id), { openedDate: dt });
      await logAudit('Edição', 'reagents', `Abertura de frasco Lote ${lot.lotNumber}`, lot, { openedDate: dt });
      toast(`Data de abertura registrada: ${formatDate(dt)}`);
    } catch (err) {
      toast('Erro ao registrar abertura: ' + err.message, 'error');
    }
  };

  const handleConsumeSubmit = async (e) => {
    e.preventDefault();
    if (!consumeModal) return;
    if (consumeModal.isExpired && consumeType === 'Saída por consumo') {
      toast('BLOQUEIO DE SEGURANÇA: Reagente vencido não pode ser baixado para consumo analítico! Utilize "Baixa por vencimento" ou "Saída por descarte".', 'error');
      return;
    }
    try {
      await registerMovement({
        materialId: consumeModal.materialId,
        lotId: consumeModal.id,
        lotNumber: consumeModal.lotNumber,
        type: consumeType,
        quantity: Number(consumeQty),
        origin: consumeModal.storageLocation || consumeModal.laboratory,
        destination: consumeModal.laboratory,
        laboratory: consumeModal.laboratory,
        justification: consumeJust || `Baixa de lote ${consumeModal.lotNumber}`,
        documentRef: consumeModal.lotNumber
      });
      setConsumeModal(null);
      setConsumeQty(1);
      setConsumeJust('');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const reagentMaterials = data.materials.filter((m) => m.category === 'Reagentes' || m.category === 'Padrões Analíticos');

  return (
    <div className="space-y-4">
      <PageHeader
        title="Estoque de Reagentes & Padrões"
        subtitle="Gestão por lote com prioridade FEFO (First Expired, First Out), controle de CAS, FDS e bloqueio automático de vencidos."
        actions={
          <>
            {can('reagents', 'export') && (
              <Button variant="secondary" size="sm" icon={FileSpreadsheet} onClick={() => exportToCSV('reagentes_lotes', ['Lote', 'Nome', 'CAS', 'Fórmula', 'Validade', 'Abertura', 'Saldo', 'Unidade', 'Armazenamento', 'Status'], enrichedLots.map((l) => [l.lotNumber, l.commercialName || l.chemicalName, l.casNumber, l.formula, l.expiryDate, l.openedDate, l.currentQty, l.measureUnit, l.storageCondition, l.isExpired ? 'VENCIDO' : l.isExpiring ? 'PRÓX. VENCIMENTO' : 'OK']))}>
                Exportar CSV
              </Button>
            )}
            {can('reagents', 'create') && (
              <Button variant="primary" size="sm" icon={Plus} onClick={() => { setLotForm(initialLot); setLotModal(true); }}>
                Novo Lote de Reagente
              </Button>
            )}
          </>
        }
      />

      {/* Aviso de regra FEFO */}
      <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#078DBB]/10 border border-[#078DBB]/25 text-xs text-[#092344] dark:text-sky-100">
        <Info className="w-4 h-4 text-[#075B91] dark:text-[#55C7E8] shrink-0 mt-0.5" />
        <div>
          <strong>Política FEFO Ativa:</strong> Os lotes com selo <Badge variant="blue" className="mx-1">PRIORIDADE FEFO</Badge> possuem o vencimento válido mais próximo e devem ser utilizados primeiro. Lotes com status <Badge variant="rose" className="mx-1">VENCIDO</Badge> estão automaticamente bloqueados para consumo analítico.
        </div>
      </div>

      {/* Filtros */}
      <Card className="p-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input label="Pesquisar" placeholder="Nome químico, comercial, CAS, lote ou fórmula..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select label="Situação de Validade" value={validityFilter} onChange={(e) => setValidityFilter(e.target.value)}>
            <option value="all">Todos os lotes</option>
            <option value="active">Válidos e com saldo</option>
            <option value="expiring">Próximos do vencimento (≤ {alertDays} dias)</option>
            <option value="expired">Vencidos (com saldo)</option>
          </Select>
          <Select label="Condição de Armazenamento" value={storageFilter} onChange={(e) => setStorageFilter(e.target.value)}>
            <option value="">Todas</option>
            <option value="Temperatura Ambiente (15-25°C)">Temperatura Ambiente (15-25°C)</option>
            <option value="Refrigerado (2-8°C)">Refrigerado (2-8°C)</option>
            <option value="Freezer (-20°C)">Freezer (-20°C)</option>
            <option value="Armário de Inflamáveis">Armário de Inflamáveis</option>
            <option value="Armário de Ácidos / Corrosivos">Armário de Ácidos / Corrosivos</option>
            <option value="Armário de Bases">Armário de Bases</option>
          </Select>
        </div>
      </Card>

      {/* Tabela de Lotes */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[980px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4 font-bold">Lote / Prioridade</th>
                <th className="py-3 px-4 font-bold">Reagente / CAS / Fórmula</th>
                <th className="py-3 px-4 font-bold">Armazenamento</th>
                <th className="py-3 px-4 font-bold">Abertura / Validade</th>
                <th className="py-3 px-4 font-bold text-right">Saldo Lote</th>
                <th className="py-3 px-4 font-bold">FDS</th>
                <th className="py-3 px-4 font-bold text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {enrichedLots.length > 0 ? enrichedLots.map((l) => (
                <tr key={l.id} className={`transition ${l.isExpired && l.currentQty > 0 ? 'bg-rose-50/40 dark:bg-rose-950/20' : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'}`}>
                  <td className="py-3 px-4">
                    <div className="font-mono text-xs font-bold text-[#075B91] dark:text-[#55C7E8]">{l.lotNumber}</div>
                    <div className="flex items-center gap-1 mt-1 flex-wrap">
                      {l.isFEFO && <Badge variant="blue">PRIORIDADE FEFO</Badge>}
                      {l.isExpired && Number(l.currentQty) > 0 && <Badge variant="rose">VENCIDO — BLOQUEADO</Badge>}
                      {!l.isExpired && l.isExpiring && Number(l.currentQty) > 0 && <Badge variant="amber">Vence em {l.daysLeft}d</Badge>}
                      <DemoTag isDemo={l.isDemo} />
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#092344] dark:text-white">{l.commercialName || l.chemicalName}</div>
                    <div className="text-[11px] text-slate-500">
                      CAS: {l.casNumber || '—'} • {l.formula || '—'} • Pureza: {l.purity || '—'} • {l.manufacturer || '—'}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <div className="font-medium text-slate-700 dark:text-slate-200">{l.storageCondition}</div>
                    <div className="text-[11px] text-slate-500">{l.storageLocation || '—'} • {l.laboratory}</div>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <div>Abertura: <span className="font-semibold">{l.openedDate ? formatDate(l.openedDate) : 'Lacrado'}</span></div>
                    <div className={l.isExpired ? 'text-rose-600 font-bold' : l.isExpiring ? 'text-amber-600 font-bold' : ''}>
                      Validade: {formatDate(l.expiryDate)}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-extrabold text-[#092344] dark:text-white whitespace-nowrap">
                    {formatNumber(l.currentQty)} <span className="text-[11px] font-normal text-slate-500">/ {formatNumber(l.originalQty)} {l.measureUnit}</span>
                  </td>
                  <td className="py-3 px-4">
                    {l.fdsUrl ? (
                      <a href={l.fdsUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-[#078DBB] hover:underline flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" /> FDS
                      </a>
                    ) : <span className="text-[11px] text-slate-400">Não anexada</span>}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      {!l.openedDate && can('reagents', 'edit') && (
                        <Button variant="secondary" size="xs" onClick={() => handleOpenBottle(l)}>Abrir</Button>
                      )}
                      {Number(l.currentQty) > 0 && can('reagents', 'move') && (
                        <Button
                          variant={l.isExpired ? 'danger' : 'ocean'}
                          size="xs"
                          onClick={() => {
                            setConsumeModal(l);
                            setConsumeQty(1);
                            setConsumeType(l.isExpired ? 'Baixa por vencimento' : 'Saída por consumo');
                            setConsumeJust('');
                          }}
                        >
                          {l.isExpired ? 'Descartar' : 'Baixar'}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={7}><EmptyState icon={FlaskConical} title="Nenhum lote encontrado" description="Cadastre novos lotes de reagentes para rastreabilidade FEFO." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Cadastro de Lote */}
      <Modal
        open={lotModal}
        onClose={() => setLotModal(false)}
        title="Novo Lote de Reagente"
        subtitle="Informe CAS, pureza, validade e condições de armazenamento para controle FEFO."
        size="xl"
        footer={
          <>
            <Button variant="secondary" onClick={() => setLotModal(false)}>Cancelar</Button>
            <Button variant="primary" icon={Save} onClick={handleSaveLot}>Registrar Lote</Button>
          </>
        }
      >
        <form onSubmit={handleSaveLot} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <Select label="Vincular a Reagente Existente (opcional)" className="sm:col-span-2" value={lotForm.materialId} onChange={(e) => {
            const mat = reagentMaterials.find((m) => m.id === e.target.value);
            setLotForm({ ...lotForm, materialId: e.target.value, commercialName: mat?.name || lotForm.commercialName, measureUnit: mat?.measureUnit || lotForm.measureUnit, manufacturer: mat?.manufacturer || lotForm.manufacturer, laboratory: mat?.laboratory || lotForm.laboratory, unitCost: mat?.unitCost || lotForm.unitCost });
          }}>
            <option value="">Criar novo item mestre automaticamente no Estoque Geral</option>
            {reagentMaterials.map((m) => <option key={m.id} value={m.id}>{m.code} — {m.name}</option>)}
          </Select>
          <Input label="Nº do Lote *" value={lotForm.lotNumber} onChange={(e) => setLotForm({ ...lotForm, lotNumber: e.target.value })} required />
          <Input label="Nome Químico *" value={lotForm.chemicalName} onChange={(e) => setLotForm({ ...lotForm, chemicalName: e.target.value })} />
          <Input label="Nome Comercial" value={lotForm.commercialName} onChange={(e) => setLotForm({ ...lotForm, commercialName: e.target.value })} />
          <Input label="Fórmula Química" placeholder="Ex: HNO3" value={lotForm.formula} onChange={(e) => setLotForm({ ...lotForm, formula: e.target.value })} />
          <Input label="Número CAS" placeholder="Ex: 7697-37-2" value={lotForm.casNumber} onChange={(e) => setLotForm({ ...lotForm, casNumber: e.target.value })} />
          <Input label="Grau de Pureza" placeholder="Ex: P.A. / HPLC / Suprapur" value={lotForm.purity} onChange={(e) => setLotForm({ ...lotForm, purity: e.target.value })} />
          <Input label="Concentração" placeholder="Ex: 65%" value={lotForm.concentration} onChange={(e) => setLotForm({ ...lotForm, concentration: e.target.value })} />
          <Input label="Massa Molecular (g/mol)" value={lotForm.molarMass} onChange={(e) => setLotForm({ ...lotForm, molarMass: e.target.value })} />
          <Input label="Fabricante" value={lotForm.manufacturer} onChange={(e) => setLotForm({ ...lotForm, manufacturer: e.target.value })} />
          <Input label="Nº Catálogo" value={lotForm.catalogNumber} onChange={(e) => setLotForm({ ...lotForm, catalogNumber: e.target.value })} />
          <Input label="Data Fabricação" type="date" value={lotForm.mfgDate} onChange={(e) => setLotForm({ ...lotForm, mfgDate: e.target.value })} />
          <Input label="Data Recebimento" type="date" value={lotForm.receivedDate} onChange={(e) => setLotForm({ ...lotForm, receivedDate: e.target.value })} />
          <Input label="Data de Validade *" type="date" value={lotForm.expiryDate} onChange={(e) => setLotForm({ ...lotForm, expiryDate: e.target.value })} required />
          <Input label="Quantidade Original" type="number" step="any" value={lotForm.originalQty} onChange={(e) => setLotForm({ ...lotForm, originalQty: e.target.value, currentQty: e.target.value })} />
          <Input label="Unidade (L, mL, g, kg, frasco)" value={lotForm.measureUnit} onChange={(e) => setLotForm({ ...lotForm, measureUnit: e.target.value })} />
          <Input label="Custo Unitário (R$)" type="number" step="0.01" value={lotForm.unitCost} onChange={(e) => setLotForm({ ...lotForm, unitCost: e.target.value })} />
          <Select label="Condição de Armazenamento" value={lotForm.storageCondition} onChange={(e) => setLotForm({ ...lotForm, storageCondition: e.target.value })}>
            <option value="Temperatura Ambiente (15-25°C)">Temperatura Ambiente (15-25°C)</option>
            <option value="Refrigerado (2-8°C)">Refrigerado (2-8°C)</option>
            <option value="Freezer (-20°C)">Freezer (-20°C)</option>
            <option value="Armário de Inflamáveis">Armário de Inflamáveis</option>
            <option value="Armário de Ácidos / Corrosivos">Armário de Ácidos / Corrosivos</option>
            <option value="Armário de Bases">Armário de Bases</option>
          </Select>
          <Input label="Local de Armazenamento" value={lotForm.storageLocation} onChange={(e) => setLotForm({ ...lotForm, storageLocation: e.target.value })} />
          <Select label="Laboratório" value={lotForm.laboratory} onChange={(e) => setLotForm({ ...lotForm, laboratory: e.target.value })}>
            {data.laboratories.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
          </Select>
          <Input label="Link / Referência FDS" placeholder="https://... ou cód. arquivo interno" value={lotForm.fdsUrl} onChange={(e) => setLotForm({ ...lotForm, fdsUrl: e.target.value })} />
          <Input label="Responsável Técnico" value={lotForm.technicalResponsible} onChange={(e) => setLotForm({ ...lotForm, technicalResponsible: e.target.value })} />
        </form>
      </Modal>

      {/* Modal Baixa de Lote */}
      <Modal
        open={!!consumeModal}
        onClose={() => setConsumeModal(null)}
        title={`Baixa de Lote: ${consumeModal?.lotNumber || ''}`}
        subtitle={`${consumeModal?.commercialName || consumeModal?.chemicalName} — Saldo: ${consumeModal?.currentQty} ${consumeModal?.measureUnit}`}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConsumeModal(null)}>Cancelar</Button>
            <Button variant={consumeModal?.isExpired ? 'danger' : 'primary'} onClick={handleConsumeSubmit}>Confirmar Baixa</Button>
          </>
        }
      >
        <div className="space-y-3">
          {consumeModal?.isExpired && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-700 dark:text-rose-300 font-semibold">
              Este lote está VENCIDO desde {formatDate(consumeModal.expiryDate)}. O consumo analítico está bloqueado; apenas baixa por vencimento ou descarte é permitida.
            </div>
          )}
          <Select label="Operação" value={consumeType} onChange={(e) => setConsumeType(e.target.value)}>
            {!consumeModal?.isExpired && <option value="Saída por consumo">Saída por consumo analítico</option>}
            <option value="Baixa por vencimento">Baixa por vencimento</option>
            <option value="Saída por descarte">Saída por descarte químico</option>
          </Select>
          <Input label="Quantidade" type="number" step="any" min="0.001" max={consumeModal?.currentQty} value={consumeQty} onChange={(e) => setConsumeQty(e.target.value)} />
          <Textarea label="Justificativa / Ensaio / Destinação" value={consumeJust} onChange={(e) => setConsumeJust(e.target.value)} />
        </div>
      </Modal>
    </div>
  );
};

// =============================================================================
// 10. MÓDULO: CONTROLE DE EPIs (CADASTRO + ENTREGA + TERMO IMPRESSO)
// =============================================================================
const EPIsView = () => {
  const { data, userProfile, can, logAudit, toast, registerMovement } = useOceanus();
  const [tab, setTab] = useState('catalog');
  const [epiModal, setEpiModal] = useState(false);
  const [deliverModal, setDeliverModal] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [searchEmp, setSearchEmp] = useState('');

  const epis = useMemo(() => data.materials.filter((m) => m.category === 'EPIs'), [data.materials]);
  const [epiForm, setEpiForm] = useState({ code: '', name: '', manufacturer: '', caNumber: '', caValidity: '', model: '', size: 'Único', currentQty: 0, minQty: 5, acquisitionDate: todayISO(), supplier: '', location: 'Almoxarifado EPI', unitCost: 0 });
  const [delForm, setDelForm] = useState({ employeeName: '', employeeCode: '', department: '', materialId: '', quantity: 1, size: 'M', deliveryDate: todayISO(), replaceDate: '', termAccepted: true });

  const handleSaveEpi = async (e) => {
    e.preventDefault();
    if (!epiForm.name.trim()) return toast('Informe o nome do EPI.', 'error');
    try {
      const payload = {
        ...epiForm,
        code: (epiForm.code || genCode('EPI')).toUpperCase(),
        category: 'EPIs',
        measureUnit: 'un',
        currentQty: Number(epiForm.currentQty) || 0,
        minQty: Number(epiForm.minQty) || 0,
        maxQty: 100,
        safetyQty: 2,
        unitCost: Number(epiForm.unitCost) || 0,
        unit: 'Matriz',
        laboratory: 'Almoxarifado Central',
        status: 'Ativo',
        createdAt: todayISO(),
        isDemo: false
      };
      await addDoc(getPublicCol(COLLECTIONS.MATERIALS), payload);
      await logAudit('Cadastro', 'epis', `${payload.code} - ${payload.name}`, null, payload);
      setEpiModal(false);
      toast('EPI cadastrado com sucesso!');
    } catch (err) {
      toast('Erro ao cadastrar EPI: ' + err.message, 'error');
    }
  };

  const handleDeliver = async (e) => {
    e.preventDefault();
    const epi = epis.find((x) => x.id === delForm.materialId);
    if (!epi) return toast('Selecione um EPI.', 'error');
    if (!delForm.employeeName.trim()) return toast('Informe o colaborador.', 'error');
    try {
      await registerMovement({
        materialId: epi.id,
        type: 'Entrega de EPI',
        quantity: Number(delForm.quantity),
        origin: epi.location || 'Almoxarifado EPI',
        destination: `${delForm.employeeName} (${delForm.department || 'Setor'})`,
        laboratory: delForm.department || 'Almoxarifado Central',
        justification: `Entrega de EPI CA ${epi.caNumber || 'N/A'} para ${delForm.employeeName}`,
        documentRef: delForm.employeeCode || 'TERMO-EPI'
      });
      const rec = {
        ...delForm,
        epiName: epi.name,
        caNumber: epi.caNumber,
        responsible: userProfile?.name || 'Usuário',
        createdAt: new Date().toISOString(),
        isDemo: false
      };
      await addDoc(getPublicCol(COLLECTIONS.EPI_DELIVERIES), rec);
      await logAudit('Cadastro', 'epis', `Entrega EPI ${epi.name} → ${delForm.employeeName}`, null, rec);
      setDeliverModal(false);
      setReceipt(rec);
      toast('Entrega registrada e estoque baixado automaticamente!');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const filteredDeliveries = useMemo(() => {
    const q = searchEmp.toLowerCase();
    return data.epiDeliveries
      .filter((d) => !q || `${d.employeeName} ${d.employeeCode} ${d.department} ${d.epiName}`.toLowerCase().includes(q))
      .sort((a, b) => (b.deliveryDate || '').localeCompare(a.deliveryDate || ''));
  }, [data.epiDeliveries, searchEmp]);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Controle de EPIs"
        subtitle="Gestão de Certificados de Aprovação (CA), estoque de segurança e registro de entregas por colaborador."
        actions={
          <>
            {can('epis', 'move') && <Button variant="ocean" size="sm" icon={UserCheck} onClick={() => setDeliverModal(true)}>Registrar Entrega</Button>}
            {can('epis', 'create') && <Button variant="primary" size="sm" icon={Plus} onClick={() => { setEpiForm({ ...epiForm, code: genCode('EPI') }); setEpiModal(true); }}>Cadastrar EPI</Button>}
          </>
        }
      />

      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
        <Button variant={tab === 'catalog' ? 'primary' : 'ghost'} size="sm" onClick={() => setTab('catalog')}>Estoque de EPIs ({epis.length})</Button>
        <Button variant={tab === 'deliveries' ? 'primary' : 'ghost'} size="sm" onClick={() => setTab('deliveries')}>Histórico de Entregas ({data.epiDeliveries.length})</Button>
      </div>

      {tab === 'catalog' ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[820px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Código / EPI</th>
                  <th className="py-3 px-4">CA / Validade CA</th>
                  <th className="py-3 px-4">Modelo / Tamanho</th>
                  <th className="py-3 px-4 text-right">Disponível</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {epis.length > 0 ? epis.map((e) => {
                  const caDays = daysUntil(e.caValidity);
                  const caExpiring = caDays !== null && caDays <= (Number(data.settings?.caAlertDays) || 45);
                  return (
                    <tr key={e.id}>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#092344] dark:text-white flex items-center gap-2">{e.name} <DemoTag isDemo={e.isDemo} /></div>
                        <div className="text-[11px] text-slate-500">{e.code} • {e.manufacturer || '—'}</div>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <div className="font-mono font-bold">{e.caNumber || 'N/A'}</div>
                        <div className={caExpiring ? 'text-amber-600 font-bold' : 'text-slate-500'}>
                          Val: {formatDate(e.caValidity)} {caDays !== null && caDays < 0 ? '(VENCIDO)' : ''}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-xs">{e.model || '—'} • Tam: {e.size || 'Único'}</td>
                      <td className="py-3 px-4 text-right font-extrabold">{formatNumber(e.currentQty)}</td>
                      <td className="py-3 px-4"><StockStatusBadge item={e} /></td>
                    </tr>
                  );
                }) : <tr><td colSpan={5}><EmptyState icon={ShieldCheck} title="Nenhum EPI cadastrado" description="Cadastre luvas, óculos, jalecos, máscaras PFF2 e outros EPIs." /></td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2 justify-between">
            <Input className="sm:max-w-sm" placeholder="Buscar por colaborador, matrícula ou setor..." value={searchEmp} onChange={(e) => setSearchEmp(e.target.value)} />
            <Button variant="secondary" size="sm" icon={FileSpreadsheet} onClick={() => exportToCSV('entregas_epi', ['Colaborador', 'Matrícula', 'Setor', 'EPI', 'CA', 'Qtd', 'Tamanho', 'Data Entrega', 'Substituição'], filteredDeliveries.map((d) => [d.employeeName, d.employeeCode, d.department, d.epiName, d.caNumber, d.quantity, d.size, d.deliveryDate, d.replaceDate]))}>
              Exportar Entregas
            </Button>
          </div>
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[780px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4">Colaborador</th>
                    <th className="py-3 px-4">EPI / CA</th>
                    <th className="py-3 px-4 text-right">Qtd / Tam</th>
                    <th className="py-3 px-4">Entrega / Próx. Troca</th>
                    <th className="py-3 px-4 text-right">Termo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {filteredDeliveries.length > 0 ? filteredDeliveries.map((d) => (
                    <tr key={d.id}>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#092344] dark:text-white">{d.employeeName}</div>
                        <div className="text-[11px] text-slate-500">Mat: {d.employeeCode || '—'} • {d.department}</div>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <div className="font-medium">{d.epiName}</div>
                        <div className="text-slate-500">CA: {d.caNumber || 'N/A'}</div>
                      </td>
                      <td className="py-3 px-4 text-right text-xs font-bold">{d.quantity} ({d.size})</td>
                      <td className="py-3 px-4 text-xs">{formatDate(d.deliveryDate)} • Troca: {formatDate(d.replaceDate)}</td>
                      <td className="py-3 px-4 text-right">
                        <Button variant="ghost" size="xs" icon={Printer} onClick={() => setReceipt(d)}>Ver Termo</Button>
                      </td>
                    </tr>
                  )) : <tr><td colSpan={5}><EmptyState icon={UserCheck} title="Sem entregas registradas" /></td></tr>}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Modais */}
      <Modal open={epiModal} onClose={() => setEpiModal(false)} title="Cadastrar EPI" size="lg" footer={<><Button variant="secondary" onClick={() => setEpiModal(false)}>Cancelar</Button><Button variant="primary" onClick={handleSaveEpi}>Salvar EPI</Button></>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Código" value={epiForm.code} onChange={(e) => setEpiForm({ ...epiForm, code: e.target.value })} />
          <Input label="Nome do EPI *" value={epiForm.name} onChange={(e) => setEpiForm({ ...epiForm, name: e.target.value })} />
          <Input label="Fabricante" value={epiForm.manufacturer} onChange={(e) => setEpiForm({ ...epiForm, manufacturer: e.target.value })} />
          <Input label="Nº CA (Certificado de Aprovação)" value={epiForm.caNumber} onChange={(e) => setEpiForm({ ...epiForm, caNumber: e.target.value })} />
          <Input label="Validade do CA" type="date" value={epiForm.caValidity} onChange={(e) => setEpiForm({ ...epiForm, caValidity: e.target.value })} />
          <Input label="Modelo" value={epiForm.model} onChange={(e) => setEpiForm({ ...epiForm, model: e.target.value })} />
          <Input label="Tamanho" value={epiForm.size} onChange={(e) => setEpiForm({ ...epiForm, size: e.target.value })} />
          <Input label="Qtd Inicial" type="number" value={epiForm.currentQty} onChange={(e) => setEpiForm({ ...epiForm, currentQty: e.target.value })} />
          <Input label="Estoque Mínimo" type="number" value={epiForm.minQty} onChange={(e) => setEpiForm({ ...epiForm, minQty: e.target.value })} />
          <Input label="Custo Unitário (R$)" type="number" step="0.01" value={epiForm.unitCost} onChange={(e) => setEpiForm({ ...epiForm, unitCost: e.target.value })} />
          <Input label="Fornecedor" value={epiForm.supplier} onChange={(e) => setEpiForm({ ...epiForm, supplier: e.target.value })} />
          <Input label="Localização" value={epiForm.location} onChange={(e) => setEpiForm({ ...epiForm, location: e.target.value })} />
        </div>
      </Modal>

      <Modal open={deliverModal} onClose={() => setDeliverModal(false)} title="Registrar Entrega de EPI" size="md" footer={<><Button variant="secondary" onClick={() => setDeliverModal(false)}>Cancelar</Button><Button variant="ocean" onClick={handleDeliver}>Registrar e Baixar Estoque</Button></>}>
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Colaborador *" value={delForm.employeeName} onChange={(e) => setDelForm({ ...delForm, employeeName: e.target.value })} />
            <Input label="Matrícula / ID" value={delForm.employeeCode} onChange={(e) => setDelForm({ ...delForm, employeeCode: e.target.value })} />
          </div>
          <Select label="Setor / Laboratório" value={delForm.department} onChange={(e) => setDelForm({ ...delForm, department: e.target.value })}>
            <option value="">Selecione...</option>
            {data.laboratories.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
            <option value="Logística / Campo">Logística / Campo</option>
            <option value="Administrativo">Administrativo</option>
          </Select>
          <Select label="EPI Entregue *" value={delForm.materialId} onChange={(e) => setDelForm({ ...delForm, materialId: e.target.value })}>
            <option value="">Selecione o EPI...</option>
            {epis.map((ep) => <option key={ep.id} value={ep.id}>{ep.name} (CA: {ep.caNumber || 'N/A'}) — Saldo: {ep.currentQty}</option>)}
          </Select>
          <div className="grid grid-cols-3 gap-3">
            <Input label="Quantidade" type="number" min="1" value={delForm.quantity} onChange={(e) => setDelForm({ ...delForm, quantity: e.target.value })} />
            <Input label="Tamanho" value={delForm.size} onChange={(e) => setDelForm({ ...delForm, size: e.target.value })} />
            <Input label="Data Entrega" type="date" value={delForm.deliveryDate} onChange={(e) => setDelForm({ ...delForm, deliveryDate: e.target.value })} />
          </div>
          <Input label="Previsão de Substituição" type="date" value={delForm.replaceDate} onChange={(e) => setDelForm({ ...delForm, replaceDate: e.target.value })} />
          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={delForm.termAccepted} onChange={(e) => setDelForm({ ...delForm, termAccepted: e.target.checked })} className="rounded" />
            Colaborador ciente do Termo de Recebimento e uso obrigatório conforme NR-06.
          </label>
        </div>
      </Modal>

      <Modal open={!!receipt} onClose={() => setReceipt(null)} title="Termo de Recebimento de EPI" size="md" footer={<><Button variant="secondary" onClick={() => setReceipt(null)}>Fechar</Button><Button variant="primary" icon={Printer} onClick={() => window.print()}>Imprimir</Button></>}>
        {receipt && (
          <div className="p-4 border border-slate-300 rounded-xl space-y-4 text-xs text-slate-800 bg-white">
            <div className="flex items-center justify-between border-b pb-3"><OceanusLogo /><span className="font-bold text-slate-500">NR-06 • Ficha de EPI</span></div>
            <p className="leading-relaxed">Declaro que recebi do <strong>Centro de Biologia Experimental Oceanus</strong> o equipamento de proteção individual abaixo discriminado, em perfeitas condições de uso, comprometendo-me a utilizá-lo corretamente durante minhas atividades.</p>
            <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-lg">
              <div><strong>Colaborador:</strong> {receipt.employeeName}</div>
              <div><strong>Matrícula:</strong> {receipt.employeeCode || '—'}</div>
              <div><strong>Setor:</strong> {receipt.department || '—'}</div>
              <div><strong>Data Entrega:</strong> {formatDate(receipt.deliveryDate)}</div>
              <div><strong>EPI:</strong> {receipt.epiName}</div>
              <div><strong>CA:</strong> {receipt.caNumber || 'N/A'}</div>
              <div><strong>Qtd / Tamanho:</strong> {receipt.quantity} ({receipt.size})</div>
              <div><strong>Próx. Troca:</strong> {formatDate(receipt.replaceDate)}</div>
            </div>
            <div className="grid grid-cols-2 gap-8 pt-6 text-center">
              <div className="border-t border-slate-400 pt-1">Assinatura do Colaborador</div>
              <div className="border-t border-slate-400 pt-1">Responsável: {receipt.responsible}</div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// =============================================================================
// 11. MÓDULO: FRASCARIAS E KITS DE COLETA (MONTAGEM / DESMONTAGEM AUTOMÁTICA)
// =============================================================================
const SamplingKitsView = () => {
  const { data, userProfile, can, logAudit, toast } = useOceanus();
  const [tab, setTab] = useState('kits');
  const [containerModal, setContainerModal] = useState(false);
  const [kitModal, setKitModal] = useState(false);

  const [cForm, setCForm] = useState({ type: '', material: 'Polietileno (PEAD)', volume: '1000 mL', color: 'Âmbar', cap: 'Rosca com batoque', preservative: 'Sem preservante', matrix: 'Água superficial', parameters: '', currentQty: 0, minQty: 20, storage: 'Área limpa e seca', expiryDate: '' });
  const [kForm, setKForm] = useState({ name: '', matrix: 'Água superficial', routeRef: '', description: '', components: [] });
  const [compSelect, setCompSelect] = useState({ containerId: '', qty: 1 });

  const handleSaveContainer = async (e) => {
    e.preventDefault();
    if (!cForm.type.trim()) return toast('Informe o tipo de frasco.', 'error');
    try {
      const payload = { ...cForm, code: genCode('FRS'), currentQty: Number(cForm.currentQty) || 0, minQty: Number(cForm.minQty) || 0, isDemo: false, createdAt: todayISO() };
      await addDoc(getPublicCol(COLLECTIONS.CONTAINERS), payload);
      await logAudit('Cadastro', 'sampling_kits', `Frasco ${payload.type} (${payload.volume})`, null, payload);
      setContainerModal(false);
      toast('Frascaria cadastrada!');
    } catch (err) {
      toast('Erro: ' + err.message, 'error');
    }
  };

  const addCompToForm = () => {
    const c = data.containers.find((x) => x.id === compSelect.containerId);
    if (!c) return;
    setKForm((prev) => ({
      ...prev,
      components: [...prev.components.filter((x) => x.containerId !== c.id), { containerId: c.id, name: `${c.type} ${c.volume} (${c.color})`, qty: Number(compSelect.qty) || 1 }]
    }));
    setCompSelect({ containerId: '', qty: 1 });
  };

  const handleSaveKit = async (e) => {
    e.preventDefault();
    if (!kForm.name.trim() || kForm.components.length === 0) return toast('Informe o nome e ao menos 1 componente.', 'error');
    try {
      const payload = { ...kForm, code: genCode('KIT'), readyQty: 0, isDemo: false, createdAt: todayISO() };
      await addDoc(getPublicCol(COLLECTIONS.KITS), payload);
      await logAudit('Cadastro', 'sampling_kits', `Modelo de kit: ${payload.name}`, null, payload);
      setKitModal(false);
      setKForm({ name: '', matrix: 'Água superficial', routeRef: '', description: '', components: [] });
      toast('Modelo de kit criado!');
    } catch (err) {
      toast('Erro: ' + err.message, 'error');
    }
  };

  // Montagem atômica: verifica faltantes, baixa frascarias e incrementa kits prontos
  const handleAssembleKit = async (kit, delta = 1) => {
    try {
      await runTransaction(db, async (tx) => {
        const kitRef = getPublicDoc(COLLECTIONS.KITS, kit.id);
        const kitSnap = await tx.get(kitRef);
        if (!kitSnap.exists()) throw new Error('Kit não encontrado.');
        const currentReady = Number(kitSnap.data().readyQty) || 0;
        if (delta < 0 && currentReady < Math.abs(delta)) throw new Error('Não há kits montados suficientes para desmontar.');

        const compSnaps = [];
        for (const comp of kit.components || []) {
          const cRef = getPublicDoc(COLLECTIONS.CONTAINERS, comp.containerId);
          const cSnap = await tx.get(cRef);
          if (!cSnap.exists()) throw new Error(`Componente "${comp.name}" não localizado.`);
          const cCur = Number(cSnap.data().currentQty) || 0;
          const needed = (Number(comp.qty) || 1) * delta;
          if (delta > 0 && cCur < needed) {
            throw new Error(`Falta "${comp.name}": necessário ${needed}, disponível ${cCur}.`);
          }
          compSnaps.push({ ref: cRef, newQty: cCur - needed });
        }

        compSnaps.forEach(({ ref, newQty }) => tx.update(ref, { currentQty: newQty }));
        tx.update(kitRef, { readyQty: currentReady + delta });
      });

      await addDoc(getPublicCol(COLLECTIONS.MOVEMENTS), {
        code: genCode('MOV'),
        materialName: kit.name,
        materialCode: kit.code,
        quantity: Math.abs(delta),
        measureUnit: 'kit',
        type: delta > 0 ? 'Montagem de kit' : 'Desmontagem de kit',
        origin: delta > 0 ? 'Frascarias' : 'Kits Prontos',
        destination: delta > 0 ? 'Kits Prontos' : 'Frascarias',
        laboratory: 'Logística / Campo',
        responsible: userProfile?.name || 'Usuário',
        timestamp: new Date().toISOString(),
        justification: `${delta > 0 ? 'Montagem' : 'Desmontagem'} automática com baixa/retorno de componentes`,
        documentRef: kit.code,
        isDemo: false
      });

      await logAudit('Edição', 'sampling_kits', `${delta > 0 ? 'Montagem' : 'Desmontagem'} de ${kit.name}`, { readyQty: kit.readyQty }, { readyQty: (Number(kit.readyQty) || 0) + delta });
      toast(delta > 0 ? 'Kit montado e componentes baixados automaticamente!' : 'Kit desmontado e componentes retornados!');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Frascarias e Kits de Coleta"
        subtitle="Controle de recipientes, preservantes e montagem configurável de kits por matriz e roteiro."
        actions={
          <>
            {can('sampling_kits', 'create') && (
              <>
                <Button variant="secondary" size="sm" icon={Plus} onClick={() => setContainerModal(true)}>Nova Frascaria</Button>
                <Button variant="primary" size="sm" icon={Boxes} onClick={() => setKitModal(true)}>Novo Modelo de Kit</Button>
              </>
            )}
          </>
        }
      />

      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
        <Button variant={tab === 'kits' ? 'primary' : 'ghost'} size="sm" onClick={() => setTab('kits')}>Kits Configuráveis ({data.kits.length})</Button>
        <Button variant={tab === 'containers' ? 'primary' : 'ghost'} size="sm" onClick={() => setTab('containers')}>Frascarias & Recipientes ({data.containers.length})</Button>
      </div>

      {tab === 'kits' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {data.kits.length > 0 ? data.kits.map((kit) => {
            const missing = (kit.components || []).filter((comp) => {
              const c = data.containers.find((x) => x.id === comp.containerId);
              return !c || (Number(c.currentQty) || 0) < (Number(comp.qty) || 1);
            });
            return (
              <Card key={kit.id} className="p-4 flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2"><span className="font-mono text-xs text-[#078DBB] font-bold">{kit.code}</span><DemoTag isDemo={kit.isDemo} /></div>
                      <h3 className="font-bold text-base text-[#092344] dark:text-white mt-0.5">{kit.name}</h3>
                      <p className="text-xs text-slate-500">Matriz: {kit.matrix} {kit.routeRef ? `• Roteiro: ${kit.routeRef}` : ''}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-extrabold text-[#075B91] dark:text-[#55C7E8]">{kit.readyQty || 0}</span>
                      <p className="text-[10px] uppercase font-bold text-slate-400">Prontos</p>
                    </div>
                  </div>
                  <div className="mt-3 space-y-1.5">
                    {(kit.components || []).map((comp, i) => {
                      const c = data.containers.find((x) => x.id === comp.containerId);
                      const ok = c && (Number(c.currentQty) || 0) >= comp.qty;
                      return (
                        <div key={i} className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-50 dark:bg-[#091526]">
                          <span className="text-slate-700 dark:text-slate-200">{comp.qty}× {comp.name}</span>
                          <Badge variant={ok ? 'emerald' : 'red'}>Disp: {c?.currentQty || 0}</Badge>
                        </div>
                      );
                    })}
                  </div>
                  {missing.length > 0 && (
                    <p className="text-[11px] text-red-600 font-semibold mt-2 flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> Faltam componentes para montar novo kit.</p>
                  )}
                </div>
                {can('sampling_kits', 'move') && (
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <Button variant="ocean" size="sm" icon={PackagePlus} disabled={missing.length > 0} onClick={() => handleAssembleKit(kit, 1)}>Montar +1 Kit</Button>
                    <Button variant="secondary" size="sm" icon={PackageMinus} disabled={(kit.readyQty || 0) <= 0} onClick={() => handleAssembleKit(kit, -1)}>Desmontar -1</Button>
                  </div>
                )}
              </Card>
            );
          }) : <Card className="lg:col-span-2"><EmptyState icon={Boxes} title="Nenhum modelo de kit configurado" description="Cadastre frascarias primeiro e crie receitas configuráveis por matriz ambiental." /></Card>}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[820px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Frasco / Material</th>
                  <th className="py-3 px-4">Volume / Cor / Tampa</th>
                  <th className="py-3 px-4">Preservante / Matriz</th>
                  <th className="py-3 px-4 text-right">Disponível / Mín</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {data.containers.length > 0 ? data.containers.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#092344] dark:text-white flex items-center gap-2">{c.type} <DemoTag isDemo={c.isDemo} /></div>
                      <div className="text-[11px] text-slate-500">{c.code} • {c.material}</div>
                    </td>
                    <td className="py-3 px-4 text-xs">{c.volume} • {c.color} • {c.cap}</td>
                    <td className="py-3 px-4 text-xs"><div>{c.preservative}</div><div className="text-slate-500">{c.matrix} {c.parameters ? `• ${c.parameters}` : ''}</div></td>
                    <td className="py-3 px-4 text-right font-bold">{c.currentQty} <span className="text-xs font-normal text-slate-400">/ {c.minQty}</span></td>
                    <td className="py-3 px-4"><StockStatusBadge item={{ ...c, maxQty: 9999, safetyQty: 5 }} /></td>
                  </tr>
                )) : <tr><td colSpan={5}><EmptyState icon={Droplets} title="Nenhuma frascaria cadastrada" /></td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal Nova Frascaria */}
      <Modal open={containerModal} onClose={() => setContainerModal(false)} title="Cadastrar Frascaria / Recipiente" size="lg" footer={<><Button variant="secondary" onClick={() => setContainerModal(false)}>Cancelar</Button><Button variant="primary" onClick={handleSaveContainer}>Salvar Frascaria</Button></>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Tipo de Frasco *" placeholder="Ex: Frasco Estéril Microbiologia" value={cForm.type} onChange={(e) => setCForm({ ...cForm, type: e.target.value })} />
          <Input label="Material de Fabricação" value={cForm.material} onChange={(e) => setCForm({ ...cForm, material: e.target.value })} />
          <Input label="Volume" value={cForm.volume} onChange={(e) => setCForm({ ...cForm, volume: e.target.value })} />
          <Input label="Cor" value={cForm.color} onChange={(e) => setCForm({ ...cForm, color: e.target.value })} />
          <Input label="Tampa" value={cForm.cap} onChange={(e) => setCForm({ ...cForm, cap: e.target.value })} />
          <Input label="Preservante" value={cForm.preservative} onChange={(e) => setCForm({ ...cForm, preservative: e.target.value })} />
          <Input label="Matriz de Aplicação" value={cForm.matrix} onChange={(e) => setCForm({ ...cForm, matrix: e.target.value })} />
          <Input label="Parâmetros Associados" placeholder="Ex: Metais, DBO, HPA" value={cForm.parameters} onChange={(e) => setCForm({ ...cForm, parameters: e.target.value })} />
          <Input label="Qtd. Disponível" type="number" value={cForm.currentQty} onChange={(e) => setCForm({ ...cForm, currentQty: e.target.value })} />
          <Input label="Qtd. Mínima" type="number" value={cForm.minQty} onChange={(e) => setCForm({ ...cForm, minQty: e.target.value })} />
          <Input label="Armazenamento" value={cForm.storage} onChange={(e) => setCForm({ ...cForm, storage: e.target.value })} />
          <Input label="Validade (quando aplicável)" type="date" value={cForm.expiryDate} onChange={(e) => setCForm({ ...cForm, expiryDate: e.target.value })} />
        </div>
      </Modal>

      {/* Modal Novo Modelo de Kit */}
      <Modal open={kitModal} onClose={() => setKitModal(false)} title="Criar Modelo de Kit de Coleta" size="lg" footer={<><Button variant="secondary" onClick={() => setKitModal(false)}>Cancelar</Button><Button variant="primary" onClick={handleSaveKit}>Salvar Kit</Button></>}>
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input label="Nome do Kit *" placeholder="Ex: Kit Coleta Água Superficial Completo" value={kForm.name} onChange={(e) => setKForm({ ...kForm, name: e.target.value })} />
            <Input label="Matriz Ambiental" value={kForm.matrix} onChange={(e) => setKForm({ ...kForm, matrix: e.target.value })} />
            <Input label="Roteiro de Coleta (opcional)" value={kForm.routeRef} onChange={(e) => setKForm({ ...kForm, routeRef: e.target.value })} />
            <Input label="Descrição" value={kForm.description} onChange={(e) => setKForm({ ...kForm, description: e.target.value })} />
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#091526] border border-slate-200 dark:border-slate-700 space-y-2">
            <p className="text-xs font-bold text-[#092344] dark:text-white">Adicionar Componentes ao Kit</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <Select className="flex-1" value={compSelect.containerId} onChange={(e) => setCompSelect({ ...compSelect, containerId: e.target.value })}>
                <option value="">Selecione a frascaria...</option>
                {data.containers.map((c) => <option key={c.id} value={c.id}>{c.type} — {c.volume} ({c.preservative}) [Disp: {c.currentQty}]</option>)}
              </Select>
              <Input type="number" min="1" className="sm:w-24" value={compSelect.qty} onChange={(e) => setCompSelect({ ...compSelect, qty: e.target.value })} />
              <Button variant="ocean" size="sm" onClick={addCompToForm}>Adicionar</Button>
            </div>
            <div className="space-y-1 pt-2">
              {kForm.components.map((cp, i) => (
                <div key={i} className="flex items-center justify-between text-xs bg-white dark:bg-[#0D1E33] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
                  <span><strong>{cp.qty}×</strong> {cp.name}</span>
                  <button onClick={() => setKForm({ ...kForm, components: kForm.components.filter((_, idx) => idx !== i) })} className="text-red-500 hover:underline">Remover</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// =============================================================================
// 12. MÓDULO: SOLICITAÇÕES (FLUXO COMPLETO LABFLOW + BAIXA AUTOMÁTICA FEFO)
// =============================================================================
const RequestsView = ({ presetFilter = {} }) => {
  const { data, userProfile, currentUser, can, logAudit, toast, registerMovement } = useOceanus();
  const [statusFilter, setStatusFilter] = useState(presetFilter.status || '');
  const [search, setSearch] = useState('');
  const [createModal, setCreateModal] = useState(false);
  const [detailModal, setDetailModal] = useState(null);
  const [selectedLots, setSelectedLots] = useState({});
  const [reviewNote, setReviewNote] = useState('');

  const [reqForm, setReqForm] = useState({
    laboratory: userProfile?.laboratory || data.laboratories[0]?.name || 'Físico-Química',
    unit: 'Matriz', priority: 'Normal', justification: '', notes: '',
    items: []
  });
  const [itemPick, setItemPick] = useState({ materialId: '', qty: 1 });

  const addReqItem = () => {
    const m = data.materials.find((x) => x.id === itemPick.materialId);
    if (!m) return;
    setReqForm((prev) => ({
      ...prev,
      items: [
        ...prev.items.filter((i) => i.materialId !== m.id),
        { materialId: m.id, code: m.code, name: m.name, category: m.category, measureUnit: m.measureUnit, requestedQty: Number(itemPick.qty) || 1, fulfilledQty: 0, availableAtReq: Number(m.currentQty) || 0 }
      ]
    }));
    setItemPick({ materialId: '', qty: 1 });
  };

  const handleSubmitReq = async (isDraft = false) => {
    if (reqForm.items.length === 0) return toast('Adicione pelo menos um material à solicitação.', 'error');
    try {
      const payload = {
        code: genCode('SOL'),
        requesterName: userProfile?.name || 'Colaborador',
        requesterId: currentUser?.uid,
        sector: userProfile?.department || reqForm.laboratory,
        laboratory: reqForm.laboratory,
        unit: reqForm.unit,
        priority: reqForm.priority,
        justification: reqForm.justification,
        notes: reqForm.notes,
        items: reqForm.items,
        status: isDraft ? 'Rascunho' : 'Pendente',
        date: todayISO(),
        createdAt: new Date().toISOString(),
        timeline: [{ date: new Date().toISOString(), actor: userProfile?.name || 'Colaborador', status: isDraft ? 'Rascunho' : 'Pendente', note: 'Solicitação criada.' }],
        isDemo: false
      };
      await addDoc(getPublicCol(COLLECTIONS.REQUESTS), payload);
      await logAudit('Cadastro', 'requests', `${payload.code} (${payload.status})`, null, payload);
      setCreateModal(false);
      setReqForm({ laboratory: userProfile?.laboratory || data.laboratories[0]?.name || '', unit: 'Matriz', priority: 'Normal', justification: '', notes: '', items: [] });
      toast(isDraft ? 'Rascunho salvo.' : 'Solicitação enviada ao almoxarifado!');
    } catch (err) {
      toast('Erro ao criar solicitação: ' + err.message, 'error');
    }
  };

  const updateReqStatus = async (req, newStatus, extraNote = '') => {
    try {
      const newTimeline = [...(req.timeline || []), { date: new Date().toISOString(), actor: userProfile?.name || 'Gestor', status: newStatus, note: extraNote || `Status alterado para ${newStatus}` }];
      await updateDoc(getPublicDoc(COLLECTIONS.REQUESTS, req.id), { status: newStatus, timeline: newTimeline, updatedAt: new Date().toISOString() });
      await logAudit(newStatus === 'Recusada' ? 'Rejeição' : 'Aprovação', 'requests', `${req.code} → ${newStatus}`, { status: req.status }, { status: newStatus, note: extraNote });
      setDetailModal(null);
      toast(`Solicitação ${req.code}: ${newStatus}`);
    } catch (err) {
      toast('Erro ao atualizar: ' + err.message, 'error');
    }
  };

  // Atender solicitação com baixa real e validação obrigatória de lote FEFO para reagentes
  const handleFulfill = async (req, partial = false) => {
    try {
      for (const it of req.items || []) {
        if (it.category === 'Reagentes' && !selectedLots[it.materialId]) {
          throw new Error(`Selecione o lote FEFO para o reagente "${it.name}" antes de atender.`);
        }
      }
      const updatedItems = [];
      for (const it of req.items || []) {
        const mat = data.materials.find((m) => m.id === it.materialId);
        const avail = Number(mat?.currentQty) || 0;
        const qtyToTake = partial ? Math.min(avail, it.requestedQty) : it.requestedQty;
        if (qtyToTake > 0) {
          await registerMovement({
            materialId: it.materialId,
            lotId: selectedLots[it.materialId] || null,
            type: 'Saída por solicitação',
            quantity: qtyToTake,
            origin: mat?.location || 'Almoxarifado',
            destination: req.laboratory,
            laboratory: req.laboratory,
            justification: `Atendimento ${req.code} — Solicitante: ${req.requesterName}`,
            documentRef: req.code
          });
        }
        updatedItems.push({ ...it, fulfilledQty: (Number(it.fulfilledQty) || 0) + qtyToTake });
      }
      const allDone = updatedItems.every((i) => i.fulfilledQty >= i.requestedQty);
      const nextStatus = allDone ? 'Atendida' : 'Parcialmente atendida';
      const newTimeline = [...(req.timeline || []), { date: new Date().toISOString(), actor: userProfile?.name || 'Almoxarifado', status: nextStatus, note: reviewNote || `Atendimento registrado (${nextStatus}).` }];
      await updateDoc(getPublicDoc(COLLECTIONS.REQUESTS, req.id), { items: updatedItems, status: nextStatus, timeline: newTimeline, updatedAt: new Date().toISOString() });
      await logAudit('Aprovação', 'requests', `Atendimento ${req.code} (${nextStatus})`, { status: req.status }, { status: nextStatus, updatedItems });
      setDetailModal(null);
      setSelectedLots({});
      setReviewNote('');
      toast(`Solicitação ${req.code} ${nextStatus.toLowerCase()} e estoque atualizado!`);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const filtered = useMemo(() => {
    const isTechOnly = userProfile?.role === 'Técnico';
    return data.requests.filter((r) => {
      if (isTechOnly && r.requesterId && r.requesterId !== currentUser?.uid) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      const q = search.toLowerCase();
      if (q && !(`${r.code} ${r.requesterName} ${r.laboratory}`.toLowerCase().includes(q))) return false;
      return true;
    }).sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
  }, [data.requests, statusFilter, search, userProfile, currentUser]);

  const statusColor = (st) => ({
    Rascunho: 'slate', Pendente: 'amber', 'Em análise': 'blue', Aprovada: 'indigo',
    'Parcialmente atendida': 'purple', Atendida: 'emerald', Recusada: 'red',
    Cancelada: 'slate', 'Aguardando reposição': 'rose'
  }[st] || 'slate');

  return (
    <div className="space-y-4">
      <PageHeader
        title="Solicitações de Materiais"
        subtitle="Fluxo operacional integrado ao estoque, com verificação de disponibilidade e rastreabilidade."
        actions={can('requests', 'create') && <Button variant="primary" size="sm" icon={Plus} onClick={() => setCreateModal(true)}>Nova Solicitação</Button>}
      />

      <Card className="p-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input label="Pesquisar" placeholder="Código, solicitante ou laboratório..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Todos os status</option>
            {['Rascunho', 'Pendente', 'Em análise', 'Aprovada', 'Parcialmente atendida', 'Atendida', 'Recusada', 'Cancelada', 'Aguardando reposição'].map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <div className="flex items-end">
            <Button variant="secondary" size="sm" className="w-full" onClick={() => { setSearch(''); setStatusFilter(''); }}>Limpar Filtros</Button>
          </div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[820px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Código / Data</th>
                <th className="py-3 px-4">Solicitante / Lab</th>
                <th className="py-3 px-4">Itens</th>
                <th className="py-3 px-4">Prioridade</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filtered.length > 0 ? filtered.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-3 px-4">
                    <div className="font-mono text-xs font-bold text-[#075B91] dark:text-[#55C7E8] flex items-center gap-1.5">{r.code} <DemoTag isDemo={r.isDemo} /></div>
                    <div className="text-[11px] text-slate-500">{formatDate(r.date)}</div>
                  </td>
                  <td className="py-3 px-4 text-xs"><div className="font-semibold text-[#092344] dark:text-white">{r.requesterName}</div><div className="text-slate-500">{r.laboratory} • {r.unit}</div></td>
                  <td className="py-3 px-4 text-xs">{(r.items || []).length} item(ns)</td>
                  <td className="py-3 px-4"><Badge variant={r.priority === 'Urgente' ? 'rose' : r.priority === 'Alta' ? 'amber' : 'slate'}>{r.priority}</Badge></td>
                  <td className="py-3 px-4"><Badge variant={statusColor(r.status)}>{r.status}</Badge></td>
                  <td className="py-3 px-4 text-right">
                    <Button variant="secondary" size="xs" icon={Eye} onClick={() => { setDetailModal(r); setSelectedLots({}); setReviewNote(''); }}>Analisar</Button>
                  </td>
                </tr>
              )) : <tr><td colSpan={6}><EmptyState icon={ClipboardList} title="Nenhuma solicitação encontrada" /></td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Nova Solicitação Multi-item */}
      <Modal
        open={createModal}
        onClose={() => setCreateModal(false)}
        title="Nova Solicitação de Materiais"
        subtitle="Adicione um ou mais materiais na mesma requisição."
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateModal(false)}>Cancelar</Button>
            <Button variant="outline" onClick={() => handleSubmitReq(true)}>Salvar Rascunho</Button>
            <Button variant="primary" icon={Send} onClick={() => handleSubmitReq(false)}>Enviar Solicitação</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select label="Laboratório" value={reqForm.laboratory} onChange={(e) => setReqForm({ ...reqForm, laboratory: e.target.value })}>
              {data.laboratories.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
            </Select>
            <Input label="Unidade" value={reqForm.unit} onChange={(e) => setReqForm({ ...reqForm, unit: e.target.value })} />
            <Select label="Prioridade" value={reqForm.priority} onChange={(e) => setReqForm({ ...reqForm, priority: e.target.value })}>
              <option value="Baixa">Baixa</option><option value="Normal">Normal</option><option value="Alta">Alta</option><option value="Urgente">Urgente</option>
            </Select>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#091526] border border-slate-200 dark:border-slate-700 space-y-2.5">
            <p className="text-xs font-bold text-[#092344] dark:text-white">Selecionar Materiais</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <Select className="flex-1" value={itemPick.materialId} onChange={(e) => setItemPick({ ...itemPick, materialId: e.target.value })}>
                <option value="">Escolha um material...</option>
                {data.materials.map((m) => <option key={m.id} value={m.id}>{m.code} — {m.name} (Disp: {m.currentQty} {m.measureUnit})</option>)}
              </Select>
              <Input type="number" min="0.1" step="any" className="sm:w-28" value={itemPick.qty} onChange={(e) => setItemPick({ ...itemPick, qty: e.target.value })} />
              <Button variant="ocean" size="sm" icon={Plus} onClick={addReqItem}>Incluir</Button>
            </div>
            {reqForm.items.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {reqForm.items.map((it, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs bg-white dark:bg-[#0D1E33] px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700">
                    <div>
                      <span className="font-semibold">{it.code} — {it.name}</span>
                      <span className={`ml-2 ${it.availableAtReq >= it.requestedQty ? 'text-emerald-600' : 'text-red-600'}`}>(Disp: {it.availableAtReq})</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold">{it.requestedQty} {it.measureUnit}</span>
                      <button onClick={() => setReqForm({ ...reqForm, items: reqForm.items.filter((_, i) => i !== idx) })} className="text-red-500">Remover</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <Textarea label="Justificativa" value={reqForm.justification} onChange={(e) => setReqForm({ ...reqForm, justification: e.target.value })} placeholder="Ex: Reposição para campanha de coleta / ensaios semanais" />
        </div>
      </Modal>

      {/* Modal Análise e Atendimento */}
      <Modal
        open={!!detailModal}
        onClose={() => setDetailModal(null)}
        title={`Solicitação ${detailModal?.code || ''}`}
        subtitle={`Solicitante: ${detailModal?.requesterName} • ${detailModal?.laboratory}`}
        size="lg"
        footer={
          detailModal && (
            <>
              <Button variant="secondary" onClick={() => setDetailModal(null)}>Fechar</Button>
              {can('requests', 'approve') && !['Atendida', 'Recusada', 'Cancelada'].includes(detailModal.status) && (
                <>
                  <Button variant="danger" onClick={() => updateReqStatus(detailModal, 'Recusada', reviewNote)}>Recusar</Button>
                  <Button variant="secondary" onClick={() => updateReqStatus(detailModal, 'Aguardando reposição', reviewNote)}>Aguardar Reposição</Button>
                  <Button variant="ocean" onClick={() => handleFulfill(detailModal, true)}>Atender Parcial</Button>
                  <Button variant="success" icon={Check} onClick={() => handleFulfill(detailModal, false)}>Atender Total</Button>
                </>
              )}
            </>
          )
        }
      >
        {detailModal && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 items-center text-xs">
              <Badge variant={statusColor(detailModal.status)}>{detailModal.status}</Badge>
              <Badge variant="slate">Prioridade: {detailModal.priority}</Badge>
              <span className="text-slate-500">Justificativa: {detailModal.justification || '—'}</span>
            </div>
            <div className="space-y-2">
              {(detailModal.items || []).map((it, i) => {
                const mat = data.materials.find((m) => m.id === it.materialId);
                const lots = data.reagentLots
                  .filter((l) => l.materialId === it.materialId && Number(l.currentQty) > 0 && (daysUntil(l.expiryDate) ?? 1) >= 0)
                  .sort((a, b) => (a.expiryDate || '9999').localeCompare(b.expiryDate || '9999'));
                return (
                  <div key={i} className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#091526] space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#092344] dark:text-white">{it.code} — {it.name}</span>
                      <span>Pedido: <strong>{it.requestedQty} {it.measureUnit}</strong> | Saldo Atual: <strong className={Number(mat?.currentQty || 0) >= it.requestedQty ? 'text-emerald-600' : 'text-red-600'}>{mat?.currentQty ?? 0}</strong></span>
                    </div>
                    {it.category === 'Reagentes' && can('requests', 'approve') && !['Atendida', 'Recusada'].includes(detailModal.status) && (
                      <Select label="Selecionar Lote (FEFO)" value={selectedLots[it.materialId] || ''} onChange={(e) => setSelectedLots({ ...selectedLots, [it.materialId]: e.target.value })}>
                        <option value="">Selecione um lote válido...</option>
                        {lots.map((l, li) => <option key={l.id} value={l.id}>{li === 0 ? '[FEFO] ' : ''}Lote {l.lotNumber} — Val: {formatDate(l.expiryDate)} — Disp: {l.currentQty}</option>)}
                      </Select>
                    )}
                  </div>
                );
              })}
            </div>
            {can('requests', 'approve') && !['Atendida', 'Recusada', 'Cancelada'].includes(detailModal.status) && (
              <Textarea label="Parecer / Observação" value={reviewNote} onChange={(e) => setReviewNote(e.target.value)} />
            )}
            <div className="border-t pt-3 border-slate-200 dark:border-slate-700">
              <p className="text-xs font-bold mb-2 text-[#092344] dark:text-white">Histórico de Alterações</p>
              <div className="space-y-1.5">
                {(detailModal.timeline || []).map((t, i) => (
                  <div key={i} className="text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-2">
                    <span className="text-slate-400">{formatDateTime(t.date)}</span>
                    <Badge variant={statusColor(t.status)}>{t.status}</Badge>
                    <span><strong>{t.actor}:</strong> {t.note}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// =============================================================================
// 13. MÓDULO: MOVIMENTAÇÕES (LIVRO IMUTÁVEL + LANÇAMENTO COMPENSATÓRIO)
// =============================================================================
const MovementsView = () => {
  const { data, can, toast, registerMovement, userProfile } = useOceanus();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [compModal, setCompModal] = useState(null);
  const [compJust, setCompJust] = useState('');

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return data.movements.filter((mv) => {
      if (typeFilter && mv.type !== typeFilter) return false;
      if (q && !(`${mv.code} ${mv.materialCode} ${mv.materialName} ${mv.responsible} ${mv.documentRef} ${mv.lotNumber}`.toLowerCase().includes(q))) return false;
      return true;
    }).sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
  }, [data.movements, search, typeFilter]);

  const pag = usePagination(filtered, 15);

  const handleCompensate = async () => {
    if (!compModal || !compJust.trim()) return toast('A justificativa é obrigatória para lançamento compensatório.', 'error');
    const isEntry = (compModal.type || '').startsWith('Entrada') || compModal.type === 'Ajuste de inventário';
    try {
      await registerMovement({
        materialId: compModal.materialId,
        lotId: compModal.lotId || null,
        type: isEntry ? 'Saída por ajuste compensatório' : 'Entrada por devolução',
        quantity: Number(compModal.quantity),
        origin: compModal.destination,
        destination: compModal.origin,
        laboratory: compModal.laboratory,
        justification: `ESTORNO COMPENSATÓRIO de ${compModal.code}: ${compJust.trim()}`,
        documentRef: compModal.code
      });
      setCompModal(null);
      setCompJust('');
      toast('Lançamento compensatório registrado mantendo o histórico original íntegro.');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Movimentações de Estoque"
        subtitle="Registro centralizado e imutável. Correções são realizadas exclusivamente via lançamentos compensatórios justificados."
        actions={can('movements', 'export') && (
          <Button variant="secondary" size="sm" icon={FileSpreadsheet} onClick={() => exportToCSV('movimentacoes_oceanus', ['ID', 'Data', 'Tipo', 'Material', 'Lote', 'Qtd', 'Unid', 'Origem', 'Destino', 'Responsável', 'Doc', 'Justificativa'], filtered.map((m) => [m.code, formatDateTime(m.timestamp), m.type, m.materialName, m.lotNumber || '', m.quantity, m.measureUnit, m.origin, m.destination, m.responsible, m.documentRef, m.justification]))}>
            Exportar CSV
          </Button>
        )}
      />

      <Card className="p-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input label="Pesquisar" placeholder="Código, material, lote, responsável, doc..." value={search} onChange={(e) => { setSearch(e.target.value); pag.setPage(1); }} />
          <Select label="Tipo de Movimentação" value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); pag.setPage(1); }}>
            <option value="">Todos os tipos</option>
            {[...new Set(data.movements.map((m) => m.type))].map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
          <div className="flex items-end"><Button variant="secondary" size="sm" className="w-full" onClick={() => { setSearch(''); setTypeFilter(''); }}>Limpar Filtros</Button></div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[980px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">ID / Data</th>
                <th className="py-3 px-4">Tipo</th>
                <th className="py-3 px-4">Material / Lote</th>
                <th className="py-3 px-4 text-right">Qtd</th>
                <th className="py-3 px-4">Origem → Destino</th>
                <th className="py-3 px-4">Responsável / Doc</th>
                <th className="py-3 px-4 text-right">Estorno</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {pag.paged.length > 0 ? pag.paged.map((mv) => {
                const isIn = (mv.type || '').startsWith('Entrada') || mv.type === 'Desmontagem de kit' || mv.type === 'Ajuste de inventário';
                return (
                  <tr key={mv.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-4 whitespace-nowrap"><div className="font-mono font-bold text-[#075B91] dark:text-[#55C7E8] flex items-center gap-1">{mv.code}<DemoTag isDemo={mv.isDemo} /></div><div className="text-[11px] text-slate-500">{formatDateTime(mv.timestamp)}</div></td>
                    <td className="py-3 px-4"><Badge variant={isIn ? 'emerald' : 'amber'}>{isIn ? <ArrowDownRight className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}{mv.type}</Badge></td>
                    <td className="py-3 px-4"><div className="font-semibold text-[#092344] dark:text-white">{mv.materialName}</div><div className="text-[11px] text-slate-500">{mv.materialCode} {mv.lotNumber ? `• Lote: ${mv.lotNumber}` : ''}</div></td>
                    <td className="py-3 px-4 text-right font-extrabold text-sm whitespace-nowrap">{isIn ? '+' : '-'}{formatNumber(mv.quantity)} <span className="text-[10px] font-normal text-slate-500">{mv.measureUnit}</span></td>
                    <td className="py-3 px-4">{mv.origin || '—'} → {mv.destination || '—'}<div className="text-[11px] text-slate-500 truncate max-w-xs">{mv.justification}</div></td>
                    <td className="py-3 px-4"><div className="font-medium">{mv.responsible}</div><div className="text-[11px] text-slate-500">Doc: {mv.documentRef || '—'}</div></td>
                    <td className="py-3 px-4 text-right">
                      {can('movements', 'compensate') && mv.materialId ? (
                        <Button variant="ghost" size="xs" icon={RotateCcw} onClick={() => setCompModal(mv)}>Compensar</Button>
                      ) : <Lock className="w-3.5 h-3.5 text-slate-300 inline" title="Registro imutável" />}
                    </td>
                  </tr>
                );
              }) : <tr><td colSpan={7}><EmptyState icon={ArrowLeftRight} title="Nenhuma movimentação registrada" /></td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination {...pag} onPage={pag.setPage} />
      </Card>

      <Modal open={!!compModal} onClose={() => setCompModal(null)} title="Lançamento Compensatório" subtitle={`Ref: ${compModal?.code} — ${compModal?.materialName}`} size="sm" footer={<><Button variant="secondary" onClick={() => setCompModal(null)}>Cancelar</Button><Button variant="primary" onClick={handleCompensate}>Registrar Estorno</Button></>}>
        <p className="text-xs text-slate-600 dark:text-slate-300">O registro original <strong>não será alterado nem excluído</strong>. Será gerado um lançamento inverso de <strong>{compModal?.quantity} {compModal?.measureUnit}</strong> com impacto atômico no saldo.</p>
        <Textarea label="Justificativa Obrigatória *" value={compJust} onChange={(e) => setCompJust(e.target.value)} placeholder="Explique o motivo da correção..." />
      </Modal>
    </div>
  );
};

// =============================================================================
// 14. MÓDULO: COMPRAS, REPOSIÇÃO INTELIGENTE E FORNECEDORES
// =============================================================================
const PurchasesView = () => {
  const { data, userProfile, can, logAudit, toast, registerMovement } = useOceanus();
  const [tab, setTab] = useState('replenish');
  const [supModal, setSupModal] = useState(false);
  const [poModal, setPoModal] = useState(false);
  const [editingSup, setEditingSup] = useState(null);

  const [supForm, setSupForm] = useState({ corporateName: '', tradeName: '', cnpj: '', contact: '', email: '', phone: '', address: '', products: '' });
  const [poForm, setPoForm] = useState({ materialId: '', materialName: '', quantity: 1, unitPrice: 0, supplierId: '', supplierName: '', expectedDate: '', quotes: [], notes: '' });
  const [quoteInput, setQuoteInput] = useState({ supplierName: '', price: '', leadTime: '' });

  // Inteligência automática de reposição considerando estoque, mínimo, máximo, segurança e pedidos abertos
  const replenishList = useMemo(() => {
    const openQtyByMat = {};
    data.purchases.filter((p) => !['Recebido', 'Cancelado'].includes(p.status)).forEach((p) => {
      if (p.materialId) openQtyByMat[p.materialId] = (openQtyByMat[p.materialId] || 0) + (Number(p.quantity) || 0);
    });
    return data.materials.map((m) => {
      const cur = Number(m.currentQty) || 0;
      const min = Number(m.minQty) || 0;
      const max = Number(m.maxQty) || (min * 3);
      const safety = Number(m.safetyQty) || 0;
      const openOrder = openQtyByMat[m.id] || 0;
      const target = Math.max(max, min + safety);
      const suggested = Math.max(0, target - (cur + openOrder));
      const status = classifyStock(m);
      return { ...m, openOrder, suggested, needsBuy: (cur + openOrder) <= (min + safety), status };
    }).filter((m) => m.needsBuy && m.suggested > 0).sort((a, b) => (a.currentQty - a.minQty) - (b.currentQty - b.minQty));
  }, [data.materials, data.purchases]);

  const openPOFromSuggestion = (m) => {
    setPoForm({
      materialId: m.id, materialName: m.name, quantity: Math.ceil(m.suggested),
      unitPrice: Number(m.unitCost) || 0, supplierId: '', supplierName: m.supplier || '',
      expectedDate: '', quotes: [], notes: `Gerado via Inteligência de Reposição (Saldo: ${m.currentQty}, Mín: ${m.minQty})`
    });
    setPoModal(true);
  };

  const handleSavePO = async (e) => {
    e.preventDefault();
    if (!poForm.materialName.trim() || Number(poForm.quantity) <= 0) return toast('Material e quantidade são obrigatórios.', 'error');
    try {
      const total = Number(poForm.quantity) * (Number(poForm.unitPrice) || 0);
      const payload = {
        ...poForm,
        code: genCode('PED'),
        quantity: Number(poForm.quantity),
        unitPrice: Number(poForm.unitPrice) || 0,
        totalValue: total,
        status: poForm.supplierName ? 'Cotação / Pedido' : 'Solicitação de compra',
        createdBy: userProfile?.name || 'Usuário',
        createdAt: new Date().toISOString(),
        isDemo: false
      };
      await addDoc(getPublicCol(COLLECTIONS.PURCHASES), payload);
      await logAudit('Cadastro', 'purchases', `${payload.code} — ${payload.materialName}`, null, payload);
      setPoModal(false);
      setTab('orders');
      toast('Pedido de compra registrado!');
    } catch (err) {
      toast('Erro: ' + err.message, 'error');
    }
  };

  const handleReceivePO = async (po) => {
    try {
      if (po.materialId) {
        await registerMovement({
          materialId: po.materialId,
          type: 'Entrada por compra',
          quantity: Number(po.quantity),
          origin: po.supplierName || 'Fornecedor',
          destination: 'Almoxarifado Central',
          laboratory: 'Almoxarifado Central',
          justification: `Recebimento do pedido ${po.code}`,
          documentRef: po.code
        });
      }
      await updateDoc(getPublicDoc(COLLECTIONS.PURCHASES, po.id), { status: 'Recebido', receivedAt: new Date().toISOString() });
      await logAudit('Aprovação', 'purchases', `Recebimento ${po.code}`, { status: po.status }, { status: 'Recebido' });
      toast(`Pedido ${po.code} recebido e estoque abastecido automaticamente!`);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleAdvancePO = async (po, nextStatus) => {
    await updateDoc(getPublicDoc(COLLECTIONS.PURCHASES, po.id), { status: nextStatus });
    await logAudit('Edição', 'purchases', `${po.code} → ${nextStatus}`, { status: po.status }, { status: nextStatus });
    toast(`Pedido atualizado para: ${nextStatus}`);
  };

  const handleSaveSup = async (e) => {
    e.preventDefault();
    if (!supForm.corporateName.trim()) return toast('Razão social obrigatória.', 'error');
    try {
      if (editingSup) {
        await updateDoc(getPublicDoc(COLLECTIONS.SUPPLIERS, editingSup.id), supForm);
        await logAudit('Edição', 'purchases', `Fornecedor: ${supForm.tradeName || supForm.corporateName}`, editingSup, supForm);
      } else {
        await addDoc(getPublicCol(COLLECTIONS.SUPPLIERS), { ...supForm, createdAt: todayISO(), isDemo: false });
        await logAudit('Cadastro', 'purchases', `Fornecedor: ${supForm.tradeName || supForm.corporateName}`, null, supForm);
      }
      setSupModal(false);
      setEditingSup(null);
      setSupForm({ corporateName: '', tradeName: '', cnpj: '', contact: '', email: '', phone: '', address: '', products: '' });
      toast('Fornecedor salvo!');
    } catch (err) {
      toast('Erro: ' + err.message, 'error');
    }
  };

  const addQuote = () => {
    if (!quoteInput.supplierName || !quoteInput.price) return;
    setPoForm((prev) => ({
      ...prev,
      quotes: [...prev.quotes, { ...quoteInput, price: Number(quoteInput.price) }]
    }));
    setQuoteInput({ supplierName: '', price: '', leadTime: '' });
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Compras, Reposição e Fornecedores"
        subtitle="Inteligência automática de compra, comparação de cotações e recebimento integrado ao estoque."
        actions={
          can('purchases', 'create') && (
            <>
              <Button variant="secondary" size="sm" icon={Building2} onClick={() => { setEditingSup(null); setSupModal(true); }}>Novo Fornecedor</Button>
              <Button variant="primary" size="sm" icon={Plus} onClick={() => { setPoForm({ materialId: '', materialName: '', quantity: 1, unitPrice: 0, supplierId: '', supplierName: '', expectedDate: '', quotes: [], notes: '' }); setPoModal(true); }}>Novo Pedido</Button>
            </>
          )
        }
      />

      <div className="flex gap-2 flex-wrap border-b border-slate-200 dark:border-slate-700 pb-2">
        <Button variant={tab === 'replenish' ? 'primary' : 'ghost'} size="sm" onClick={() => setTab('replenish')}>Necessidade de Reposição ({replenishList.length})</Button>
        <Button variant={tab === 'orders' ? 'primary' : 'ghost'} size="sm" onClick={() => setTab('orders')}>Pedidos & Cotações ({data.purchases.length})</Button>
        <Button variant={tab === 'suppliers' ? 'primary' : 'ghost'} size="sm" onClick={() => setTab('suppliers')}>Fornecedores ({data.suppliers.length})</Button>
      </div>

      {tab === 'replenish' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[820px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Material</th>
                  <th className="py-3 px-4 text-right">Saldo / Mín / Seg</th>
                  <th className="py-3 px-4 text-right">Em Pedidos</th>
                  <th className="py-3 px-4 text-right">Sugestão Compra</th>
                  <th className="py-3 px-4">Situação</th>
                  <th className="py-3 px-4 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {replenishList.length > 0 ? replenishList.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 px-4"><div className="font-semibold text-[#092344] dark:text-white">{m.name}</div><div className="text-[11px] text-slate-500">{m.code} • {m.category}</div></td>
                    <td className="py-3 px-4 text-right text-xs">{m.currentQty} / {m.minQty} / {m.safetyQty || 0} {m.measureUnit}</td>
                    <td className="py-3 px-4 text-right text-xs font-semibold text-[#078DBB]">{m.openOrder}</td>
                    <td className="py-3 px-4 text-right font-extrabold text-[#092344] dark:text-white">{Math.ceil(m.suggested)} {m.measureUnit}</td>
                    <td className="py-3 px-4"><StockStatusBadge item={m} /></td>
                    <td className="py-3 px-4 text-right">
                      {can('purchases', 'create') && <Button variant="ocean" size="xs" onClick={() => openPOFromSuggestion(m)}>Gerar Compra</Button>}
                    </td>
                  </tr>
                )) : <tr><td colSpan={6}><EmptyState icon={CheckCircle2} title="Estoque abastecido" description="Nenhum item precisa de reposição imediata." /></td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'orders' && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[880px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Pedido</th>
                  <th className="py-3 px-4">Item / Qtd</th>
                  <th className="py-3 px-4">Fornecedor</th>
                  <th className="py-3 px-4 text-right">Valor Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {data.purchases.length > 0 ? data.purchases.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-4"><div className="font-mono text-xs font-bold text-[#075B91] dark:text-[#55C7E8] flex items-center gap-1">{p.code}<DemoTag isDemo={p.isDemo} /></div><div className="text-[11px] text-slate-500">{formatDate(p.createdAt)}</div></td>
                    <td className="py-3 px-4 text-xs"><div className="font-semibold">{p.materialName}</div><div className="text-slate-500">Qtd: {p.quantity} • Unit: {formatCurrency(p.unitPrice)}</div></td>
                    <td className="py-3 px-4 text-xs">{p.supplierName || 'A definir'}</td>
                    <td className="py-3 px-4 text-right font-bold">{formatCurrency(p.totalValue)}</td>
                    <td className="py-3 px-4"><Badge variant={p.status === 'Recebido' ? 'emerald' : p.status === 'Cancelado' ? 'red' : 'blue'}>{p.status}</Badge></td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex gap-1">
                        {p.status === 'Solicitação de compra' && can('purchases', 'approve') && (
                          <Button variant="secondary" size="xs" onClick={() => handleAdvancePO(p, 'Aprovado')}>Aprovar</Button>
                        )}
                        {['Aprovado', 'Cotação / Pedido'].includes(p.status) && can('purchases', 'receive') && (
                          <Button variant="success" size="xs" onClick={() => handleReceivePO(p)}>Receber</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                )) : <tr><td colSpan={6}><EmptyState icon={ShoppingCart} title="Nenhum pedido registrado" /></td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'suppliers' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.suppliers.length > 0 ? data.suppliers.map((s) => (
            <Card key={s.id} className="p-4 space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-[#092344] dark:text-white flex items-center gap-1.5">{s.tradeName || s.corporateName} <DemoTag isDemo={s.isDemo} /></h4>
                  <p className="text-[11px] text-slate-500">{s.cnpj || 'CNPJ não informado'}</p>
                </div>
                {can('purchases', 'edit') && <button onClick={() => { setEditingSup(s); setSupForm(s); setSupModal(true); }} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"><Edit3 className="w-4 h-4" /></button>}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-[#078DBB]" /> {s.email || '—'}</p>
                <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-[#078DBB]" /> {s.phone || '—'}</p>
                <p className="text-[11px] text-slate-500">Produtos: {s.products || '—'}</p>
              </div>
            </Card>
          )) : <Card className="md:col-span-3"><EmptyState icon={Building2} title="Nenhum fornecedor cadastrado" /></Card>}
        </div>
      )}

      {/* Modal Novo Pedido com Comparador de Cotações */}
      <Modal open={poModal} onClose={() => setPoModal(false)} title="Solicitação / Pedido de Compra" size="lg" footer={<><Button variant="secondary" onClick={() => setPoModal(false)}>Cancelar</Button><Button variant="primary" onClick={handleSavePO}>Salvar Pedido</Button></>}>
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select label="Vincular ao Estoque" value={poForm.materialId} onChange={(e) => {
              const m = data.materials.find((x) => x.id === e.target.value);
              setPoForm({ ...poForm, materialId: e.target.value, materialName: m?.name || poForm.materialName, unitPrice: m?.unitCost || poForm.unitPrice });
            }}>
              <option value="">Item avulso / selecionar...</option>
              {data.materials.map((m) => <option key={m.id} value={m.id}>{m.code} — {m.name}</option>)}
            </Select>
            <Input label="Descrição do Item *" value={poForm.materialName} onChange={(e) => setPoForm({ ...poForm, materialName: e.target.value })} />
            <Input label="Quantidade *" type="number" min="1" value={poForm.quantity} onChange={(e) => setPoForm({ ...poForm, quantity: e.target.value })} />
            <Input label="Preço Unitário (R$)" type="number" step="0.01" value={poForm.unitPrice} onChange={(e) => setPoForm({ ...poForm, unitPrice: e.target.value })} />
            <Select label="Fornecedor Selecionado" value={poForm.supplierName} onChange={(e) => setPoForm({ ...poForm, supplierName: e.target.value })}>
              <option value="">Selecione ou defina após cotação</option>
              {data.suppliers.map((s) => <option key={s.id} value={s.tradeName || s.corporateName}>{s.tradeName || s.corporateName}</option>)}
            </Select>
            <Input label="Previsão de Entrega" type="date" value={poForm.expectedDate} onChange={(e) => setPoForm({ ...poForm, expectedDate: e.target.value })} />
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#091526] border border-slate-200 dark:border-slate-700 space-y-2">
            <p className="text-xs font-bold text-[#092344] dark:text-white">Comparação de Cotações</p>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <Input placeholder="Fornecedor" value={quoteInput.supplierName} onChange={(e) => setQuoteInput({ ...quoteInput, supplierName: e.target.value })} />
              <Input placeholder="Preço Unit." type="number" step="0.01" value={quoteInput.price} onChange={(e) => setQuoteInput({ ...quoteInput, price: e.target.value })} />
              <Input placeholder="Prazo (dias)" value={quoteInput.leadTime} onChange={(e) => setQuoteInput({ ...quoteInput, leadTime: e.target.value })} />
              <Button variant="ocean" size="sm" onClick={addQuote}>Adicionar Cotação</Button>
            </div>
            {poForm.quotes.length > 0 && (
              <div className="space-y-1 pt-1">
                {[...poForm.quotes].sort((a, b) => a.price - b.price).map((q, i) => (
                  <div key={i} className="flex items-center justify-between text-xs px-3 py-1.5 rounded-lg bg-white dark:bg-[#0D1E33] border border-slate-200 dark:border-slate-700">
                    <span>{i === 0 && <Badge variant="emerald" className="mr-1.5">Menor Preço</Badge>}{q.supplierName} — Prazo: {q.leadTime || '—'}d</span>
                    <button onClick={() => setPoForm({ ...poForm, supplierName: q.supplierName, unitPrice: q.price })} className="font-bold text-[#075B91] hover:underline">{formatCurrency(q.price)} (Escolher)</button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <Textarea label="Observações" value={poForm.notes} onChange={(e) => setPoForm({ ...poForm, notes: e.target.value })} />
        </div>
      </Modal>

      {/* Modal Fornecedor */}
      <Modal open={supModal} onClose={() => setSupModal(false)} title={editingSup ? 'Editar Fornecedor' : 'Novo Fornecedor'} size="md" footer={<><Button variant="secondary" onClick={() => setSupModal(false)}>Cancelar</Button><Button variant="primary" onClick={handleSaveSup}>Salvar Fornecedor</Button></>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Razão Social *" value={supForm.corporateName} onChange={(e) => setSupForm({ ...supForm, corporateName: e.target.value })} />
          <Input label="Nome Fantasia" value={supForm.tradeName} onChange={(e) => setSupForm({ ...supForm, tradeName: e.target.value })} />
          <Input label="CNPJ" value={supForm.cnpj} onChange={(e) => setSupForm({ ...supForm, cnpj: e.target.value })} />
          <Input label="Pessoa de Contato" value={supForm.contact} onChange={(e) => setSupForm({ ...supForm, contact: e.target.value })} />
          <Input label="E-mail" type="email" value={supForm.email} onChange={(e) => setSupForm({ ...supForm, email: e.target.value })} />
          <Input label="Telefone" value={supForm.phone} onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })} />
          <Input label="Endereço" className="sm:col-span-2" value={supForm.address} onChange={(e) => setSupForm({ ...supForm, address: e.target.value })} />
          <Input label="Produtos Fornecidos" className="sm:col-span-2" value={supForm.products} onChange={(e) => setSupForm({ ...supForm, products: e.target.value })} />
        </div>
      </Modal>
    </div>
  );
};

// =============================================================================
// 15. MÓDULO: EQUIPAMENTOS
// =============================================================================
const EquipmentView = ({ presetFilter = {} }) => {
  const { data, userProfile, can, logAudit, toast, confirm } = useOceanus();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(presetFilter.status || '');
  const [labFilter, setLabFilter] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);

  const initialEq = {
    assetCode: '', name: '', manufacturer: '', model: '', serialNumber: '',
    laboratory: data.laboratories[0]?.name || 'Cromatografia', unit: 'Matriz', location: '',
    acquisitionDate: '', acquisitionValue: 0, supplier: '', responsible: userProfile?.name || '',
    status: 'Disponível', manualUrl: '', notes: ''
  };
  const [form, setForm] = useState(initialEq);

  const filtered = useMemo(() => data.equipment.filter((e) => {
    const q = search.toLowerCase();
    if (q && !(`${e.assetCode} ${e.name} ${e.manufacturer} ${e.model} ${e.serialNumber}`.toLowerCase().includes(q))) return false;
    if (statusFilter && e.status !== statusFilter) return false;
    if (labFilter && e.laboratory !== labFilter) return false;
    return true;
  }), [data.equipment, search, statusFilter, labFilter]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast('Nome do equipamento é obrigatório.', 'error');
    try {
      const payload = { ...form, assetCode: (form.assetCode || genCode('PAT')).toUpperCase(), acquisitionValue: Number(form.acquisitionValue) || 0, isDemo: false };
      if (editing) {
        await updateDoc(getPublicDoc(COLLECTIONS.EQUIPMENT, editing.id), payload);
        await logAudit('Edição', 'equipment', `${payload.assetCode} - ${payload.name}`, editing, payload);
      } else {
        await addDoc(getPublicCol(COLLECTIONS.EQUIPMENT), { ...payload, createdAt: todayISO() });
        await logAudit('Cadastro', 'equipment', `${payload.assetCode} - ${payload.name}`, null, payload);
      }
      setModal(false);
      setEditing(null);
      toast('Equipamento salvo!');
    } catch (err) {
      toast('Erro: ' + err.message, 'error');
    }
  };

  const handleDelete = (item) => {
    confirm({
      title: 'Excluir Equipamento',
      message: `Excluir "${item.assetCode} - ${item.name}"?`,
      danger: true,
      onConfirm: async () => {
        await deleteDoc(getPublicDoc(COLLECTIONS.EQUIPMENT, item.id));
        await logAudit('Exclusão', 'equipment', `${item.assetCode} - ${item.name}`, item, null);
        toast('Equipamento removido.');
      }
    });
  };

  const eqColor = (st) => ({
    Disponível: 'emerald', 'Em utilização': 'blue', 'Em manutenção': 'amber',
    'Aguardando manutenção': 'amber', Interditado: 'rose', 'Fora de operação': 'red', Descartado: 'slate'
  }[st] || 'slate');

  return (
    <div className="space-y-4">
      <PageHeader
        title="Equipamentos Laboratoriais"
        subtitle="Inventário patrimonial, status operacional e vínculo direto com calibrações e manutenções."
        actions={can('equipment', 'create') && <Button variant="primary" size="sm" icon={Plus} onClick={() => { setEditing(null); setForm({ ...initialEq, assetCode: genCode('PAT') }); setModal(true); }}>Novo Equipamento</Button>}
      />

      <Card className="p-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input label="Pesquisar" placeholder="Patrimônio, nome, série, modelo..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Todos</option>
            {['Disponível', 'Em utilização', 'Em manutenção', 'Aguardando manutenção', 'Interditado', 'Fora de operação', 'Descartado'].map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Select label="Laboratório" value={labFilter} onChange={(e) => setLabFilter(e.target.value)}>
            <option value="">Todos</option>
            {data.laboratories.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
          </Select>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[880px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Patrimônio</th>
                <th className="py-3 px-4">Equipamento / Série</th>
                <th className="py-3 px-4">Laboratório / Local</th>
                <th className="py-3 px-4">Valor Aq.</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filtered.length > 0 ? filtered.map((eq) => (
                <tr key={eq.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-mono text-xs font-bold text-[#075B91] dark:text-[#55C7E8]">{eq.assetCode}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-[#092344] dark:text-white flex items-center gap-2">{eq.name} <DemoTag isDemo={eq.isDemo} /></div>
                    <div className="text-[11px] text-slate-500">{eq.manufacturer} {eq.model} • SN: {eq.serialNumber || '—'}</div>
                  </td>
                  <td className="py-3 px-4 text-xs"><div>{eq.laboratory}</div><div className="text-slate-500">{eq.location || eq.unit}</div></td>
                  <td className="py-3 px-4 text-xs font-semibold">{formatCurrency(eq.acquisitionValue)}</td>
                  <td className="py-3 px-4"><Badge variant={eqColor(eq.status)}>{eq.status}</Badge></td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex gap-1">
                      {can('equipment', 'edit') && <button onClick={() => { setEditing(eq); setForm(eq); setModal(true); }} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"><Edit3 className="w-4 h-4" /></button>}
                      {can('equipment', 'delete') && <button onClick={() => handleDelete(eq)} className="p-1.5 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>}
                    </div>
                  </td>
                </tr>
              )) : <tr><td colSpan={6}><EmptyState icon={Microscope} title="Nenhum equipamento cadastrado" /></td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Editar Equipamento' : 'Novo Equipamento'} size="lg" footer={<><Button variant="secondary" onClick={() => setModal(false)}>Cancelar</Button><Button variant="primary" onClick={handleSave}>Salvar Equipamento</Button></>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Input label="Código Patrimonial *" value={form.assetCode} onChange={(e) => setForm({ ...form, assetCode: e.target.value })} />
          <Input label="Nome do Equipamento *" className="sm:col-span-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Fabricante" value={form.manufacturer} onChange={(e) => setForm({ ...form, manufacturer: e.target.value })} />
          <Input label="Modelo" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} />
          <Input label="Nº de Série" value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} />
          <Select label="Laboratório" value={form.laboratory} onChange={(e) => setForm({ ...form, laboratory: e.target.value })}>
            {data.laboratories.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
            <option value="Logística / Campo">Logística / Campo</option>
          </Select>
          <Input label="Unidade" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          <Input label="Localização Física" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <Input label="Data de Aquisição" type="date" value={form.acquisitionDate} onChange={(e) => setForm({ ...form, acquisitionDate: e.target.value })} />
          <Input label="Valor de Aquisição (R$)" type="number" step="0.01" value={form.acquisitionValue} onChange={(e) => setForm({ ...form, acquisitionValue: e.target.value })} />
          <Select label="Estado Operacional" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            {['Disponível', 'Em utilização', 'Em manutenção', 'Aguardando manutenção', 'Interditado', 'Fora de operação', 'Descartado'].map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
          <Input label="Fornecedor" value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} />
          <Input label="Responsável" value={form.responsible} onChange={(e) => setForm({ ...form, responsible: e.target.value })} />
          <Input label="Link Manual / Docs" value={form.manualUrl} onChange={(e) => setForm({ ...form, manualUrl: e.target.value })} />
          <Textarea label="Observações" className="sm:col-span-2 lg:col-span-3" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </div>
      </Modal>
    </div>
  );
};

// =============================================================================
// 16. MÓDULO: MANUTENÇÃO E CALIBRAÇÃO (INTEGRADO A EQUIPAMENTOS)
// =============================================================================
const MaintenanceView = () => {
  const { data, userProfile, can, logAudit, toast } = useOceanus();
  const [tab, setTab] = useState('calibrations');
  const [calModal, setCalModal] = useState(false);
  const [mntModal, setMntModal] = useState(false);
  const calAlertDays = Number(data.settings?.calibrationAlertDays) || 30;

  const [calForm, setCalForm] = useState({ equipmentId: '', lastDate: todayISO(), nextDate: '', company: '', certificate: '', result: 'Aprovado', responsible: userProfile?.name || '', certificateUrl: '' });
  const [mntForm, setMntForm] = useState({ equipmentId: '', type: 'Preventiva', scheduledDate: todayISO(), company: '', serviceOrder: '', cost: 0, description: '', status: 'Agendada', syncEquipmentStatus: true });

  const handleSaveCal = async (e) => {
    e.preventDefault();
    const eq = data.equipment.find((x) => x.id === calForm.equipmentId);
    if (!eq || !calForm.nextDate) return toast('Selecione o equipamento e a data da próxima calibração.', 'error');
    try {
      const payload = { ...calForm, equipmentName: eq.name, assetCode: eq.assetCode, createdAt: new Date().toISOString(), isDemo: false };
      await addDoc(getPublicCol(COLLECTIONS.CALIBRATIONS), payload);
      await logAudit('Cadastro', 'maintenance', `Calibração ${eq.assetCode} — Cert: ${calForm.certificate}`, null, payload);
      setCalModal(false);
      toast('Calibração registrada!');
    } catch (err) {
      toast('Erro: ' + err.message, 'error');
    }
  };

  const handleSaveMnt = async (e) => {
    e.preventDefault();
    const eq = data.equipment.find((x) => x.id === mntForm.equipmentId);
    if (!eq) return toast('Selecione o equipamento.', 'error');
    try {
      const payload = { ...mntForm, cost: Number(mntForm.cost) || 0, equipmentName: eq.name, assetCode: eq.assetCode, createdAt: new Date().toISOString(), isDemo: false };
      await addDoc(getPublicCol(COLLECTIONS.MAINTENANCE), payload);
      if (mntForm.syncEquipmentStatus && mntForm.status === 'Em andamento') {
        await updateDoc(getPublicDoc(COLLECTIONS.EQUIPMENT, eq.id), { status: 'Em manutenção' });
      }
      await logAudit('Cadastro', 'maintenance', `Manutenção ${mntForm.type} — ${eq.assetCode}`, null, payload);
      setMntModal(false);
      toast('Manutenção registrada!');
    } catch (err) {
      toast('Erro: ' + err.message, 'error');
    }
  };

  const finishMaintenance = async (m) => {
    await updateDoc(getPublicDoc(COLLECTIONS.MAINTENANCE, m.id), { status: 'Concluída', completedDate: todayISO() });
    if (m.equipmentId) await updateDoc(getPublicDoc(COLLECTIONS.EQUIPMENT, m.equipmentId), { status: 'Disponível' });
    await logAudit('Edição', 'maintenance', `Conclusão manutenção ${m.assetCode}`, { status: m.status }, { status: 'Concluída' });
    toast('Manutenção concluída e equipamento liberado como Disponível.');
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Manutenção e Calibração"
        subtitle="Rastreabilidade metrológica, certificados e histórico de intervenções preventivas e corretivas."
        actions={
          can('maintenance', 'create') && (
            <>
              <Button variant="secondary" size="sm" icon={Calendar} onClick={() => setCalModal(true)}>Nova Calibração</Button>
              <Button variant="primary" size="sm" icon={Wrench} onClick={() => setMntModal(true)}>Nova Manutenção</Button>
            </>
          )
        }
      />

      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700 pb-2">
        <Button variant={tab === 'calibrations' ? 'primary' : 'ghost'} size="sm" onClick={() => setTab('calibrations')}>Calibrações ({data.calibrations.length})</Button>
        <Button variant={tab === 'maintenance' ? 'primary' : 'ghost'} size="sm" onClick={() => setTab('maintenance')}>Manutenções ({data.maintenances.length})</Button>
      </div>

      {tab === 'calibrations' ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[820px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Equipamento</th>
                  <th className="py-3 px-4">Certificado / Empresa</th>
                  <th className="py-3 px-4">Última / Próxima</th>
                  <th className="py-3 px-4">Resultado</th>
                  <th className="py-3 px-4">Status Validade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {data.calibrations.length > 0 ? data.calibrations.sort((a, b) => (a.nextDate || '').localeCompare(b.nextDate || '')).map((c) => {
                  const d = daysUntil(c.nextDate);
                  return (
                    <tr key={c.id}>
                      <td className="py-3 px-4"><div className="font-bold text-[#092344] dark:text-white flex items-center gap-1.5">{c.equipmentName} <DemoTag isDemo={c.isDemo} /></div><div className="text-slate-500 font-mono">{c.assetCode}</div></td>
                      <td className="py-3 px-4"><div>{c.certificate || '—'}</div><div className="text-slate-500">{c.company || '—'}</div></td>
                      <td className="py-3 px-4"><div>Últ: {formatDate(c.lastDate)}</div><div className="font-bold">Próx: {formatDate(c.nextDate)}</div></td>
                      <td className="py-3 px-4"><Badge variant={c.result === 'Aprovado' ? 'emerald' : c.result === 'Reprovado' ? 'red' : 'amber'}>{c.result}</Badge></td>
                      <td className="py-3 px-4">
                        {d !== null && d < 0 ? <Badge variant="rose">Vencida ({Math.abs(d)}d)</Badge> : d !== null && d <= calAlertDays ? <Badge variant="amber">Vence em {d}d</Badge> : <Badge variant="emerald">Em dia</Badge>}
                      </td>
                    </tr>
                  );
                }) : <tr><td colSpan={5}><EmptyState icon={Calendar} title="Nenhuma calibração registrada" /></td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[820px]">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Equipamento / OS</th>
                  <th className="py-3 px-4">Tipo</th>
                  <th className="py-3 px-4">Agenda / Empresa</th>
                  <th className="py-3 px-4 text-right">Custo</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {data.maintenances.length > 0 ? data.maintenances.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 px-4"><div className="font-bold text-[#092344] dark:text-white flex items-center gap-1.5">{m.equipmentName} <DemoTag isDemo={m.isDemo} /></div><div className="text-slate-500">{m.assetCode} • OS: {m.serviceOrder || '—'}</div></td>
                    <td className="py-3 px-4"><Badge variant="blue">{m.type}</Badge></td>
                    <td className="py-3 px-4"><div>{formatDate(m.scheduledDate)}</div><div className="text-slate-500">{m.company || 'Interno'}</div></td>
                    <td className="py-3 px-4 text-right font-semibold">{formatCurrency(m.cost)}</td>
                    <td className="py-3 px-4"><Badge variant={m.status === 'Concluída' ? 'emerald' : m.status === 'Em andamento' ? 'amber' : 'slate'}>{m.status}</Badge></td>
                    <td className="py-3 px-4 text-right">
                      {m.status !== 'Concluída' && can('maintenance', 'edit') && (
                        <Button variant="success" size="xs" onClick={() => finishMaintenance(m)}>Concluir</Button>
                      )}
                    </td>
                  </tr>
                )) : <tr><td colSpan={6}><EmptyState icon={Wrench} title="Nenhuma manutenção registrada" /></td></tr>}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal open={calModal} onClose={() => setCalModal(false)} title="Registrar Calibração" size="md" footer={<><Button variant="secondary" onClick={() => setCalModal(false)}>Cancelar</Button><Button variant="primary" onClick={handleSaveCal}>Salvar</Button></>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select label="Equipamento *" className="sm:col-span-2" value={calForm.equipmentId} onChange={(e) => setCalForm({ ...calForm, equipmentId: e.target.value })}>
            <option value="">Selecione...</option>
            {data.equipment.map((e) => <option key={e.id} value={e.id}>{e.assetCode} — {e.name}</option>)}
          </Select>
          <Input label="Última Calibração" type="date" value={calForm.lastDate} onChange={(e) => setCalForm({ ...calForm, lastDate: e.target.value })} />
          <Input label="Próxima Calibração *" type="date" value={calForm.nextDate} onChange={(e) => setCalForm({ ...calForm, nextDate: e.target.value })} />
          <Input label="Empresa Responsável" value={calForm.company} onChange={(e) => setCalForm({ ...calForm, company: e.target.value })} />
          <Input label="Nº Certificado" value={calForm.certificate} onChange={(e) => setCalForm({ ...calForm, certificate: e.target.value })} />
          <Select label="Resultado" value={calForm.result} onChange={(e) => setCalForm({ ...calForm, result: e.target.value })}>
            <option value="Aprovado">Aprovado</option><option value="Aprovado com restrição">Aprovado com restrição</option><option value="Reprovado">Reprovado</option>
          </Select>
          <Input label="Link Certificado" value={calForm.certificateUrl} onChange={(e) => setCalForm({ ...calForm, certificateUrl: e.target.value })} />
        </div>
      </Modal>

      <Modal open={mntModal} onClose={() => setMntModal(false)} title="Registrar Manutenção" size="md" footer={<><Button variant="secondary" onClick={() => setMntModal(false)}>Cancelar</Button><Button variant="primary" onClick={handleSaveMnt}>Salvar</Button></>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select label="Equipamento *" className="sm:col-span-2" value={mntForm.equipmentId} onChange={(e) => setMntForm({ ...mntForm, equipmentId: e.target.value })}>
            <option value="">Selecione...</option>
            {data.equipment.map((e) => <option key={e.id} value={e.id}>{e.assetCode} — {e.name}</option>)}
          </Select>
          <Select label="Tipo" value={mntForm.type} onChange={(e) => setMntForm({ ...mntForm, type: e.target.value })}>
            {['Preventiva', 'Corretiva', 'Preditiva', 'Verificação intermediária', 'Qualificação'].map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
          <Input label="Data Programada" type="date" value={mntForm.scheduledDate} onChange={(e) => setMntForm({ ...mntForm, scheduledDate: e.target.value })} />
          <Input label="Empresa / Técnico" value={mntForm.company} onChange={(e) => setMntForm({ ...mntForm, company: e.target.value })} />
          <Input label="Ordem de Serviço" value={mntForm.serviceOrder} onChange={(e) => setMntForm({ ...mntForm, serviceOrder: e.target.value })} />
          <Input label="Custo (R$)" type="number" step="0.01" value={mntForm.cost} onChange={(e) => setMntForm({ ...mntForm, cost: e.target.value })} />
          <Select label="Status" value={mntForm.status} onChange={(e) => setMntForm({ ...mntForm, status: e.target.value })}>
            <option value="Agendada">Agendada</option><option value="Em andamento">Em andamento</option><option value="Concluída">Concluída</option>
          </Select>
          <Textarea label="Descrição Técnica" className="sm:col-span-2" value={mntForm.description} onChange={(e) => setMntForm({ ...mntForm, description: e.target.value })} />
        </div>
      </Modal>
    </div>
  );
};

// =============================================================================
// 17. MÓDULO: GESTÃO DE LABORATÓRIOS (CONFIGURÁVEL SEM ALTERAR CÓDIGO)
// =============================================================================
const LaboratoriesView = ({ navigateWithFilter }) => {
  const { data, can, logAudit, toast, initializeOceanusLabs, loadingSeed } = useOceanus();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ code: '', name: '', unit: 'Matriz', responsible: '', stockType: 'Próprio', description: '' });

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast('Informe o nome do laboratório.', 'error');
    try {
      const payload = { ...form, code: (form.code || genCode('LAB')).toUpperCase(), isDemo: false };
      if (editing) {
        await updateDoc(getPublicDoc(COLLECTIONS.LABS, editing.id), payload);
        await logAudit('Edição', 'laboratories', payload.name, editing, payload);
      } else {
        await addDoc(getPublicCol(COLLECTIONS.LABS), { ...payload, createdAt: todayISO() });
        await logAudit('Cadastro', 'laboratories', payload.name, null, payload);
      }
      setModal(false);
      setEditing(null);
      toast('Laboratório salvo!');
    } catch (err) {
      toast('Erro: ' + err.message, 'error');
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Gestão de Laboratórios"
        subtitle="Unidades organizacionais configuráveis vinculadas a estoques, equipamentos e solicitações."
        actions={
          <>
            {data.laboratories.length === 0 && <Button variant="secondary" size="sm" icon={Sparkles} onClick={initializeOceanusLabs} disabled={loadingSeed}>Inicializar 9 Labs Oceanus</Button>}
            {can('laboratories', 'create') && <Button variant="primary" size="sm" icon={Plus} onClick={() => { setEditing(null); setForm({ code: genCode('LAB'), name: '', unit: 'Matriz', responsible: '', stockType: 'Próprio', description: '' }); setModal(true); }}>Novo Laboratório</Button>}
          </>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {data.laboratories.length > 0 ? data.laboratories.map((lab) => {
          const mats = data.materials.filter((m) => m.laboratory === lab.name);
          const val = mats.reduce((acc, m) => acc + ((Number(m.currentQty) || 0) * (Number(m.unitCost) || 0)), 0);
          const eqs = data.equipment.filter((e) => e.laboratory === lab.name).length;
          const reqs = data.requests.filter((r) => r.laboratory === lab.name && ['Pendente', 'Em análise'].includes(r.status)).length;
          return (
            <Card key={lab.id} className="p-4 flex flex-col justify-between gap-3 hover:border-[#078DBB] transition">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] font-bold text-[#078DBB]">{lab.code} • {lab.unit}</span>
                    <h3 className="font-bold text-base text-[#092344] dark:text-white mt-0.5">{lab.name}</h3>
                  </div>
                  <div className="flex items-center gap-1">
                    <Badge variant={lab.stockType === 'Próprio' ? 'blue' : 'slate'}>{lab.stockType}</Badge>
                    {can('laboratories', 'edit') && <button onClick={() => { setEditing(lab); setForm(lab); setModal(true); }} className="p-1 text-slate-400 hover:text-[#075B91]"><Edit3 className="w-3.5 h-3.5" /></button>}
                  </div>
                </div>
                <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{lab.description || 'Área analítica operacional.'}</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-2"><strong>Responsável:</strong> {lab.responsible || 'A definir'}</p>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
                <button onClick={() => navigateWithFilter('inventory', { laboratory: lab.name })} className="p-1.5 rounded-lg bg-slate-50 dark:bg-[#091526] hover:bg-[#078DBB]/10">
                  <div className="text-sm font-extrabold text-[#092344] dark:text-white">{mats.length}</div>
                  <div className="text-[10px] text-slate-500">Materiais</div>
                </button>
                <button onClick={() => navigateWithFilter('equipment', {})} className="p-1.5 rounded-lg bg-slate-50 dark:bg-[#091526] hover:bg-[#078DBB]/10">
                  <div className="text-sm font-extrabold text-[#092344] dark:text-white">{eqs}</div>
                  <div className="text-[10px] text-slate-500">Equip.</div>
                </button>
                <div className="p-1.5 rounded-lg bg-slate-50 dark:bg-[#091526]">
                  <div className="text-sm font-extrabold text-amber-600">{reqs}</div>
                  <div className="text-[10px] text-slate-500">Sol. Pend.</div>
                </div>
              </div>
              <div className="text-[11px] text-right font-semibold text-emerald-600">Estoque: {formatCurrency(val)}</div>
            </Card>
          );
        }) : <Card className="md:col-span-3"><EmptyState icon={Building2} title="Nenhum laboratório cadastrado" description="Clique em 'Inicializar 9 Labs Oceanus' para criar a estrutura padrão." /></Card>}
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Editar Laboratório' : 'Novo Laboratório'} size="md" footer={<><Button variant="secondary" onClick={() => setModal(false)}>Cancelar</Button><Button variant="primary" onClick={handleSave}>Salvar</Button></>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Código" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
          <Input label="Unidade" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          <Input label="Nome do Laboratório *" className="sm:col-span-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Responsável Técnico" value={form.responsible} onChange={(e) => setForm({ ...form, responsible: e.target.value })} />
          <Select label="Tipo de Estoque" value={form.stockType} onChange={(e) => setForm({ ...form, stockType: e.target.value })}>
            <option value="Próprio">Próprio</option><option value="Compartilhado">Compartilhado</option>
          </Select>
          <Textarea label="Escopo / Descrição" className="sm:col-span-2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
      </Modal>
    </div>
  );
};

// =============================================================================
// 18. MÓDULO: LOGÍSTICA E COLETAS (CAMPO + FRONTEIRA MY LIMS)
// =============================================================================
const LogisticsView = () => {
  const { data, userProfile, can, logAudit, toast } = useOceanus();
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ date: todayISO(), project: '', location: '', team: '', vehicle: '', fieldEquipment: '', samplingType: 'Água superficial', kitId: '', kitsQty: 1, origin: 'Sede Oceanus', responsible: userProfile?.name || '', notes: '' });

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.project.trim() || !form.location.trim()) return toast('Projeto/Cliente e localidade são obrigatórios.', 'error');
    try {
      const kit = data.kits.find((k) => k.id === form.kitId);
      const payload = { ...form, code: genCode('COL'), kitName: kit?.name || '', kitsQty: Number(form.kitsQty) || 0, status: 'Planejada', createdAt: new Date().toISOString(), isDemo: false };
      await addDoc(getPublicCol(COLLECTIONS.FIELD_OPS), payload);
      await logAudit('Cadastro', 'logistics', `${payload.code} — ${payload.project}`, null, payload);
      setModal(false);
      toast('Operação de coleta planejada!');
    } catch (err) {
      toast('Erro: ' + err.message, 'error');
    }
  };

  const changeStatus = async (op, status) => {
    try {
      if (status === 'Em campo' && op.kitId && op.kitsQty > 0 && op.status !== 'Em campo') {
        await runTransaction(db, async (tx) => {
          const kRef = getPublicDoc(COLLECTIONS.KITS, op.kitId);
          const snap = await tx.get(kRef);
          if (snap.exists()) {
            const cur = Number(snap.data().readyQty) || 0;
            if (cur < op.kitsQty) throw new Error(`Kits prontos insuficientes (${cur} disp. / ${op.kitsQty} nec.).`);
            tx.update(kRef, { readyQty: cur - op.kitsQty });
          }
        });
      }
      await updateDoc(getPublicDoc(COLLECTIONS.FIELD_OPS, op.id), { status });
      await logAudit('Edição', 'logistics', `${op.code} → ${status}`, { status: op.status }, { status });
      toast(`Coleta ${op.code}: ${status}`);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Logística e Operações de Coleta"
        subtitle="Planejamento de equipes, veículos, materiais de campo e expedição de kits."
        actions={can('logistics', 'create') && <Button variant="primary" size="sm" icon={Plus} onClick={() => setModal(true)}>Agendar Coleta</Button>}
      />

      <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-100 dark:bg-[#091526] border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300">
        <Info className="w-4 h-4 text-[#078DBB] shrink-0" />
        <span><strong>Escopo Integrado:</strong> Este módulo apoia a logística e controle de materiais de campo. A gestão analítica de amostras permanece centralizada no <strong>my LIMS</strong> (sem duplicação de dados).</span>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[880px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Código / Data</th>
                <th className="py-3 px-4">Projeto / Localidade</th>
                <th className="py-3 px-4">Equipe / Veículo</th>
                <th className="py-3 px-4">Kits Expedidos</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {data.fieldOps.length > 0 ? data.fieldOps.sort((a, b) => (b.date || '').localeCompare(a.date || '')).map((op) => (
                <tr key={op.id}>
                  <td className="py-3 px-4"><div className="font-mono font-bold text-[#075B91] dark:text-[#55C7E8] flex items-center gap-1">{op.code}<DemoTag isDemo={op.isDemo} /></div><div className="text-slate-500">{formatDate(op.date)}</div></td>
                  <td className="py-3 px-4"><div className="font-semibold text-[#092344] dark:text-white">{op.project}</div><div className="text-slate-500">{op.location} • {op.samplingType}</div></td>
                  <td className="py-3 px-4"><div>{op.team || '—'}</div><div className="text-slate-500">{op.vehicle || '—'}</div></td>
                  <td className="py-3 px-4">{op.kitName ? `${op.kitsQty}× ${op.kitName}` : '—'}</td>
                  <td className="py-3 px-4"><Badge variant={op.status === 'Retornada' ? 'emerald' : op.status === 'Em campo' ? 'amber' : 'blue'}>{op.status}</Badge></td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex gap-1">
                      {op.status === 'Planejada' && can('logistics', 'edit') && <Button variant="ocean" size="xs" onClick={() => changeStatus(op, 'Em campo')}>Despachar</Button>}
                      {op.status === 'Em campo' && can('logistics', 'edit') && <Button variant="success" size="xs" onClick={() => changeStatus(op, 'Retornada')}>Registrar Retorno</Button>}
                    </div>
                  </td>
                </tr>
              )) : <tr><td colSpan={6}><EmptyState icon={Truck} title="Nenhuma coleta planejada" /></td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modal} onClose={() => setModal(false)} title="Planejar Operação de Coleta" size="lg" footer={<><Button variant="secondary" onClick={() => setModal(false)}>Cancelar</Button><Button variant="primary" onClick={handleSave}>Agendar</Button></>}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Data da Coleta" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <Input label="Cliente / Projeto *" value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} />
          <Input label="Localidade / Destino *" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <Input label="Tipo de Amostragem" value={form.samplingType} onChange={(e) => setForm({ ...form, samplingType: e.target.value })} />
          <Input label="Equipe de Campo" value={form.team} onChange={(e) => setForm({ ...form, team: e.target.value })} />
          <Input label="Veículo" placeholder="Ex: Hilux Placa ABC-1D23" value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} />
          <Select label="Kit de Coleta" value={form.kitId} onChange={(e) => setForm({ ...form, kitId: e.target.value })}>
            <option value="">Sem kit vinculado</option>
            {data.kits.map((k) => <option key={k.id} value={k.id}>{k.name} (Prontos: {k.readyQty || 0})</option>)}
          </Select>
          <Input label="Qtd. Kits" type="number" min="0" value={form.kitsQty} onChange={(e) => setForm({ ...form, kitsQty: e.target.value })} />
          <Input label="Equipamentos de Campo" className="sm:col-span-2" placeholder="Ex: Sonda multiparâmetro, GPS, Cooler..." value={form.fieldEquipment} onChange={(e) => setForm({ ...form, fieldEquipment: e.target.value })} />
          <Textarea label="Observações" className="sm:col-span-2" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
        </div>
      </Modal>
    </div>
  );
};

// =============================================================================
// 19. MÓDULO: CENTRAL DE RELATÓRIOS (TODOS OS 18 RELATÓRIOS OBRIGATÓRIOS)
// =============================================================================
const REPORT_TYPES = [
  { id: 'stock_all', label: '1. Estoque Geral' },
  { id: 'stock_lab', label: '2. Estoque por Laboratório' },
  { id: 'stock_cat', label: '3. Estoque por Categoria' },
  { id: 'reagents_validity', label: '4. Reagentes por Validade' },
  { id: 'reagents_expired', label: '5. Reagentes Vencidos' },
  { id: 'consumption_monthly', label: '6. Consumo Mensal' },
  { id: 'consumption_user', label: '7. Consumo por Colaborador' },
  { id: 'consumption_lab', label: '8. Consumo por Laboratório' },
  { id: 'movements', label: '9. Movimentações' },
  { id: 'requests', label: '10. Histórico de Solicitações' },
  { id: 'critical', label: '11. Materiais Críticos' },
  { id: 'purchase_need', label: '12. Necessidade de Compras' },
  { id: 'epi_deliveries', label: '13. Entregas de EPIs' },
  { id: 'equipment', label: '14. Equipamentos Cadastrados' },
  { id: 'calibrations', label: '15. Calibrações' },
  { id: 'maintenance', label: '16. Manutenções' },
  { id: 'suppliers', label: '17. Fornecedores' },
  { id: 'assets', label: '18. Inventário Patrimonial' }
];

const ReportsView = () => {
  const { data, userProfile, logAudit, toast } = useOceanus();
  const [selectedReport, setSelectedReport] = useState('stock_all');
  const [labFilter, setLabFilter] = useState('');
  const [dateStart, setDateStart] = useState('');
  const [dateEnd, setDateEnd] = useState('');

  const generated = useMemo(() => {
    const inPeriod = (dt) => {
      if (!dt) return true;
      const d = String(dt).slice(0, 10);
      if (dateStart && d < dateStart) return false;
      if (dateEnd && d > dateEnd) return false;
      return true;
    };
    const mats = data.materials.filter((m) => !labFilter || m.laboratory === labFilter);
    const movs = data.movements.filter((m) => (!labFilter || m.laboratory === labFilter) && inPeriod(m.timestamp));

    switch (selectedReport) {
      case 'stock_all':
        return { headers: ['Código', 'Material', 'Categoria', 'Saldo', 'Unid', 'Mínimo', 'Laboratório', 'Custo Unit.', 'Total', 'Status'], rows: mats.map((m) => [m.code, m.name, m.category, m.currentQty, m.measureUnit, m.minQty, m.laboratory, formatCurrency(m.unitCost), formatCurrency((m.currentQty || 0) * (m.unitCost || 0)), classifyStock(m).label]) };
      case 'stock_lab': {
        const g = {};
        mats.forEach((m) => { g[m.laboratory] = g[m.laboratory] || { count: 0, qty: 0, val: 0 }; g[m.laboratory].count++; g[m.laboratory].qty += Number(m.currentQty) || 0; g[m.laboratory].val += (Number(m.currentQty) || 0) * (Number(m.unitCost) || 0); });
        return { headers: ['Laboratório', 'Itens Distintos', 'Soma Saldos', 'Valor Total'], rows: Object.entries(g).map(([k, v]) => [k, v.count, formatNumber(v.qty), formatCurrency(v.val)]) };
      }
      case 'stock_cat': {
        const g = {};
        mats.forEach((m) => { g[m.category] = g[m.category] || { count: 0, val: 0 }; g[m.category].count++; g[m.category].val += (Number(m.currentQty) || 0) * (Number(m.unitCost) || 0); });
        return { headers: ['Categoria', 'Itens', 'Valor Estimado'], rows: Object.entries(g).map(([k, v]) => [k, v.count, formatCurrency(v.val)]) };
      }
      case 'reagents_validity':
        return { headers: ['Lote', 'Reagente', 'CAS', 'Validade', 'Dias Rest.', 'Saldo', 'Armazenamento'], rows: data.reagentLots.filter((l) => !labFilter || l.laboratory === labFilter).sort((a, b) => (a.expiryDate || '').localeCompare(b.expiryDate || '')).map((l) => [l.lotNumber, l.commercialName || l.chemicalName, l.casNumber, formatDate(l.expiryDate), daysUntil(l.expiryDate) ?? '—', `${l.currentQty} ${l.measureUnit}`, l.storageCondition]) };
      case 'reagents_expired':
        return { headers: ['Lote', 'Reagente', 'CAS', 'Validade', 'Saldo Bloqueado', 'Laboratório'], rows: data.reagentLots.filter((l) => Number(l.currentQty) > 0 && (daysUntil(l.expiryDate) ?? 1) < 0).map((l) => [l.lotNumber, l.commercialName || l.chemicalName, l.casNumber, formatDate(l.expiryDate), `${l.currentQty} ${l.measureUnit}`, l.laboratory]) };
      case 'consumption_monthly': {
        const g = {};
        movs.filter((m) => (m.type || '').startsWith('Saída') || m.type === 'Entrega de EPI').forEach((m) => { const mo = (m.timestamp || '').slice(0, 7); g[mo] = g[mo] || { qty: 0, val: 0 }; g[mo].qty += Number(m.quantity) || 0; g[mo].val += Number(m.totalValue) || 0; });
        return { headers: ['Mês/Ano', 'Qtd. Consumida', 'Valor Estimado'], rows: Object.entries(g).sort().map(([k, v]) => [k, formatNumber(v.qty), formatCurrency(v.val)]) };
      }
      case 'consumption_user': {
        const g = {};
        movs.filter((m) => (m.type || '').startsWith('Saída') || m.type === 'Entrega de EPI').forEach((m) => { const u = m.responsible || 'Desconhecido'; g[u] = (g[u] || 0) + (Number(m.quantity) || 0); });
        return { headers: ['Responsável / Colaborador', 'Total Saídas (un)'], rows: Object.entries(g).map(([k, v]) => [k, formatNumber(v)]) };
      }
      case 'consumption_lab': {
        const g = {};
        movs.filter((m) => (m.type || '').startsWith('Saída')).forEach((m) => { const u = m.laboratory || 'Sem lab'; g[u] = (g[u] || 0) + (Number(m.quantity) || 0); });
        return { headers: ['Laboratório', 'Unidades Consumidas'], rows: Object.entries(g).map(([k, v]) => [k, formatNumber(v)]) };
      }
      case 'movements':
        return { headers: ['ID', 'Data', 'Tipo', 'Material', 'Lote', 'Qtd', 'Origem', 'Destino', 'Responsável'], rows: movs.map((m) => [m.code, formatDateTime(m.timestamp), m.type, m.materialName, m.lotNumber || '—', `${m.quantity} ${m.measureUnit}`, m.origin, m.destination, m.responsible]) };
      case 'requests':
        return { headers: ['Código', 'Data', 'Solicitante', 'Laboratório', 'Prioridade', 'Itens', 'Status'], rows: data.requests.filter((r) => inPeriod(r.date) && (!labFilter || r.laboratory === labFilter)).map((r) => [r.code, formatDate(r.date), r.requesterName, r.laboratory, r.priority, (r.items || []).length, r.status]) };
      case 'critical':
        return { headers: ['Código', 'Material', 'Saldo', 'Mínimo', 'Déficit', 'Status'], rows: mats.filter((m) => ['zerado', 'critico'].includes(classifyStock(m).key)).map((m) => [m.code, m.name, m.currentQty, m.minQty, Math.max(0, (m.minQty || 0) - (m.currentQty || 0)), classifyStock(m).label]) };
      case 'purchase_need':
        return { headers: ['Código', 'Material', 'Saldo', 'Mínimo', 'Máximo', 'Sugestão Compra', 'Fornecedor'], rows: mats.filter((m) => (m.currentQty || 0) <= (m.minQty || 0) + (m.safetyQty || 0)).map((m) => [m.code, m.name, m.currentQty, m.minQty, m.maxQty, Math.max(0, (m.maxQty || m.minQty * 3) - m.currentQty), m.supplier || '—']) };
      case 'epi_deliveries':
        return { headers: ['Data', 'Colaborador', 'Matrícula', 'Setor', 'EPI', 'CA', 'Qtd', 'Próx. Troca'], rows: data.epiDeliveries.filter((d) => inPeriod(d.deliveryDate)).map((d) => [formatDate(d.deliveryDate), d.employeeName, d.employeeCode, d.department, d.epiName, d.caNumber, d.quantity, formatDate(d.replaceDate)]) };
      case 'equipment':
        return { headers: ['Patrimônio', 'Equipamento', 'Fabricante/Modelo', 'Série', 'Laboratório', 'Status'], rows: data.equipment.filter((e) => !labFilter || e.laboratory === labFilter).map((e) => [e.assetCode, e.name, `${e.manufacturer} ${e.model}`, e.serialNumber, e.laboratory, e.status]) };
      case 'calibrations':
        return { headers: ['Patrimônio', 'Equipamento', 'Última', 'Próxima', 'Certificado', 'Empresa', 'Resultado'], rows: data.calibrations.map((c) => [c.assetCode, c.equipmentName, formatDate(c.lastDate), formatDate(c.nextDate), c.certificate, c.company, c.result]) };
      case 'maintenance':
        return { headers: ['Patrimônio', 'Equipamento', 'Tipo', 'Data', 'OS', 'Custo', 'Status'], rows: data.maintenances.map((m) => [m.assetCode, m.equipmentName, m.type, formatDate(m.scheduledDate), m.serviceOrder, formatCurrency(m.cost), m.status]) };
      case 'suppliers':
        return { headers: ['Razão Social', 'Nome Fantasia', 'CNPJ', 'Contato', 'E-mail', 'Telefone', 'Produtos'], rows: data.suppliers.map((s) => [s.corporateName, s.tradeName, s.cnpj, s.contact, s.email, s.phone, s.products]) };
      case 'assets':
        return { headers: ['Patrimônio', 'Equipamento', 'Data Aquisição', 'Valor Aquisição', 'Laboratório', 'Responsável', 'Status'], rows: data.equipment.map((e) => [e.assetCode, e.name, formatDate(e.acquisitionDate), formatCurrency(e.acquisitionValue), e.laboratory, e.responsible, e.status]) };
      default:
        return { headers: [], rows: [] };
    }
  }, [selectedReport, labFilter, dateStart, dateEnd, data]);

  const reportTitle = REPORT_TYPES.find((r) => r.id === selectedReport)?.label || 'Relatório';
  const metaRows = [
    { label: 'Organização', value: 'Centro de Biologia Experimental Oceanus' },
    { label: 'Período', value: `${dateStart || 'Início'} até ${dateEnd || 'Atual'}` },
    { label: 'Laboratório', value: labFilter || 'Todos' },
    { label: 'Gerado por', value: userProfile?.name || 'Usuário' },
    { label: 'Data de Geração', value: formatDateTime(new Date().toISOString()) },
    { label: 'Total de Linhas', value: generated.rows.length }
  ];

  const handleExport = async (kind) => {
    if (kind === 'csv') exportToCSV(`oceanus_${selectedReport}`, generated.headers, generated.rows);
    if (kind === 'xls') exportToExcel(`oceanus_${selectedReport}`, reportTitle, metaRows, generated.headers, generated.rows);
    if (kind === 'pdf') window.print();
    await logAudit('Relatório', 'reports', `Exportação ${kind.toUpperCase()}: ${reportTitle}`, null, { filters: { labFilter, dateStart, dateEnd }, rows: generated.rows.length });
    toast(`Relatório exportado (${kind.toUpperCase()}) e registrado na auditoria.`);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Central de Relatórios"
        subtitle="18 relatórios gerenciais e operacionais em tempo real com exportação PDF, Excel e CSV."
        actions={
          <>
            <Button variant="secondary" size="sm" icon={Download} onClick={() => handleExport('csv')}>CSV</Button>
            <Button variant="secondary" size="sm" icon={FileSpreadsheet} onClick={() => handleExport('xls')}>Excel</Button>
            <Button variant="primary" size="sm" icon={Printer} onClick={() => handleExport('pdf')}>Imprimir / PDF</Button>
          </>
        }
      />

      <Card className="p-4 print:hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Select label="Tipo de Relatório" value={selectedReport} onChange={(e) => setSelectedReport(e.target.value)}>
            {REPORT_TYPES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
          </Select>
          <Select label="Laboratório" value={labFilter} onChange={(e) => setLabFilter(e.target.value)}>
            <option value="">Todos os laboratórios</option>
            {data.laboratories.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
          </Select>
          <Input label="Data Inicial" type="date" value={dateStart} onChange={(e) => setDateStart(e.target.value)} />
          <Input label="Data Final" type="date" value={dateEnd} onChange={(e) => setDateEnd(e.target.value)} />
        </div>
      </Card>

      {/* Cabeçalho Visível na Impressão / Preview */}
      <Card className="overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#091526] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <OceanusLogo />
          <div className="sm:text-right text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
            <div className="font-bold text-sm text-[#092344] dark:text-white">{reportTitle}</div>
            <div>Gerado em {formatDateTime(new Date().toISOString())} por <strong>{userProfile?.name}</strong></div>
            <div>Filtros: {labFilter || 'Todos Labs'} | Período: {dateStart || 'Início'} – {dateEnd || 'Atual'} ({generated.rows.length} reg.)</div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#092344] text-white text-[11px] uppercase tracking-wider">
                {generated.headers.map((h) => <th key={h} className="py-2.5 px-3 font-semibold whitespace-nowrap">{h}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {generated.rows.length > 0 ? generated.rows.map((r, ri) => (
                <tr key={ri} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                  {r.map((cell, ci) => <td key={ci} className="py-2.5 px-3 text-slate-700 dark:text-slate-200 whitespace-nowrap">{cell}</td>)}
                </tr>
              )) : <tr><td colSpan={generated.headers.length || 1} className="py-8 text-center text-slate-400">Nenhum dado encontrado para os filtros selecionados.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// =============================================================================
// 20. MÓDULO: AUDITORIA (SOMENTE LEITURA, IMUTÁVEL, DIFF ANTES/DEPOIS)
// =============================================================================
const AuditView = () => {
  const { data, can } = useOceanus();
  const [search, setSearch] = useState('');
  const [modFilter, setModFilter] = useState('');
  const [diffItem, setDiffItem] = useState(null);

  if (!can('audit', 'view')) {
    return (
      <Card className="p-10 text-center">
        <Lock className="w-10 h-10 text-red-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-[#092344] dark:text-white">Acesso Restrito</h3>
        <p className="text-xs text-slate-500 mt-1">Seu perfil atual não possui permissão para acessar os logs de auditoria.</p>
      </Card>
    );
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return data.auditLogs.filter((l) => {
      if (modFilter && l.module !== modFilter) return false;
      if (q && !(`${l.userName} ${l.action} ${l.record} ${l.role} ${l.userId}`.toLowerCase().includes(q))) return false;
      return true;
    }).sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
  }, [data.auditLogs, search, modFilter]);

  const pag = usePagination(filtered, 15);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Trilha de Auditoria"
        subtitle="Registro automático e protegido contra exclusão/alteração. Conformidade e rastreabilidade total."
        badge={<Badge variant="emerald"><Lock className="w-3 h-3" /> PROTEGIDO</Badge>}
        actions={
          <Button variant="secondary" size="sm" icon={Download} onClick={() => exportToCSV('auditoria_oceanus', ['Data/Hora', 'Usuário', 'ID Usuário', 'Perfil', 'Ação', 'Módulo', 'Registro'], filtered.map((l) => [formatDateTime(l.timestamp), l.userName, l.userId, l.role, l.action, l.module, l.record]))}>
            Exportar Logs
          </Button>
        }
      />

      <Card className="p-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input label="Pesquisar" placeholder="Usuário, ação, módulo ou registro..." value={search} onChange={(e) => { setSearch(e.target.value); pag.setPage(1); }} />
          <Select label="Módulo" value={modFilter} onChange={(e) => { setModFilter(e.target.value); pag.setPage(1); }}>
            <option value="">Todos os módulos</option>
            {[...new Set(data.auditLogs.map((l) => l.module))].map((m) => <option key={m} value={m}>{m}</option>)}
          </Select>
          <div className="flex items-end"><Button variant="secondary" size="sm" className="w-full" onClick={() => { setSearch(''); setModFilter(''); }}>Limpar Filtros</Button></div>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[920px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Data / Hora</th>
                <th className="py-3 px-4">Usuário / Perfil</th>
                <th className="py-3 px-4">Ação</th>
                <th className="py-3 px-4">Módulo</th>
                <th className="py-3 px-4">Registro Afetado</th>
                <th className="py-3 px-4 text-right">Detalhes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {pag.paged.length > 0 ? pag.paged.map((l) => (
                <tr key={l.id}>
                  <td className="py-3 px-4 whitespace-nowrap text-slate-500">{formatDateTime(l.timestamp)}</td>
                  <td className="py-3 px-4"><div className="font-bold text-[#092344] dark:text-white">{l.userName}</div><div className="text-[10px] text-slate-500">{l.role}</div></td>
                  <td className="py-3 px-4"><Badge variant={l.action === 'Exclusão' || l.action === 'Rejeição' ? 'red' : l.action === 'Aprovação' ? 'emerald' : 'blue'}>{l.action}</Badge></td>
                  <td className="py-3 px-4 font-mono text-[11px]">{l.module}</td>
                  <td className="py-3 px-4 max-w-xs truncate">{l.record}</td>
                  <td className="py-3 px-4 text-right">
                    <Button variant="ghost" size="xs" icon={Eye} onClick={() => setDiffItem(l)}>Ver Diff</Button>
                  </td>
                </tr>
              )) : <tr><td colSpan={6}><EmptyState icon={ShieldAlert} title="Sem logs de auditoria ainda" /></td></tr>}
            </tbody>
          </table>
        </div>
        <Pagination {...pag} onPage={pag.setPage} />
      </Card>

      <Modal open={!!diffItem} onClose={() => setDiffItem(null)} title="Inspeção de Auditoria" subtitle={`ID Usuário: ${diffItem?.userId}`} size="lg">
        {diffItem && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 dark:bg-[#091526] p-3 rounded-xl">
              <div><span className="text-slate-400 block">Usuário</span><strong>{diffItem.userName}</strong></div>
              <div><span className="text-slate-400 block">Perfil</span><strong>{diffItem.role}</strong></div>
              <div><span className="text-slate-400 block">Ação</span><strong>{diffItem.action}</strong></div>
              <div><span className="text-slate-400 block">Data</span><strong>{formatDateTime(diffItem.timestamp)}</strong></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <p className="font-bold text-red-600 mb-1">Valores Anteriores</p>
                <pre className="p-3 rounded-xl bg-slate-900 text-slate-200 overflow-x-auto max-h-60 text-[11px]">{diffItem.before ? JSON.stringify(diffItem.before, null, 2) : '— (Novo registro)'}</pre>
              </div>
              <div>
                <p className="font-bold text-emerald-600 mb-1">Valores Posteriores</p>
                <pre className="p-3 rounded-xl bg-slate-900 text-slate-200 overflow-x-auto max-h-60 text-[11px]">{diffItem.after ? JSON.stringify(diffItem.after, null, 2) : '— (Excluído)'}</pre>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// =============================================================================
// 21. MÓDULO: GESTÃO DE USUÁRIOS E RBAC (EXIBE USER ID COMPLETO)
// =============================================================================
const UsersView = () => {
  const { data, userProfile, currentUser, can, logAudit, toast } = useOceanus();
  const [editUser, setEditUser] = useState(null);

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    if (!editUser) return;
    try {
      await updateDoc(getPublicDoc(COLLECTIONS.USERS, editUser.id), {
        name: editUser.name,
        role: editUser.role,
        laboratory: editUser.laboratory || '',
        department: editUser.department || '',
        active: editUser.active !== false
      });
      await logAudit('Permissão', 'users', `Usuário ${editUser.name} → Perfil: ${editUser.role}`, null, editUser);
      setEditUser(null);
      toast('Perfil e permissões atualizados!');
    } catch (err) {
      toast('Erro ao atualizar usuário: ' + err.message, 'error');
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Gestão de Usuários e Permissões (RBAC)"
        subtitle="Perfis operacionais com validação efetiva de acesso por módulo e exibição do identificador completo."
      />

      <Card className="p-4 bg-[#078DBB]/5 border-[#078DBB]/25 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-slate-500">Seu Identificador Completo (User ID):</span>
          <div className="font-mono font-bold text-[#092344] dark:text-[#55C7E8] break-all mt-0.5">{currentUser?.uid}</div>
        </div>
        <Button variant="secondary" size="xs" icon={Copy} onClick={() => { navigator.clipboard?.writeText(currentUser?.uid || ''); toast('User ID copiado!'); }}>Copiar ID</Button>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[820px]">
            <thead>
              <tr className="bg-slate-50 dark:bg-[#091526] border-b border-slate-200 dark:border-slate-700 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3 px-4">Nome / E-mail</th>
                <th className="py-3 px-4">User ID Completo</th>
                <th className="py-3 px-4">Perfil (Role)</th>
                <th className="py-3 px-4">Laboratório</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4"><div className="font-bold text-[#092344] dark:text-white">{u.name}</div><div className="text-slate-500">{u.email || 'Acesso autenticado'}</div></td>
                  <td className="py-3 px-4 font-mono text-[11px] break-all max-w-[220px]">{u.id}</td>
                  <td className="py-3 px-4"><Badge variant={u.role === 'Superadministrador' ? 'purple' : 'blue'}>{u.role}</Badge></td>
                  <td className="py-3 px-4">{u.laboratory || 'Geral'}</td>
                  <td className="py-3 px-4"><Badge variant={u.active === false ? 'red' : 'emerald'}>{u.active === false ? 'Inativo' : 'Ativo'}</Badge></td>
                  <td className="py-3 px-4 text-right">
                    {can('users', 'edit') && (
                      <Button variant="secondary" size="xs" icon={Edit3} onClick={() => setEditUser({ ...u })}>Editar</Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Matriz Resumo RBAC */}
      <Card className="p-4">
        <h3 className="text-sm font-bold text-[#092344] dark:text-white mb-3">Matriz de Permissões por Perfil</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-[11px] min-w-[680px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                <th className="py-2 text-left">Perfil</th>
                <th className="py-2">Estoque</th>
                <th className="py-2">Reagentes</th>
                <th className="py-2">Solicitações</th>
                <th className="py-2">Compras</th>
                <th className="py-2">Equipamentos</th>
                <th className="py-2">Auditoria</th>
                <th className="py-2">Usuários/Config</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {ROLES.map((r) => (
                <tr key={r} className="text-center">
                  <td className="py-2 text-left font-semibold text-[#092344] dark:text-white">{r}</td>
                  <td className="py-2">{(ROLE_PERMISSIONS[r]?.inventory || []).join(', ') || '—'}</td>
                  <td className="py-2">{(ROLE_PERMISSIONS[r]?.reagents || []).join(', ') || '—'}</td>
                  <td className="py-2">{(ROLE_PERMISSIONS[r]?.requests || []).join(', ') || '—'}</td>
                  <td className="py-2">{(ROLE_PERMISSIONS[r]?.purchases || []).join(', ') || '—'}</td>
                  <td className="py-2">{(ROLE_PERMISSIONS[r]?.equipment || []).join(', ') || '—'}</td>
                  <td className="py-2">{(ROLE_PERMISSIONS[r]?.audit || []).join(', ') || '—'}</td>
                  <td className="py-2">{(ROLE_PERMISSIONS[r]?.users || []).join(', ') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={!!editUser} onClose={() => setEditUser(null)} title="Editar Usuário e Perfil" size="md" footer={<><Button variant="secondary" onClick={() => setEditUser(null)}>Cancelar</Button><Button variant="primary" onClick={handleUpdateUser}>Salvar Permissões</Button></>}>
        {editUser && (
          <div className="space-y-3">
            <Input label="Nome Completo" value={editUser.name} onChange={(e) => setEditUser({ ...editUser, name: e.target.value })} />
            <Select label="Perfil de Acesso (RBAC)" value={editUser.role} onChange={(e) => setEditUser({ ...editUser, role: e.target.value })}>
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </Select>
            <Select label="Laboratório Vinculado" value={editUser.laboratory || ''} onChange={(e) => setEditUser({ ...editUser, laboratory: e.target.value })}>
              <option value="">Todos / Sede</option>
              {data.laboratories.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
            </Select>
            <Select label="Status da Conta" value={editUser.active === false ? 'false' : 'true'} onChange={(e) => setEditUser({ ...editUser, active: e.target.value === 'true' })}>
              <option value="true">Ativo</option>
              <option value="false">Inativo (Bloqueado)</option>
            </Select>
          </div>
        )}
      </Modal>
    </div>
  );
};

// =============================================================================
// 22. MÓDULO: CONFIGURAÇÕES (PARÂMETROS, MY LIMS, DADOS DEMO & BACKUP)
// =============================================================================
const SettingsView = () => {
  const { data, can, logAudit, toast, seedDemoData, clearDemoData, hasDemoData, loadingSeed, confirm } = useOceanus();
  const [form, setForm] = useState({
    companyName: data.settings?.companyName || 'Centro de Biologia Experimental Oceanus',
    reagentAlertDays: data.settings?.reagentAlertDays ?? 60,
    calibrationAlertDays: data.settings?.calibrationAlertDays ?? 30,
    caAlertDays: data.settings?.caAlertDays ?? 45,
    myLimsEnabled: data.settings?.myLimsEnabled || false,
    myLimsEndpoint: data.settings?.myLimsEndpoint || '',
    myLimsNote: data.settings?.myLimsNote || 'Integração preparada para conexão futura via API oficial autorizada.'
  });

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await setDoc(getPublicDoc(COLLECTIONS.SETTINGS, 'global'), { ...form, updatedAt: new Date().toISOString() }, { merge: true });
      await logAudit('Configuração', 'settings', 'Parâmetros globais atualizados', data.settings, form);
      toast('Configurações salvas!');
    } catch (err) {
      toast('Erro: ' + err.message, 'error');
    }
  };

  const handleExportBackup = () => {
    const backup = { exportedAt: new Date().toISOString(), app: 'OCEANUS FLOW', ...data };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `oceanus_flow_backup_${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Backup JSON gerado com sucesso!');
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Configurações do Sistema" subtitle="Parâmetros de alerta, preparação para integração my LIMS e governança de dados." />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#092344] dark:text-white flex items-center gap-2"><SlidersHorizontal className="w-4 h-4 text-[#078DBB]" /> Parâmetros Operacionais & Alertas</h3>
          <Input label="Nome da Instituição" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Input label="Alerta Reagentes (dias)" type="number" value={form.reagentAlertDays} onChange={(e) => setForm({ ...form, reagentAlertDays: Number(e.target.value) })} />
            <Input label="Alerta Calibração (dias)" type="number" value={form.calibrationAlertDays} onChange={(e) => setForm({ ...form, calibrationAlertDays: Number(e.target.value) })} />
            <Input label="Alerta CA EPI (dias)" type="number" value={form.caAlertDays} onChange={(e) => setForm({ ...form, caAlertDays: Number(e.target.value) })} />
          </div>
          {can('settings', 'edit') && <Button variant="primary" icon={Save} onClick={handleSave}>Salvar Parâmetros</Button>}
        </Card>

        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#092344] dark:text-white flex items-center gap-2"><RefreshCw className="w-4 h-4 text-[#078DBB]" /> Integração my LIMS</h3>
            <Badge variant={form.myLimsEnabled ? 'amber' : 'slate'}>{form.myLimsEnabled ? 'Aguardando API' : 'Em Stand-by'}</Badge>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            O OCEANUS FLOW não recria o fluxo de gestão de amostras do <strong>my LIMS</strong> e não assume acesso automático à API. Esta estrutura está preparada para futura conexão oficial autorizada.
          </p>
          <Input label="Endpoint API Oficial (futuro)" placeholder="https://api.mylims..." value={form.myLimsEndpoint} onChange={(e) => setForm({ ...form, myLimsEndpoint: e.target.value })} />
          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <input type="checkbox" checked={form.myLimsEnabled} onChange={(e) => setForm({ ...form, myLimsEnabled: e.target.checked })} />
            Preparar arquitetura de sincronização futura (sem chamadas ativas)
          </label>
          {can('settings', 'edit') && <Button variant="secondary" icon={Save} onClick={handleSave}>Atualizar Configuração</Button>}
        </Card>

        <Card className="p-5 space-y-3 lg:col-span-2">
          <h3 className="text-sm font-bold text-[#092344] dark:text-white flex items-center gap-2"><Database className="w-4 h-4 text-[#078DBB]" /> Governança de Dados, Backup e Demonstração</h3>
          <p className="text-xs text-slate-500">Todos os registros de demonstração recebem o selo explícito <Badge variant="demo">DEMO</Badge> e podem ser removidos sem afetar nenhum registro real da Oceanus.</p>
          <div className="flex flex-wrap gap-2.5 pt-1">
            <Button variant="secondary" size="sm" icon={Download} onClick={handleExportBackup}>Exportar Backup Completo (JSON)</Button>
            {can('settings', 'edit') && (
              <>
                <Button variant="ocean" size="sm" icon={Sparkles} disabled={loadingSeed} onClick={seedDemoData}>
                  {loadingSeed ? 'Processando...' : 'Carregar Dados Demo (Oceanus)'}
                </Button>
                {hasDemoData && (
                  <Button
                    variant="danger"
                    size="sm"
                    icon={Trash2}
                    disabled={loadingSeed}
                    onClick={() => confirm({
                      title: 'Remover Dados de Demonstração',
                      message: 'Todos os registros marcados como DEMO serão excluídos permanentemente. Registros reais serão preservados.',
                      danger: true,
                      confirmLabel: 'Remover Dados Demo',
                      onConfirm: clearDemoData
                    })}
                  >
                    Remover Todos os Dados Demo
                  </Button>
                )}
              </>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

// =============================================================================
// 23. MÓDULO: HISTÓRICO DE ATUALIZAÇÕES (CHANGELOG)
// =============================================================================
const ChangelogView = () => {
  const { data, can, userProfile, toast } = useOceanus();
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ version: '1.6.0', title: '', type: 'Melhoria', description: '' });

  const baseReleases = [
    { id: 'base-5', version: '1.5.0', date: '2026-12-25', type: 'Lançamento', title: 'Inteligência Gerencial, 18 Relatórios e Auditoria', description: 'Dashboard clicável com Recharts, 18 relatórios exportáveis (PDF/Excel/CSV), trilha de auditoria imutável com diff antes/depois e alertas automáticos.' },
    { id: 'base-4', version: '1.4.0', date: '2026-12-24', type: 'Módulo', title: 'Equipamentos, Calibrações e Manutenção', description: 'Integração completa entre inventário patrimonial, calibrações metrológicas e ordens de serviço com sincronização de status.' },
    { id: 'base-3', version: '1.3.0', date: '2026-12-23', type: 'Módulo', title: 'Solicitações, Compras, Fornecedores e Logística', description: 'Fluxo de solicitações multi-item, inteligência automática de reposição, comparação de cotações, recebimento integrado e operações de campo.' },
    { id: 'base-2', version: '1.2.0', date: '2026-12-22', type: 'Módulo', title: 'Gestão de Materiais, Reagentes FEFO, EPIs e Kits', description: 'Controle por lote com bloqueio automático de reagentes vencidos, gestão de CA/entregas de EPIs e montagem atômica de kits de coleta.' },
    { id: 'base-1', version: '1.0.0', date: '2026-12-20', type: 'Fundação', title: 'Arquitetura Base OCEANUS FLOW', description: 'Identidade visual Oceanus, modo claro/escuro, autenticação segura, RBAC em 7 perfis e banco de dados em tempo real.' }
  ];

  const allReleases = [...data.changelog, ...baseReleases].sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await addDoc(getPublicCol(COLLECTIONS.CHANGELOG), { ...form, date: todayISO(), author: userProfile?.name || 'Admin' });
    setModal(false);
    setForm({ version: '', title: '', type: 'Melhoria', description: '' });
    toast('Nota de atualização publicada!');
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Histórico de Atualizações"
        subtitle="Registro evolutivo de versões, módulos e melhorias da plataforma OCEANUS FLOW."
        actions={can('changelog', 'create') && <Button variant="primary" size="sm" icon={Plus} onClick={() => setModal(true)}>Publicar Nota</Button>}
      />
      <div className="space-y-3">
        {allReleases.map((rel) => (
          <Card key={rel.id} className="p-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Badge variant="blue">v{rel.version}</Badge>
                <Badge variant={rel.type === 'Lançamento' ? 'emerald' : 'slate'}>{rel.type}</Badge>
                <h3 className="font-bold text-sm text-[#092344] dark:text-white">{rel.title}</h3>
              </div>
              <span className="text-xs text-slate-400">{formatDate(rel.date)}</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{rel.description}</p>
          </Card>
        ))}
      </div>
      <Modal open={modal} onClose={() => setModal(false)} title="Publicar Nota de Atualização" size="md" footer={<><Button variant="secondary" onClick={() => setModal(false)}>Cancelar</Button><Button variant="primary" onClick={handleAdd}>Publicar</Button></>}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input label="Versão" value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} />
            <Select label="Tipo" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="Melhoria">Melhoria</option><option value="Módulo">Módulo</option><option value="Correção">Correção</option><option value="Segurança">Segurança</option>
            </Select>
          </div>
          <Input label="Título" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <Textarea label="Descrição" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
      </Modal>
    </div>
  );
};

// =============================================================================
// 24. APLICATIVO PRINCIPAL (SHELL, AUTH, SYNC REAL-TIME, PESQUISA GLOBAL, ALERTAS)
// =============================================================================
const LiveDateTime = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const date = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric'
  }).format(now);
  const time = new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
  }).format(now);

  return (
    <div className="px-4 py-1.5 border-b border-slate-200/70 dark:border-slate-700/60 bg-white/70 dark:bg-[#0D1E33]/70 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 print:hidden">
      <div className="flex items-center gap-1.5 min-w-0">
        <Calendar className="w-3.5 h-3.5 text-[#078DBB] shrink-0" />
        <span className="capitalize">{date}</span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <Clock className="w-3.5 h-3.5 text-[#078DBB]" />
        <time>{time}</time>
      </div>
    </div>
  );
};

function OceanusFlowApp() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [activeModule, setActiveModule] = useState('dashboard');
  const [modulePreset, setModulePreset] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountModal, setAccountModal] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', email: '', password: '', authMode: 'profile' });
  const [loadingSeed, setLoadingSeed] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState({ open: false });

  // Estado sincronizado em tempo real do Firestore
  const [data, setData] = useState({
    users: [], laboratories: [], categories: [], materials: [], reagentLots: [],
    movements: [], requests: [], purchases: [], suppliers: [], epiDeliveries: [],
    containers: [], kits: [], equipment: [], maintenances: [], calibrations: [],
    fieldOps: [], notifications: [], auditLogs: [], settings: {}, changelog: []
  });

  // Sistema de Toast elegante (sem alert/confirm)
  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4200);
  }, []);

  const confirm = useCallback((opts) => {
    setConfirmState({ open: true, ...opts });
  }, []);

  // Alternar Dark Mode no container raiz
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  // (1) REGRA 3 OBRIGATÓRIA: Inicialização e Autenticação PRIMEIRO
  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Erro na autenticação inicial:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setCurrentUser(u);
      setAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // (2) REGRA 3 OBRIGATÓRIA: Sincronização em tempo real com guarda if (!user) return;
  useEffect(() => {
    if (!currentUser || !db) return;

    const sub = (colName, stateKey, mapFn) => onSnapshot(
      getPublicCol(colName),
      (snap) => {
        const docs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setData((prev) => ({ ...prev, [stateKey]: mapFn ? mapFn(docs) : docs }));
      },
      (err) => console.error(`Erro ao escutar coleção ${colName}:`, err)
    );

    const unsubs = [
      sub(COLLECTIONS.USERS, 'users'),
      sub(COLLECTIONS.LABS, 'laboratories'),
      sub(COLLECTIONS.CATEGORIES, 'categories'),
      sub(COLLECTIONS.MATERIALS, 'materials'),
      sub(COLLECTIONS.REAGENT_LOTS, 'reagentLots'),
      sub(COLLECTIONS.MOVEMENTS, 'movements'),
      sub(COLLECTIONS.REQUESTS, 'requests'),
      sub(COLLECTIONS.PURCHASES, 'purchases'),
      sub(COLLECTIONS.SUPPLIERS, 'suppliers'),
      sub(COLLECTIONS.EPI_DELIVERIES, 'epiDeliveries'),
      sub(COLLECTIONS.CONTAINERS, 'containers'),
      sub(COLLECTIONS.KITS, 'kits'),
      sub(COLLECTIONS.EQUIPMENT, 'equipment'),
      sub(COLLECTIONS.MAINTENANCE, 'maintenances'),
      sub(COLLECTIONS.CALIBRATIONS, 'calibrations'),
      sub(COLLECTIONS.FIELD_OPS, 'fieldOps'),
      sub(COLLECTIONS.NOTIFICATIONS, 'notifications'),
      sub(COLLECTIONS.AUDIT, 'auditLogs'),
      sub(COLLECTIONS.CHANGELOG, 'changelog'),
      onSnapshot(
        getPublicDoc(COLLECTIONS.SETTINGS, 'global'),
        (snap) => { if (snap.exists()) setData((prev) => ({ ...prev, settings: snap.data() })); },
        (err) => console.error('Erro ao carregar configurações:', err)
      )
    ];

    return () => unsubs.forEach((fn) => fn && fn());
  }, [currentUser]);

  // Perfil do usuário atual (auto-registro do 1º usuário como Superadministrador)
  const userProfile = useMemo(() => {
    if (!currentUser) return null;
    const found = data.users.find((u) => u.id === currentUser.uid);
    if (found) return found;
    return {
      id: currentUser.uid,
      name: currentUser.displayName || currentUser.email || 'Administrador Oceanus',
      email: currentUser.email || '',
      role: 'Superadministrador',
      laboratory: 'Almoxarifado Central',
      active: true
    };
  }, [currentUser, data.users]);

  useEffect(() => {
    if (!currentUser || !db || data.users.some((u) => u.id === currentUser.uid)) return;
    // Registra usuário autenticado na coleção users após primeiro carregamento
    const timer = setTimeout(async () => {
      try {
        const isFirstUser = data.users.length === 0;
        await setDoc(getPublicDoc(COLLECTIONS.USERS, currentUser.uid), {
          name: currentUser.displayName || currentUser.email || (isFirstUser ? 'Superadministrador Oceanus' : 'Colaborador Oceanus'),
          email: currentUser.email || '',
          role: isFirstUser ? 'Superadministrador' : 'Técnico',
          laboratory: '',
          active: true,
          createdAt: new Date().toISOString()
        }, { merge: true });
      } catch (err) {
        console.error('Erro ao registrar perfil inicial:', err);
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, [currentUser, data.users]);

  // Verificação RBAC centralizada
  const can = useCallback((moduleKey, action) => {
    if (!userProfile || userProfile.active === false) return false;
    const roleMap = ROLE_PERMISSIONS[userProfile.role] || {};
    const perms = roleMap[moduleKey] || [];
    return perms.includes(action);
  }, [userProfile]);

  // Logger de Auditoria centralizado
  const logAudit = useCallback(async (action, moduleKey, record, before = null, after = null) => {
    if (!currentUser || !db) return;
    try {
      await addDoc(getPublicCol(COLLECTIONS.AUDIT), {
        userId: currentUser.uid,
        userName: userProfile?.name || 'Usuário',
        role: userProfile?.role || 'Desconhecido',
        action,
        module: moduleKey,
        record: String(record || ''),
        before: before ? JSON.parse(JSON.stringify(before)) : null,
        after: after ? JSON.parse(JSON.stringify(after)) : null,
        timestamp: new Date().toISOString()
      });
    } catch (err) {
      console.error('Erro ao gravar auditoria:', err);
    }
  }, [currentUser, userProfile]);

  // Motor Atômico de Movimentação de Estoque (com controle de concorrência via runTransaction + FEFO/Bloqueio)
  const registerMovement = useCallback(async ({ materialId, lotId = null, type, quantity, origin, destination, laboratory, justification, documentRef }) => {
    const qty = Number(quantity);
    if (!qty || qty <= 0) throw new Error('A quantidade deve ser maior que zero.');
    if (!materialId) throw new Error('Material inválido para movimentação.');

    const isEntry = type.startsWith('Entrada') || type === 'Ajuste de inventário';
    let movementRecord = null;

    await runTransaction(db, async (tx) => {
      const mRef = getPublicDoc(COLLECTIONS.MATERIALS, materialId);
      const mSnap = await tx.get(mRef);
      if (!mSnap.exists()) throw new Error('Material não encontrado no banco de dados.');
      const mat = mSnap.data();

      // Exige lote se for reagente e houver lotes cadastrados
      const hasLots = data.reagentLots.some((l) => l.materialId === materialId);
      if (mat.category === 'Reagentes' && hasLots && !lotId && !isEntry) {
        throw new Error('Operação bloqueada: reagentes com controle por lote exigem selecionar o lote (FEFO).');
      }

      let lotNumber = '';
      if (lotId) {
        const lRef = getPublicDoc(COLLECTIONS.REAGENT_LOTS, lotId);
        const lSnap = await tx.get(lRef);
        if (!lSnap.exists()) throw new Error('Lote de reagente não encontrado.');
        const lot = lSnap.data();
        lotNumber = lot.lotNumber;
        const isExpired = (daysUntil(lot.expiryDate) ?? 1) < 0;
        if (isExpired && type === 'Saída por consumo') {
          throw new Error(`BLOQUEIO: O lote ${lotNumber} está vencido e não pode ser consumido.`);
        }
        const curLotQty = Number(lot.currentQty) || 0;
        if (!isEntry && curLotQty < qty) throw new Error(`Saldo insuficiente no lote ${lotNumber} (disponível: ${curLotQty}).`);
        tx.update(lRef, { currentQty: isEntry ? curLotQty + qty : curLotQty - qty });
      }

      const curMatQty = Number(mat.currentQty) || 0;
      if (!isEntry && curMatQty < qty) throw new Error(`Saldo insuficiente de "${mat.name}" (disponível: ${curMatQty} ${mat.measureUnit}).`);
      const newMatQty = isEntry ? curMatQty + qty : curMatQty - qty;
      tx.update(mRef, { currentQty: newMatQty, updatedAt: new Date().toISOString() });

      movementRecord = {
        code: genCode('MOV'),
        materialId,
        materialCode: mat.code,
        materialName: mat.name,
        lotId: lotId || '',
        lotNumber,
        quantity: qty,
        measureUnit: mat.measureUnit || 'un',
        unitCost: Number(mat.unitCost) || 0,
        totalValue: qty * (Number(mat.unitCost) || 0),
        type,
        origin: origin || mat.location || 'Almoxarifado',
        destination: destination || laboratory || mat.laboratory,
        laboratory: laboratory || mat.laboratory,
        responsible: userProfile?.name || 'Usuário',
        timestamp: new Date().toISOString(),
        justification: justification || '',
        documentRef: documentRef || '',
        isDemo: false
      };
    });

    if (movementRecord) {
      await addDoc(getPublicCol(COLLECTIONS.MOVEMENTS), movementRecord);
      await logAudit(isEntry ? 'Entrada Estoque' : 'Saída Estoque', 'movements', `${movementRecord.code} — ${movementRecord.materialName} (${isEntry ? '+' : '-'}${qty})`, null, movementRecord);
      toast(`Movimentação ${movementRecord.code} registrada!`);
    }
  }, [data.reagentLots, userProfile, logAudit, toast]);

  // Alertas em tempo real derivados do banco
  const liveAlerts = useMemo(() => {
    const alerts = [];
    const rDays = Number(data.settings?.reagentAlertDays) || 60;
    const cDays = Number(data.settings?.calibrationAlertDays) || 30;
    const caDays = Number(data.settings?.caAlertDays) || 45;

    data.materials.forEach((m) => {
      const s = classifyStock(m);
      if (s.key === 'zerado') alerts.push({ id: `z-${m.id}`, severity: 'rose', title: `Estoque Zerado: ${m.name}`, desc: `${m.code} • ${m.laboratory}`, target: 'inventory', filter: { status: 'zerado' } });
      else if (s.key === 'critico') alerts.push({ id: `c-${m.id}`, severity: 'amber', title: `Abaixo do Mínimo: ${m.name}`, desc: `Saldo ${m.currentQty} / Mín ${m.minQty}`, target: 'inventory', filter: { status: 'critico' } });
      if (m.category === 'EPIs' && m.caValidity) {
        const d = daysUntil(m.caValidity);
        if (d !== null && d <= caDays) alerts.push({ id: `ca-${m.id}`, severity: d < 0 ? 'rose' : 'amber', title: `CA ${d < 0 ? 'Vencido' : 'próximo do venc.'}: ${m.name}`, desc: `CA ${m.caNumber} • ${formatDate(m.caValidity)}`, target: 'epis', filter: {} });
      }
    });

    data.reagentLots.forEach((l) => {
      if (Number(l.currentQty) <= 0) return;
      const d = daysUntil(l.expiryDate);
      if (d !== null && d < 0) alerts.push({ id: `exp-${l.id}`, severity: 'rose', title: `Reagente Vencido: ${l.commercialName || l.chemicalName}`, desc: `Lote ${l.lotNumber} — Bloqueado`, target: 'reagents', filter: { filter: 'expired' } });
      else if (d !== null && d <= rDays) alerts.push({ id: `expi-${l.id}`, severity: 'amber', title: `Vence em ${d}d: ${l.commercialName || l.chemicalName}`, desc: `Lote ${l.lotNumber}`, target: 'reagents', filter: { filter: 'expiring' } });
    });

    data.calibrations.forEach((c) => {
      const d = daysUntil(c.nextDate);
      if (d !== null && d <= cDays) alerts.push({ id: `cal-${c.id}`, severity: d < 0 ? 'rose' : 'amber', title: `Calibração ${d < 0 ? 'Vencida' : `em ${d}d`}: ${c.equipmentName}`, desc: c.assetCode, target: 'maintenance', filter: {} });
    });

    const pReqs = data.requests.filter((r) => r.status === 'Pendente').length;
    if (pReqs > 0) alerts.push({ id: 'reqs-p', severity: 'blue', title: `${pReqs} Solicitação(ões) Pendente(s)`, desc: 'Aguardando análise do almoxarifado', target: 'requests', filter: { status: 'Pendente' } });

    return alerts;
  }, [data]);

  // Inicializar 9 laboratórios oficiais da Oceanus
  const initializeOceanusLabs = useCallback(async () => {
    setLoadingSeed(true);
    try {
      const batch = writeBatch(db);
      OCEANUS_DEFAULT_LABS.forEach((lab) => {
        if (!data.laboratories.some((x) => x.name === lab.name)) {
          const ref = doc(getPublicCol(COLLECTIONS.LABS));
          batch.set(ref, { ...lab, createdAt: todayISO(), isDemo: false });
        }
      });
      await batch.commit();
      await logAudit('Cadastro', 'laboratories', 'Inicialização dos 9 laboratórios Oceanus');
      toast('9 Laboratórios de referência Oceanus criados!');
    } catch (err) {
      toast('Erro: ' + err.message, 'error');
    } finally {
      setLoadingSeed(false);
    }
  }, [data.laboratories, logAudit, toast]);

  // Carregar dados de demonstração CLARAMENTE IDENTIFICADOS (isDemo: true)
  const seedDemoData = useCallback(async () => {
    setLoadingSeed(true);
    try {
      const batch = writeBatch(db);
      // 1. Labs se vazio
      if (data.laboratories.length === 0) {
        OCEANUS_DEFAULT_LABS.forEach((lab) => {
          batch.set(doc(getPublicCol(COLLECTIONS.LABS)), { ...lab, createdAt: todayISO(), isDemo: true });
        });
      }

      // 2. Fornecedores Demo
      const sup1 = doc(getPublicCol(COLLECTIONS.SUPPLIERS));
      const sup2 = doc(getPublicCol(COLLECTIONS.SUPPLIERS));
      batch.set(sup1, { corporateName: 'Merck S.A. (DEMO)', tradeName: 'Merck', cnpj: '33.069.212/0001-84', contact: 'Atendimento Analítico', email: 'vendas@merck-demo.example', phone: '(11) 3000-0001', products: 'Reagentes Suprapur, Padrões ICP, HPLC', isDemo: true, createdAt: todayISO() });
      batch.set(sup2, { corporateName: 'Hexis Científica Ltda (DEMO)', tradeName: 'Hexis Científica', cnpj: '53.276.010/0001-10', contact: 'Comercial Ambiental', email: 'contato@hexis-demo.example', phone: '(11) 3000-0002', products: 'Vidrarias, Filtros, Sondas, Consumíveis', isDemo: true, createdAt: todayISO() });

      // 3. Materiais Demo
      const m1 = doc(getPublicCol(COLLECTIONS.MATERIALS));
      const m2 = doc(getPublicCol(COLLECTIONS.MATERIALS));
      const m3 = doc(getPublicCol(COLLECTIONS.MATERIALS));
      const m4 = doc(getPublicCol(COLLECTIONS.MATERIALS));
      const m5 = doc(getPublicCol(COLLECTIONS.MATERIALS));
      const m6 = doc(getPublicCol(COLLECTIONS.MATERIALS));

      batch.set(m1, { code: 'DEMO-REA01', name: 'Ácido Nítrico Suprapur 65%', category: 'Reagentes', brand: 'Merck', manufacturer: 'Merck', supplier: 'Merck', measureUnit: 'L', currentQty: 8, minQty: 4, maxQty: 20, safetyQty: 2, unitCost: 420, location: 'Armário Ácidos A1', unit: 'Matriz', laboratory: 'Metais', status: 'Ativo', isDemo: true, createdAt: todayISO() });
      batch.set(m2, { code: 'DEMO-REA02', name: 'Metanol Grau HPLC', category: 'Reagentes', brand: 'Sigma-Aldrich', manufacturer: 'Sigma', supplier: 'Merck', measureUnit: 'L', currentQty: 3, minQty: 6, maxQty: 24, safetyQty: 2, unitCost: 265, location: 'Armário Inflamáveis B2', unit: 'Matriz', laboratory: 'Cromatografia', status: 'Ativo', isDemo: true, createdAt: todayISO() });
      batch.set(m3, { code: 'DEMO-CON01', name: 'Ponteira Filtrada 1000 µL (Rack 96un)', category: 'Ponteiras', brand: 'Axygen', manufacturer: 'Corning', supplier: 'Hexis Científica', measureUnit: 'cx', currentQty: 18, minQty: 10, maxQty: 40, safetyQty: 3, unitCost: 58, location: 'Prateleira C3', unit: 'Matriz', laboratory: 'Microbiologia', status: 'Ativo', isDemo: true, createdAt: todayISO() });
      batch.set(m4, { code: 'DEMO-CON02', name: 'Membrana Éster de Celulose 0,45 µm', category: 'Membranas', brand: 'Millipore', manufacturer: 'Merck', supplier: 'Merck', measureUnit: 'cx', currentQty: 0, minQty: 5, maxQty: 15, safetyQty: 2, unitCost: 390, location: 'Gaveteiro M1', unit: 'Matriz', laboratory: 'Físico-Química', status: 'Ativo', isDemo: true, createdAt: todayISO() });
      batch.set(m5, { code: 'DEMO-EPI01', name: 'Luva Nitrílica Sem Pó (cx c/ 100)', category: 'EPIs', manufacturer: 'Supermax', caNumber: '40123', caValidity: '2027-06-30', model: 'Azul Descartável', size: 'M', measureUnit: 'cx', currentQty: 34, minQty: 15, maxQty: 60, safetyQty: 5, unitCost: 32, location: 'Almoxarifado EPI', unit: 'Matriz', laboratory: 'Almoxarifado Central', status: 'Ativo', isDemo: true, createdAt: todayISO() });
      batch.set(m6, { code: 'DEMO-EPI02', name: 'Óculos de Proteção Ampla Visão', category: 'EPIs', manufacturer: '3M', caNumber: '11268', caValidity: '2027-01-12', model: 'Antiembaçante', size: 'Único', measureUnit: 'un', currentQty: 12, minQty: 10, maxQty: 30, safetyQty: 4, unitCost: 48, location: 'Almoxarifado EPI', unit: 'Matriz', laboratory: 'Almoxarifado Central', status: 'Ativo', isDemo: true, createdAt: todayISO() });

      // 4. Lotes de Reagentes (incluindo 1 FEFO próximo do venc. e 1 VENCIDO p/ testar bloqueio)
      const plus25 = new Date(Date.now() + 25 * 86400000).toISOString().slice(0, 10);
      const minus15 = new Date(Date.now() - 15 * 86400000).toISOString().slice(0, 10);
      const plus300 = new Date(Date.now() + 300 * 86400000).toISOString().slice(0, 10);

      batch.set(doc(getPublicCol(COLLECTIONS.REAGENT_LOTS)), { materialId: m1.id, chemicalName: 'Ácido Nítrico', commercialName: 'Ácido Nítrico Suprapur 65%', formula: 'HNO3', casNumber: '7697-37-2', purity: 'Suprapur', concentration: '65%', manufacturer: 'Merck', lotNumber: 'K549182', expiryDate: plus25, originalQty: 4, currentQty: 3, measureUnit: 'L', storageCondition: 'Armário de Ácidos / Corrosivos', storageLocation: 'A1', laboratory: 'Metais', isDemo: true });
      batch.set(doc(getPublicCol(COLLECTIONS.REAGENT_LOTS)), { materialId: m1.id, chemicalName: 'Ácido Nítrico', commercialName: 'Ácido Nítrico Suprapur 65%', formula: 'HNO3', casNumber: '7697-37-2', purity: 'Suprapur', concentration: '65%', manufacturer: 'Merck', lotNumber: 'K612098', expiryDate: plus300, originalQty: 5, currentQty: 5, measureUnit: 'L', storageCondition: 'Armário de Ácidos / Corrosivos', storageLocation: 'A1', laboratory: 'Metais', isDemo: true });
      batch.set(doc(getPublicCol(COLLECTIONS.REAGENT_LOTS)), { materialId: m2.id, chemicalName: 'Metanol', commercialName: 'Metanol Grau HPLC', formula: 'CH3OH', casNumber: '67-56-1', purity: 'HPLC ≥99.9%', manufacturer: 'Sigma', lotNumber: 'STBJ1120', expiryDate: minus15, originalQty: 2, currentQty: 1, measureUnit: 'L', storageCondition: 'Armário de Inflamáveis', storageLocation: 'B2', laboratory: 'Cromatografia', isDemo: true });

      // 5. Frascarias & Kit
      const c1 = doc(getPublicCol(COLLECTIONS.CONTAINERS));
      const c2 = doc(getPublicCol(COLLECTIONS.CONTAINERS));
      batch.set(c1, { code: 'DEMO-FRS1', type: 'Frasco Âmbar', material: 'Vidro Borossilicato', volume: '1000 mL', color: 'Âmbar', cap: 'Rosca PTFE', preservative: 'HCl 1:1', matrix: 'Água superficial', parameters: 'Óleos, Graxas, HPA', currentQty: 60, minQty: 20, isDemo: true });
      batch.set(c2, { code: 'DEMO-FRS2', type: 'Frasco Estéril', material: 'Polipropileno', volume: '500 mL', color: 'Transparente', cap: 'Lacre estéril', preservative: 'Tiossulfato de Sódio', matrix: 'Água / Efluente', parameters: 'Coliformes, Microbiologia', currentQty: 45, minQty: 20, isDemo: true });
      batch.set(doc(getPublicCol(COLLECTIONS.KITS)), { code: 'DEMO-KIT1', name: 'Kit Coleta Água Superficial (Demo)', matrix: 'Água superficial', routeRef: 'Roteiro Baía / Estuário', readyQty: 8, components: [{ containerId: c1.id, name: 'Frasco Âmbar 1000 mL (Âmbar)', qty: 2 }, { containerId: c2.id, name: 'Frasco Estéril 500 mL (Transparente)', qty: 1 }], isDemo: true });

      // 6. Equipamentos e Calibração
      const eq1 = doc(getPublicCol(COLLECTIONS.EQUIPMENT));
      const eq2 = doc(getPublicCol(COLLECTIONS.EQUIPMENT));
      const eq3 = doc(getPublicCol(COLLECTIONS.EQUIPMENT));
      batch.set(eq1, { assetCode: 'OCN-001', name: 'Cromatógrafo a Gás GC-MS', manufacturer: 'Agilent', model: '8890 / 5977B', serialNumber: 'US2049102', laboratory: 'Cromatografia', unit: 'Matriz', location: 'Sala 04', acquisitionDate: '2024-03-10', acquisitionValue: 485000, status: 'Em utilização', isDemo: true });
      batch.set(eq2, { assetCode: 'OCN-002', name: 'Balança Analítica 0,0001g', manufacturer: 'Shimadzu', model: 'ATX224R', serialNumber: 'D4589122', laboratory: 'Físico-Química', unit: 'Matriz', location: 'Bancada 02', acquisitionDate: '2023-08-18', acquisitionValue: 18500, status: 'Disponível', isDemo: true });
      batch.set(eq3, { assetCode: 'OCN-003', name: 'Espectrofotômetro ICP-OES', manufacturer: 'PerkinElmer', model: 'Avio 200', serialNumber: 'PE220891', laboratory: 'Metais', unit: 'Matriz', location: 'Sala 07', acquisitionDate: '2022-11-05', acquisitionValue: 390000, status: 'Em manutenção', isDemo: true });

      batch.set(doc(getPublicCol(COLLECTIONS.CALIBRATIONS)), { equipmentId: eq2.id, assetCode: 'OCN-002', equipmentName: 'Balança Analítica 0,0001g', lastDate: '2026-01-10', nextDate: plus25, company: 'RBC Metrologia (Demo)', certificate: 'CERT-2026-881', result: 'Aprovado', isDemo: true });
      batch.set(doc(getPublicCol(COLLECTIONS.MAINTENANCE)), { equipmentId: eq3.id, assetCode: 'OCN-003', equipmentName: 'Espectrofotômetro ICP-OES', type: 'Corretiva', scheduledDate: todayISO(), company: 'PerkinElmer Brasil', serviceOrder: 'OS-2026-104', cost: 4800, description: 'Substituição de tocha e calibração óptica.', status: 'Em andamento', isDemo: true });

      // 7. Movimentações históricas p/ gráficos
      ['2026-09', '2026-10', '2026-11', '2026-12'].forEach((mo, idx) => {
        batch.set(doc(getPublicCol(COLLECTIONS.MOVEMENTS)), { code: `DEMO-IN${idx}`, materialId: m1.id, materialCode: 'DEMO-REA01', materialName: 'Ácido Nítrico Suprapur 65%', quantity: 4 + idx, measureUnit: 'L', totalValue: (4 + idx) * 420, type: 'Entrada por compra', origin: 'Merck', destination: 'Metais', laboratory: 'Metais', responsible: 'Almoxarifado Demo', timestamp: `${mo}-10T10:00:00Z`, justification: 'Reposição mensal demo', documentRef: `NF-${100 + idx}`, isDemo: true });
        batch.set(doc(getPublicCol(COLLECTIONS.MOVEMENTS)), { code: `DEMO-OUT${idx}`, materialId: m3.id, materialCode: 'DEMO-CON01', materialName: 'Ponteira Filtrada 1000 µL (Rack 96un)', quantity: 6 + idx * 2, measureUnit: 'cx', totalValue: (6 + idx * 2) * 58, type: 'Saída por consumo', origin: 'Almoxarifado', destination: 'Microbiologia', laboratory: idx % 2 === 0 ? 'Microbiologia' : 'Cromatografia', responsible: 'Técnico Demo', timestamp: `${mo}-18T14:30:00Z`, justification: 'Consumo analítico demo', documentRef: `SOL-${200 + idx}`, isDemo: true });
      });

      // 8. Solicitação Pendente e Pedido
      batch.set(doc(getPublicCol(COLLECTIONS.REQUESTS)), { code: 'DEMO-SOL1', requesterName: 'Analista Ambiental (Demo)', requesterId: 'demo-user', laboratory: 'Microbiologia', unit: 'Matriz', priority: 'Alta', justification: 'Aumento de coletas semanais', status: 'Pendente', date: todayISO(), createdAt: new Date().toISOString(), items: [{ materialId: m3.id, code: 'DEMO-CON01', name: 'Ponteira Filtrada 1000 µL (Rack 96un)', category: 'Ponteiras', measureUnit: 'cx', requestedQty: 4, fulfilledQty: 0, availableAtReq: 18 }], timeline: [{ date: new Date().toISOString(), actor: 'Analista Demo', status: 'Pendente', note: 'Criada para demonstração.' }], isDemo: true });
      batch.set(doc(getPublicCol(COLLECTIONS.PURCHASES)), { code: 'DEMO-PED1', materialId: m4.id, materialName: 'Membrana Éster de Celulose 0,45 µm', quantity: 10, unitPrice: 390, totalValue: 3900, supplierName: 'Merck', status: 'Aprovado', createdAt: new Date().toISOString(), isDemo: true });

      await batch.commit();
      await logAudit('Cadastro', 'settings', 'Carga de dados de demonstração (DEMO)');
      toast('Dados de demonstração carregados com selo DEMO!');
    } catch (err) {
      toast('Erro ao carregar dados demo: ' + err.message, 'error');
    } finally {
      setLoadingSeed(false);
    }
  }, [data.laboratories.length, logAudit, toast]);

  // Remover APENAS registros marcados com isDemo === true
  const clearDemoData = useCallback(async () => {
    setLoadingSeed(true);
    try {
      const targetKeys = [
        [COLLECTIONS.MATERIALS, data.materials], [COLLECTIONS.REAGENT_LOTS, data.reagentLots],
        [COLLECTIONS.MOVEMENTS, data.movements], [COLLECTIONS.REQUESTS, data.requests],
        [COLLECTIONS.PURCHASES, data.purchases], [COLLECTIONS.SUPPLIERS, data.suppliers],
        [COLLECTIONS.CONTAINERS, data.containers], [COLLECTIONS.KITS, data.kits],
        [COLLECTIONS.EQUIPMENT, data.equipment], [COLLECTIONS.MAINTENANCE, data.maintenances],
        [COLLECTIONS.CALIBRATIONS, data.calibrations], [COLLECTIONS.LABS, data.laboratories],
        [COLLECTIONS.FIELD_OPS, data.fieldOps], [COLLECTIONS.EPI_DELIVERIES, data.epiDeliveries]
      ];
      const batch = writeBatch(db);
      let count = 0;
      targetKeys.forEach(([col, arr]) => {
        arr.filter((x) => x.isDemo === true).forEach((docItem) => {
          batch.delete(getPublicDoc(col, docItem.id));
          count++;
        });
      });
      await batch.commit();
      await logAudit('Exclusão', 'settings', `Remoção de ${count} registros de demonstração (DEMO)`);
      toast(`${count} registros de demonstração removidos!`);
    } catch (err) {
      toast('Erro ao limpar dados demo: ' + err.message, 'error');
    } finally {
      setLoadingSeed(false);
    }
  }, [data, logAudit, toast]);

  const hasDemoData = useMemo(() => (
    data.materials.some((x) => x.isDemo) || data.equipment.some((x) => x.isDemo) ||
    data.reagentLots.some((x) => x.isDemo) || data.laboratories.some((x) => x.isDemo)
  ), [data]);

  const navigateWithFilter = useCallback((modId, preset = {}) => {
    setModulePreset(preset);
    setActiveModule(modId);
    setSidebarOpen(false);
    setGlobalSearch('');
  }, []);

  // Resultados da Pesquisa Global no Header
  const globalResults = useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (q.length < 2) return [];
    const hits = [];
    data.materials.filter((m) => `${m.code} ${m.name} ${m.category}`.toLowerCase().includes(q)).slice(0, 4).forEach((m) => hits.push({ label: m.name, sub: `${m.code} • Estoque (${m.currentQty} ${m.measureUnit})`, target: 'inventory', filter: { search: m.code } }));
    data.reagentLots.filter((l) => `${l.lotNumber} ${l.commercialName} ${l.casNumber}`.toLowerCase().includes(q)).slice(0, 3).forEach((l) => hits.push({ label: l.commercialName || l.chemicalName, sub: `Lote ${l.lotNumber} • Reagente`, target: 'reagents', filter: {} }));
    data.equipment.filter((e) => `${e.assetCode} ${e.name}`.toLowerCase().includes(q)).slice(0, 3).forEach((e) => hits.push({ label: e.name, sub: `${e.assetCode} • Equipamento`, target: 'equipment', filter: {} }));
    data.requests.filter((r) => `${r.code} ${r.requesterName}`.toLowerCase().includes(q)).slice(0, 2).forEach((r) => hits.push({ label: r.code, sub: `${r.requesterName} • ${r.status}`, target: 'requests', filter: {} }));
    return hits;
  }, [globalSearch, data]);

  // Atualização de perfil / autenticação corporativa (Email/Senha opcional)
  const handleAccountAction = async (e) => {
    e.preventDefault();
    try {
      if (profileForm.authMode === 'profile') {
        await updateDoc(getPublicDoc(COLLECTIONS.USERS, currentUser.uid), { name: profileForm.name.trim() || userProfile.name });
        toast('Nome atualizado com sucesso!');
      } else if (profileForm.authMode === 'login') {
        await signInWithEmailAndPassword(auth, profileForm.email, profileForm.password);
        toast('Login corporativo realizado!');
      } else if (profileForm.authMode === 'register') {
        await createUserWithEmailAndPassword(auth, profileForm.email, profileForm.password);
        toast('Conta criada com sucesso!');
      } else if (profileForm.authMode === 'reset') {
        await sendPasswordResetEmail(auth, profileForm.email);
        toast('E-mail de recuperação enviado!');
      }
      setAccountModal(false);
    } catch (err) {
      toast('Erro na operação: ' + err.message, 'error');
    }
  };

  // Loading state inicial
  if (!authReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#092344] text-white gap-4">
        <OceanusLogo dark />
        <div className="flex items-center gap-2 text-sm text-[#55C7E8]">
          <RefreshCw className="w-4 h-4 animate-spin" /> Conectando à plataforma OCEANUS FLOW...
        </div>
      </div>
    );
  }

    // Informa quando falta configurar o app Web do Firebase no ambiente Vite.
  if (!firebaseApp) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#092344] text-white gap-4 p-6">
        <OceanusLogo dark />
        <div className="max-w-lg rounded-2xl border border-white/15 bg-white/5 p-6 text-center">
          <h1 className="text-lg font-bold">Configuração do Firebase pendente</h1>
          <p className="mt-2 text-sm text-slate-300">Confira a configuração Web do Firebase no início do arquivo src/App.jsx para executar o OCEANUS FLOW.</p>
        </div>
      </div>
    );
  }
// Renderizador de módulos (navigation via switch/case)
  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard': return <DashboardView navigateWithFilter={navigateWithFilter} />;
      case 'requests': return <RequestsView presetFilter={modulePreset} />;
      case 'inventory': return <InventoryView mode="all" presetFilter={modulePreset} />;
      case 'reagents': return <ReagentsView presetFilter={modulePreset} />;
      case 'consumables': return <InventoryView mode="consumables" presetFilter={modulePreset} />;
      case 'epis': return <EPIsView />;
      case 'sampling_kits': return <SamplingKitsView />;
      case 'movements': return <MovementsView />;
      case 'purchases': return <PurchasesView />;
      case 'equipment': return <EquipmentView presetFilter={modulePreset} />;
      case 'maintenance': return <MaintenanceView />;
      case 'laboratories': return <LaboratoriesView navigateWithFilter={navigateWithFilter} />;
      case 'logistics': return <LogisticsView />;
      case 'reports': return <ReportsView />;
      case 'audit': return <AuditView />;
      case 'users': return <UsersView />;
      case 'settings': return <SettingsView />;
      case 'changelog': return <ChangelogView />;
      default: return <DashboardView navigateWithFilter={navigateWithFilter} />;
    }
  };

  const ctxValue = {
    data, currentUser, userProfile, can, logAudit, toast, confirm,
    registerMovement, isDark, seedDemoData, clearDemoData, initializeOceanusLabs,
    loadingSeed, hasDemoData
  };

  return (
    <OceanusContext.Provider value={ctxValue}>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fadeIn { animation: fadeIn 0.2s ease-out; }
        @media print {
          body { background: white !important; }
          aside, header, .print\\:hidden { display: none !important; }
          main { padding: 0 !important; margin: 0 !important; }
        }
      `}</style>

      <div className={`min-h-screen flex ${isDark ? 'bg-[#07111F] text-slate-100' : 'bg-[#F2F5F8] text-[#303B49]'} font-sans antialiased`}>
        {/* Overlay Mobile Sidebar */}
        {sidebarOpen && <div className="fixed inset-0 bg-[#092344]/60 z-40 lg:hidden print:hidden" onClick={() => setSidebarOpen(false)} />}

        {/* Sidebar Corporativa Oceanus */}
        <aside className={`fixed lg:sticky top-0 left-0 z-50 lg:z-30 h-screen bg-[#092344] text-white flex flex-col transition-all duration-200 border-r border-[#075B91]/30 shrink-0 print:hidden ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} ${sidebarCollapsed ? 'lg:w-[76px]' : 'w-[264px]'}`}>
          <div className="h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
            <OceanusLogo dark compact={sidebarCollapsed} />
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"><X className="w-5 h-5" /></button>
          </div>

          <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-4">
            {NAV_SECTIONS.map((sec) => (
              <div key={sec.label}>
                {!sidebarCollapsed && <div className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-widest text-[#55C7E8]/70">{sec.label}</div>}
                <div className="space-y-0.5">
                  {sec.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeModule === item.id;
                    return (
                      <button
                        key={item.id}
                        title={sidebarCollapsed ? item.label : undefined}
                        onClick={() => navigateWithFilter(item.id, {})}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-medium transition-all ${active ? 'bg-linear-to-r from-[#078DBB] to-[#075B91] text-white shadow-md shadow-[#078DBB]/20' : 'text-slate-300 hover:bg-white/10 hover:text-white'} ${sidebarCollapsed ? 'justify-center' : ''}`}
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-[#55C7E8]'}`} />
                        {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="p-3 border-t border-white/10 hidden lg:flex items-center justify-between shrink-0">
            {!sidebarCollapsed && <span className="text-[10px] text-slate-400">v1.5.0 • my LIMS Ready</span>}
            <button onClick={() => setSidebarCollapsed((c) => !c)} className="p-1.5 rounded-lg hover:bg-white/10 text-[#55C7E8] mx-auto lg:mx-0">
              {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
        </aside>

        {/* Área Principal */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header Superior */}
          <header className="sticky top-0 z-20 h-16 bg-white/95 dark:bg-[#0D1E33]/95 backdrop-blur border-b border-slate-200 dark:border-slate-700/70 px-3 sm:px-5 flex items-center justify-between gap-3 shrink-0 print:hidden">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-200">
                <Menu className="w-5 h-5" />
              </button>

              {/* Pesquisa Global */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Pesquisa global (materiais, lotes, equip., pedidos)..."
                  className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl bg-slate-100 dark:bg-[#091526] border border-transparent focus:border-[#078DBB] focus:bg-white dark:focus:bg-[#091526] outline-none transition"
                />
                {globalResults.length > 0 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-[#0D1E33] border border-slate-200 dark:border-slate-700 rounded-2xl shadow-xl p-2 z-50 space-y-1">
                    {globalResults.map((hit, i) => (
                      <button key={i} onClick={() => navigateWithFilter(hit.target, hit.filter)} className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition">
                        <div className="text-xs font-bold text-[#092344] dark:text-white">{hit.label}</div>
                        <div className="text-[11px] text-slate-500">{hit.sub}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button onClick={() => setIsDark((d) => !d)} title="Alternar tema" className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition">
                {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Central de Notificações */}
              <div className="relative">
                <button onClick={() => setNotifOpen((o) => !o)} className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition">
                  <Bell className="w-4 h-4" />
                  {liveAlerts.length > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
                      {liveAlerts.length > 99 ? '99+' : liveAlerts.length}
                    </span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 top-full mt-2 w-80 max-w-[90vw] bg-white dark:bg-[#0D1E33] border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <span className="text-xs font-bold text-[#092344] dark:text-white">Alertas Automáticos ({liveAlerts.length})</span>
                      <button onClick={() => setNotifOpen(false)} className="text-slate-400 hover:text-slate-700"><X className="w-4 h-4" /></button>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                      {liveAlerts.length > 0 ? liveAlerts.map((al) => (
                        <button key={al.id} onClick={() => { navigateWithFilter(al.target, al.filter); setNotifOpen(false); }} className="w-full text-left px-4 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full shrink-0 ${al.severity === 'rose' ? 'bg-rose-500' : al.severity === 'amber' ? 'bg-amber-500' : 'bg-[#078DBB]'}`} />
                            <span className="text-xs font-semibold text-[#092344] dark:text-white truncate">{al.title}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5 pl-4">{al.desc}</p>
                        </button>
                      )) : <div className="p-6 text-center text-xs text-slate-400">Nenhum alerta pendente!</div>}
                    </div>
                  </div>
                )}
              </div>

              {/* Usuário Atual */}
              <button
                onClick={() => { setProfileForm({ name: userProfile?.name || '', email: userProfile?.email || '', password: '', authMode: 'profile' }); setAccountModal(true); }}
                className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition border border-slate-200/70 dark:border-slate-700"
              >
                <div className="w-7 h-7 rounded-lg bg-[#075B91] text-white text-xs font-bold flex items-center justify-center">
                  {(userProfile?.name || 'O')[0].toUpperCase()}
                </div>
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-xs font-bold text-[#092344] dark:text-white max-w-[130px] truncate">{userProfile?.name}</div>
                  <div className="text-[10px] text-[#078DBB] font-semibold">{userProfile?.role}</div>
                </div>
              </button>
            </div>
          </header>

          {/* Data, dia da semana e hora local */}
          <LiveDateTime />

          {/* Faixa persistente avisando se houver dados de demonstração */}
          {hasDemoData && (
            <div className="bg-orange-500/10 border-b border-orange-500/20 px-4 py-1.5 text-[11px] text-orange-800 dark:text-orange-200 flex items-center justify-between gap-2 print:hidden">
              <span><strong>Aviso:</strong> Existem registros marcados como <Badge variant="demo" className="mx-1">DEMO</Badge> nesta base. Você pode removê-los em <strong>Configurações</strong>.</span>
              <button onClick={() => navigateWithFilter('settings', {})} className="font-bold underline shrink-0">Gerenciar</button>
            </div>
          )}

          {/* Conteúdo Dinâmico */}
          <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto min-w-0">
            {renderModule()}
          </main>
        </div>

        {/* Modal Conta & Autenticação Segura */}
        <Modal
          open={accountModal}
          onClose={() => setAccountModal(false)}
          title="Minha Conta & Acesso"
          subtitle="Centro de Biologia Experimental Oceanus"
          size="sm"
          footer={
            <>
              <Button variant="secondary" onClick={() => setAccountModal(false)}>Fechar</Button>
              <Button variant="primary" onClick={handleAccountAction}>Confirmar</Button>
            </>
          }
        >
          <div className="space-y-3">
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#091526] text-[11px] space-y-1">
              <div><strong>Perfil Ativo:</strong> {userProfile?.role}</div>
              <div><strong>User ID:</strong> <span className="font-mono break-all">{currentUser?.uid}</span></div>
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {[{ id: 'profile', label: 'Perfil' }, { id: 'login', label: 'Entrar E-mail' }, { id: 'register', label: 'Criar Conta' }, { id: 'reset', label: 'Recuperar Senha' }].map((m) => (
                <Button key={m.id} variant={profileForm.authMode === m.id ? 'ocean' : 'secondary'} size="xs" onClick={() => setProfileForm({ ...profileForm, authMode: m.id })}>{m.label}</Button>
              ))}
            </div>
            {profileForm.authMode === 'profile' ? (
              <Input label="Nome de Exibição" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
            ) : (
              <>
                <Input label="E-mail Corporativo" type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} />
                {profileForm.authMode !== 'reset' && <Input label="Senha" type="password" value={profileForm.password} onChange={(e) => setProfileForm({ ...profileForm, password: e.target.value })} />}
              </>
            )}
          </div>
        </Modal>

        {/* Diálogo de Confirmação Customizado */}
        <ConfirmDialog state={confirmState} onClose={() => setConfirmState({ open: false })} />

        {/* Toasts Flutuantes */}
        <div className="fixed bottom-4 right-4 z-[60] space-y-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none print:hidden">
          {toasts.map((t) => (
            <div key={t.id} className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-xl border text-xs font-semibold animate-fadeIn ${t.type === 'error' ? 'bg-red-600 text-white border-red-700' : 'bg-[#092344] text-white border-[#078DBB]'}`}>
              {t.type === 'error' ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 text-[#55C7E8] shrink-0" />}
              <span className="leading-snug">{t.message}</span>
            </div>
          ))}
        </div>
      </div>
    </OceanusContext.Provider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <OceanusFlowApp />
    </ErrorBoundary>
  );
}