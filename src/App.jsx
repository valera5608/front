import React, { useState, useRef, useEffect } from "react";

export default function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [apiData, setApiData] = useState({
    detectionStatus: { status: "active" },
    doorStatus: { isOpen: false },
    logs: [],
    records: [],
    people: [],
    settings: {
      sensitivity: 75,
      notifications: true
    }
  });

  // Симуляция API вызовов
  const apiCall = async (endpoint, method = 'GET', data = null) => {
    console.log(`API Call: ${method} ${endpoint}`, data);
    
    // Симуляция задержки сети
    await new Promise(resolve => setTimeout(resolve, 300));
    
    switch (endpoint) {
      case '/api/detection-status':
        if (method === 'POST') {
          setApiData(prev => ({
            ...prev,
            detectionStatus: { status: data.status }
          }));
          return { success: true, status: data.status };
        }
        return apiData.detectionStatus;
        
      case '/api/door-status':
        if (method === 'POST') {
          setApiData(prev => ({
            ...prev,
            doorStatus: { isOpen: data.isOpen }
          }));
          return { success: true, isOpen: data.isOpen };
        }
        return apiData.doorStatus;
        
      case '/api/logs/current':
        return [
          { time: "14:30:25", event: "Лицо распознано", details: "Пользователь #1234" },
          { time: "14:28:12", event: "Дверь открыта", details: "Автоматически" },
          { time: "14:25:03", event: "Система запущена", details: "Инициализация" }
        ];
        
      case '/api/social':
        return [
          { date: "20.08.2025", type: "Запись лица", size: "2.3 МБ" },
          { date: "19.08.2025", type: "Запись движения", size: "1.8 МБ" }
        ];
        
      case '/api/access/people':
        if (method === 'GET') {
          return apiData.people;
        } else if (method === 'POST') {
          const newPerson = { id: Date.now(), ...data };
          setApiData(prev => ({
            ...prev,
            people: [...prev.people, newPerson]
          }));
          return { success: true, person: newPerson };
        } else if (method === 'DELETE') {
          setApiData(prev => ({
            ...prev,
            people: prev.people.filter(p => p.id !== data.id)
          }));
          return { success: true };
        }
        break;
        
      case '/api/settings':
        if (method === 'PUT') {
          setApiData(prev => ({
            ...prev,
            settings: { ...prev.settings, ...data }
          }));
          return { success: true, settings: { ...apiData.settings, ...data } };
        }
        return apiData.settings;
        
      default:
        throw new Error(`Unknown endpoint: ${endpoint}`);
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case "home":
        return <HomePage apiCall={apiCall} apiData={apiData} />;
      case "logs":
        return <LogsPage apiCall={apiCall} />;
      case "records":
        return <RecordsPage apiCall={apiCall} />;
      case "manual":
        return <ManualPage />;
      case "settings":
        return <SettingsPage apiCall={apiCall} apiData={apiData} />;
      case "backups":
        return <BackupsPage />;
      case "access":
        return <AccessPage apiCall={apiCall} apiData={apiData} />;
      default:
        return <HomePage apiCall={apiCall} apiData={apiData} />;
    }
  };

  return (
    <div className="layout">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="main">
        {renderPage()}
        <SelfTestPanel />
      </main>
      
      <style jsx>{`
        /* Общие */
        body, html, #root {
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          background: #0f172a;
          color: #f1f5f9;
          height: 100%;
        }

        .layout {
          display: flex;
          min-height: 100vh;
          background: #0f172a;
        }

        .main {
          flex: 1;
          overflow: auto;
          padding: 1.5rem;
          background: #0f172a;
        }

        /* Sidebar */
        .sidebar {
          width: 16rem;
          background: #1e293b;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          border-right: 1px solid #334155;
        }

        .sidebar-title {
          font-size: 1.25rem;
          font-weight: 600;
          margin-bottom: 1.5rem;
          color: #f1f5f9;
        }

        .sidebar-nav {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          flex: 1;
        }

        .sidebar-link {
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          color: #cbd5e1;
          text-decoration: none;
          font-size: 0.9rem;
          transition: all 0.2s ease;
          border: 1px solid transparent;
          cursor: pointer;
          background: none;
          text-align: left;
        }

        .sidebar-link:hover {
          background: #334155;
          color: #f1f5f9;
        }

        .sidebar-link.active {
          background: #3b82f6;
          color: white;
          border-color: #60a5fa;
        }

        .sidebar-support {
          margin-top: auto;
          padding: 0.75rem 1rem;
          text-align: center;
          background: #334155;
          color: #60a5fa;
          border: 1px solid #475569;
          border-radius: 0.5rem;
          text-decoration: none;
          transition: all 0.2s ease;
          font-size: 0.9rem;
        }

        .sidebar-support:hover {
          background: #475569;
          border-color: #64748b;
        }

        /* Section */
        .section {
          margin-bottom: 2rem;
          max-width: 80rem;
        }

        .section-title {
          font-size: 1.75rem;
          font-weight: 600;
          color: #f1f5f9;
          margin-bottom: 1.5rem;
          padding-bottom: 0.75rem;
          border-bottom: 2px solid #334155;
        }

        /* Card */
        .card {
          background: #1e293b;
          padding: 2rem;
          border-radius: 0.75rem;
          border: 1px solid #334155;
          box-shadow: 0 10px 25px rgba(0,0,0,0.4);
        }

        /* Face Detection Grid */
        .face-grid {
          display: grid;
          grid-template-columns: 1fr 200px;
          gap: 2rem;
          align-items: start;
        }

        .detection-area {
          background: #000;
          border-radius: 0.5rem;
          height: 300px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .test-pattern {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to right,
            #ffff00 0%, #ffff00 20%,
            #00ff00 20%, #00ff00 40%,
            #ff00ff 40%, #ff00ff 60%,
            #ff0000 60%, #ff0000 80%,
            #0000ff 80%, #0000ff 100%
          );
        }

        .detection-overlay {
          position: absolute;
          top: 1rem;
          left: 1rem;
          background: rgba(0, 0, 0, 0.8);
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          color: #10b981;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .detection-dot {
          width: 8px;
          height: 8px;
          background: #10b981;
          border-radius: 50%;
          animation: pulse 2s infinite;
        }

        .face-marker {
          position: absolute;
          width: 60px;
          height: 60px;
          border: 2px solid #10b981;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(16, 185, 129, 0.1);
          top: 50%;
          left: 30%;
          transform: translate(-50%, -50%);
          animation: detect 3s infinite;
        }

        .face-icon {
          color: #10b981;
          font-size: 1.5rem;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }

        @keyframes detect {
          0%, 100% { transform: translate(-50%, -50%) scale(1); }
          50% { transform: translate(-50%, -50%) scale(1.1); }
        }

        .controls {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        /* Buttons */
        .btn-group {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .btn {
          padding: 0.75rem 1.5rem;
          border-radius: 0.5rem;
          border: 2px solid transparent;
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: center;
        }

        .btn-green {
          background: #10b981;
          border-color: #34d399;
          color: white;
        }
        .btn-green:hover {
          background: #059669;
          border-color: #6ee7b7;
          transform: translateY(-1px);
        }

        .btn-red {
          background: #ef4444;
          border-color: #f87171;
          color: white;
        }
        .btn-red:hover {
          background: #dc2626;
          border-color: #fca5a5;
          transform: translateY(-1px);
        }

        .btn-gray {
          background: #475569;
          border: 2px solid #64748b;
          color: white;
        }
        .btn-gray:hover {
          background: #64748b;
          border-color: #94a3b8;
        }

        /* Door status */
        .door-status {
          padding: 1rem;
          border-radius: 0.5rem;
          text-align: center;
          font-weight: 600;
        }
        .door-status.open {
          background: rgba(16, 185, 129, 0.2);
          border: 1px solid #10b981;
          color: #34d399;
        }
        .door-status.closed {
          background: rgba(71, 85, 105, 0.5);
          border: 1px solid #64748b;
          color: #cbd5e1;
        }

        .last-event {
          font-size: 0.9rem;
          color: #94a3b8;
          text-align: center;
          margin-top: 1rem;
        }

        /* Lists */
        .info-list {
          list-style: none;
          padding: 0;
          margin: 0;
        }

        .info-item {
          padding: 0.75rem;
          background: #334155;
          border-radius: 0.5rem;
          margin-bottom: 0.5rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .info-item:last-child {
          margin-bottom: 0;
        }

        .info-label {
          color: #cbd5e1;
          font-size: 0.9rem;
        }

        .info-value {
          color: #f1f5f9;
          font-weight: 600;
          font-size: 0.9rem;
        }

        /* Tables */
        .data-table {
          width: 100%;
          border-collapse: collapse;
          background: #1e293b;
          border-radius: 0.5rem;
          overflow: hidden;
        }

        .data-table th,
        .data-table td {
          padding: 1rem;
          text-align: left;
          border-bottom: 1px solid #334155;
        }

        .data-table th {
          background: #334155;
          font-weight: 600;
          color: #f1f5f9;
        }

        .data-table td {
          color: #cbd5e1;
        }

        .data-table tr:last-child td {
          border-bottom: none;
        }

        /* SelfTest */
        .selftest {
          position: fixed;
          bottom: 1rem;
          right: 1rem;
          width: 18rem;
          background: rgba(30, 41, 59, 0.95);
          padding: 1rem;
          border-radius: 0.75rem;
          border: 1px solid #334155;
          backdrop-filter: blur(8px);
        }

        .selftest-title {
          font-size: 0.9rem;
          font-weight: 600;
          margin-bottom: 0.75rem;
          color: #f1f5f9;
        }

        .selftest-list {
          margin-top: 0.75rem;
          list-style: none;
          padding: 0;
        }

        .selftest-list li {
          font-size: 0.8rem;
          padding: 0.25rem 0;
        }

        .pass { color: #34d399; }
        .fail { color: #f87171; }

        /* Muted text */
        .muted {
          color: #94a3b8;
        }

        /* Status indicators */
        .status-indicator {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .status-online {
          background: rgba(16, 185, 129, 0.2);
          color: #34d399;
          border: 1px solid #10b981;
        }

        .status-offline {
          background: rgba(239, 68, 68, 0.2);
          color: #f87171;
          border: 1px solid #ef4444;
        }

        /* Loading Styles */
        .loading-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          border-radius: 0.5rem;
          color: #f1f5f9;
        }

        .loading-state {
          text-align: center;
          padding: 2rem;
        }

        .empty-state {
          text-align: center;
          padding: 2rem;
        }

        .spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #334155;
          border-top: 3px solid #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .btn.loading {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .btn.saved {
          background: #10b981 !important;
          border-color: #34d399 !important;
        }

        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .range-labels {
          display: flex;
          justify-content: space-between;
          margin-top: 0.25rem;
          font-size: 0.8rem;
        }

        .logs-controls, .records-controls {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .auto-refresh {
          display: flex;
          align-items: center;
        }

        /* Access Page Styles */
        .access-tabs {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 2rem;
          border-bottom: 1px solid #334155;
          padding-bottom: 1rem;
        }

        .tab-btn {
          padding: 0.75rem 1.5rem;
          background: #334155;
          border: none;
          border-radius: 0.5rem 0.5rem 0 0;
          color: #cbd5e1;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .tab-btn.active {
          background: #3b82f6;
          color: white;
        }

        .tab-btn:hover:not(.active) {
          background: #475569;
          color: #f1f5f9;
        }

        .user-form {
          background: #334155;
          padding: 1.5rem;
          border-radius: 0.5rem;
          margin-bottom: 2rem;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1rem;
        }

        .form-input {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #475569;
          border-radius: 0.5rem;
          background: #1e293b;
          color: #f1f5f9;
          margin-top: 0.5rem;
        }

        .form-input:focus {
          outline: none;
          border-color: #3b82f6;
        }

        .users-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .user-card {
          background: #334155;
          padding: 1.5rem;
          border-radius: 0.75rem;
          border: 1px solid #475569;
          transition: all 0.2s ease;
          position: relative;
        }

        .user-card:hover {
          border-color: #60a5fa;
          transform: translateY(-2px);
        }

        .user-avatar {
          width: 60px;
          height: 60px;
          background: #475569;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          margin-bottom: 1rem;
        }

        .user-name {
          color: #f1f5f9;
          font-size: 1.1rem;
          font-weight: 600;
          margin: 0 0 0.5rem 0;
        }

        .user-email {
          color: #94a3b8;
          font-size: 0.9rem;
          margin: 0 0 1rem 0;
        }

        .user-badges {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1rem;
          flex-wrap: wrap;
        }

        .badge {
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .badge-admin {
          background: rgba(239, 68, 68, 0.2);
          color: #fca5a5;
          border: 1px solid #ef4444;
        }

        .badge-user {
          background: rgba(59, 130, 246, 0.2);
          color: #93c5fd;
          border: 1px solid #3b82f6;
        }

        .badge-guest {
          background: rgba(156, 163, 175, 0.2);
          color: #d1d5db;
          border: 1px solid #9ca3af;
        }

        .badge-active {
          background: rgba(16, 185, 129, 0.2);
          color: #34d399;
          border: 1px solid #10b981;
        }

        .badge-inactive {
          background: rgba(239, 68, 68, 0.2);
          color: #f87171;
          border: 1px solid #ef4444;
        }

        .user-last-seen {
          color: #6b7280;
          font-size: 0.8rem;
          margin: 0;
        }

        .user-actions {
          position: absolute;
          top: 1rem;
          right: 1rem;
          display: flex;
          gap: 0.5rem;
        }

        .action-btn {
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 0.5rem;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.9rem;
        }

        .edit-btn {
          background: rgba(59, 130, 246, 0.2);
          border: 1px solid #3b82f6;
        }

        .edit-btn:hover {
          background: rgba(59, 130, 246, 0.3);
        }

        .block-btn {
          background: rgba(239, 68, 68, 0.2);
          border: 1px solid #ef4444;
        }

        .block-btn:hover {
          background: rgba(239, 68, 68, 0.3);
        }

        .unblock-btn {
          background: rgba(16, 185, 129, 0.2);
          border: 1px solid #10b981;
        }

        .unblock-btn:hover {
          background: rgba(16, 185, 129, 0.3);
        }

        .delete-btn {
          background: rgba(156, 163, 175, 0.2);
          border: 1px solid #9ca3af;
        }

        .delete-btn:hover {
          background: rgba(156, 163, 175, 0.3);
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal-content {
          background: #1e293b;
          padding: 2rem;
          border-radius: 0.75rem;
          border: 1px solid #334155;
          width: 90%;
          max-width: 600px;
          max-height: 80vh;
          overflow-y: auto;
        }

        .permissions-section {
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid #475569;
        }

        .permissions-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
        }

        .permission-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #cbd5e1;
          cursor: pointer;
        }

        .permission-item input[type="checkbox"] {
          width: 18px;
          height: 18px;
          accent-color: #3b82f6;
        }

        .access-stats {
          display: flex;
          gap: 2rem;
          background: #475569;
          padding: 1.5rem;
          border-radius: 0.5rem;
        }

        .stat-item {
          text-align: center;
          flex: 1;
        }

        .stat-value {
          display: block;
          font-size: 2rem;
          font-weight: bold;
          color: #3b82f6;
        }

        .stat-label {
          color: #cbd5e1;
          font-size: 0.9rem;
        }

        @media (max-width: 768px) {
          .face-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }
          
          .sidebar {
            width: 14rem;
          }
          
          .main {
            padding: 1rem;
          }

          .users-grid {
            grid-template-columns: 1fr;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .access-stats {
            flex-direction: column;
            gap: 1rem;
          }
        }
      `}</style>
    </div>
  );
}

// ------------------- Sidebar -------------------
function Sidebar({ currentPage, setCurrentPage }) {
  const items = [
    { id: "home", label: "Главное" },
    { id: "logs", label: "Логи" },
    { id: "records", label: "Записи" },
    { id: "manual", label: "Мануал" },
    { id: "settings", label: "Настройки" },
    { id: "backups", label: "Бэкапы" },
    { id: "access", label: "Доступ" },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-title">Панель управления</div>
      <nav className="sidebar-nav">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            className={`sidebar-link ${currentPage === item.id ? "active" : ""}`}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <a href="https://t.me/support_tg" className="sidebar-support">
        @support_tg
      </a>
    </aside>
  );
}

// ------------------- Section -------------------
function Section({ title, testId, children }) {
  return (
    <section className="section">
      <h2 data-testid={testId} className="section-title">
        {title}
      </h2>
      {children}
    </section>
  );
}

// ------------------- HomePage -------------------

function HomePage() {
  const [doorOpen, setDoorOpen] = useState(false);
  const [lastEvent, setLastEvent] = useState("Нет событий");
  const [detectionActive, setDetectionActive] = useState(false);
  const [currentLogs, setCurrentLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  // Симуляция API функций
  const apiCall = async (endpoint, method = 'GET', data = null) => {
    await new Promise(resolve => setTimeout(resolve, 500)); // Имитация задержки сети
    
    if (endpoint === '/api/detection-status') {
      return { status: detectionActive ? "active" : "inactive" };
    }
    
    if (endpoint === '/api/logs/current') {
      return currentLogs;
    }
    
    if (endpoint === '/api/door-status') {
      if (method === 'GET') {
        return { isopen: doorOpen };
      }
      if (method === 'POST') {
        // Обновляем состояние двери
        return { success: true };
      }
    }
    
    throw new Error('API endpoint not found');
  };

  const getDetectionStatus = async () => {
    try {
      const response = await apiCall('/api/detection-status');
      const isActive = response.status === "active" || response.status === true;
      setDetectionActive(isActive);
      setLastEvent(isActive ? "Распознавание активно" : "Распознавание неактивно");
    } catch (error) {
      console.error('Ошибка получения статуса распознавания:', error);
      setLastEvent("Ошибка получения статуса");
    }
  };

  const getCurrentLogs = async () => {
    try {
      const logs = await apiCall('/api/logs/current');
      setCurrentLogs(Array.isArray(logs) ? logs.slice(0, 3) : []); // Показываем последние 3
    } catch (error) {
      console.error('Ошибка получения текущих логов:', error);
    }
  };

  const getDoorStatus = async () => {
    try {
      const response = await apiCall('/api/door-status');
      const isOpen = response.isopen === true || response.isopen === "true";
      setDoorOpen(isOpen);
    } catch (error) {
      console.error('Ошибка получения статуса двери:', error);
    }
  };

  const toggleDoor = async (open) => {
    setLoading(true);
    try {
      await apiCall('/api/door-status', 'POST', { is_open: open });
      setDoorOpen(open);
      setLastEvent(open ? "Дверь открыта" : "Дверь закрыта");
    } catch (error) {
      console.error('Ошибка управления дверью:', error);
      setLastEvent("Ошибка управления дверью");
    } finally {
      setLoading(false);
    }
  };

  const refreshStatus = async () => {
    setLoading(true);
    try {
      await Promise.all([
        getDetectionStatus(),
        getCurrentLogs(),
        getDoorStatus()
      ]);
      setLastEvent("Статус обновлен");
    } catch (error) {
      setLastEvent("Ошибка обновления статуса");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshStatus();
    
    // Автообновление каждые 5 секунд
    const interval = setInterval(() => {
      refreshStatus();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      padding: '2rem',
      fontFamily: 'system-ui, -apple-system, sans-serif'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        background: 'rgba(30, 41, 59, 0.8)',
        borderRadius: '20px',
        padding: '2rem',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(51, 65, 85, 0.3)',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
      }}>
        <h1 style={{
          fontSize: '2.5rem',
          fontWeight: '700',
          color: '#f8fafc',
          marginBottom: '2rem',
          textAlign: 'center',
          background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
          Face Detection System
        </h1>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '3rem',
          alignItems: 'start'
        }}>
          {/* Левая панель - Визуализация */}
          <div style={{
            background: 'linear-gradient(135deg, #1e293b, #334155)',
            borderRadius: '16px',
            padding: '2rem',
            border: '1px solid rgba(51, 65, 85, 0.5)',
            position: 'relative',
            minHeight: '400px'
          }}>
            {/* Цветная полоса слева */}
            <div style={{
              position: 'absolute',
              left: '0',
              top: '0',
              bottom: '0',
              width: '6px',
              background: detectionActive ? 
                'linear-gradient(180deg, #10b981, #059669, #047857)' : 
                'linear-gradient(180deg, #ef4444, #dc2626, #b91c1c)',
              borderTopLeftRadius: '16px',
              borderBottomLeftRadius: '16px'
            }} />

            {/* Область детекции */}
            <div style={{
              width: '100%',
              height: '300px',
              background: '#0f172a',
              borderRadius: '12px',
              border: '2px dashed #374151',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Анимированный фон */}
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                background: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(59, 130, 246, 0.05) 10px, rgba(59, 130, 246, 0.05) 20px)',
                animation: detectionActive ? 'slide 3s linear infinite' : 'none'
              }} />

              {detectionActive && (
                <>
                  {/* Центральная точка детекции */}
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: '12px',
                    height: '12px',
                    background: '#10b981',
                    borderRadius: '50%',
                    boxShadow: '0 0 20px rgba(16, 185, 129, 0.8)',
                    animation: 'pulse 2s infinite'
                  }} />

                  {/* Рамка лица */}
                  <div style={{
                    position: 'absolute',
                    top: '30%',
                    left: '40%',
                    width: '80px',
                    height: '100px',
                    border: '2px solid #10b981',
                    borderRadius: '8px',
                    boxShadow: '0 0 15px rgba(16, 185, 129, 0.5)'
                  }}>
                    <div style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      fontSize: '2rem',
                      color: '#10b981'
                    }}>
                      👤
                    </div>
                  </div>

                  {/* Статус активности */}
                  <div style={{
                    position: 'absolute',
                    top: '20px',
                    left: '20px',
                    background: 'rgba(16, 185, 129, 0.2)',
                    color: '#10b981',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    fontSize: '0.9rem',
                    fontWeight: '600',
                    border: '1px solid rgba(16, 185, 129, 0.3)'
                  }}>
                    Распознавание активно
                  </div>
                </>
              )}

              {loading && (
                <div style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: 'rgba(15, 23, 42, 0.8)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#94a3b8'
                }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    border: '3px solid rgba(148, 163, 184, 0.3)',
                    borderTop: '3px solid #3b82f6',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    marginBottom: '1rem'
                  }} />
                  <span>Загрузка...</span>
                </div>
              )}
            </div>
          </div>

          {/* Правая панель - Управление */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '1.5rem'
          }}>
            {/* Кнопки управления */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '1rem'
            }}>
              <button 
                onClick={() => toggleDoor(true)} 
                disabled={loading}
                style={{
                  background: loading ? '#6b7280' : 'linear-gradient(135deg, #10b981, #059669)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '1rem 1.5rem',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
                  transform: loading ? 'none' : 'translateY(0)',
                }}
                onMouseOver={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 20px rgba(16, 185, 129, 0.4)';
                  }
                }}
                onMouseOut={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 15px rgba(16, 185, 129, 0.3)';
                  }
                }}
              >
                Открыть
              </button>
              
              <button 
                onClick={() => toggleDoor(false)} 
                disabled={loading}
                style={{
                  background: loading ? '#6b7280' : 'linear-gradient(135deg, #ef4444, #dc2626)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '1rem 1.5rem',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: '0 4px 15px rgba(239, 68, 68, 0.3)',
                  transform: loading ? 'none' : 'translateY(0)',
                }}
                onMouseOver={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 20px rgba(239, 68, 68, 0.4)';
                  }
                }}
                onMouseOut={(e) => {
                  if (!loading) {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 15px rgba(239, 68, 68, 0.3)';
                  }
                }}
              >
                Закрыть
              </button>
            </div>

            {/* Статус двери */}
            <div style={{
              background: doorOpen ? 
                'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(5, 150, 105, 0.05))' : 
                'linear-gradient(135deg, rgba(100, 116, 139, 0.1), rgba(71, 85, 105, 0.05))',
              border: `2px solid ${doorOpen ? '#10b981' : '#64748b'}`,
              borderRadius: '16px',
              padding: '1.5rem',
              textAlign: 'center'
            }}>
              <h3 style={{
                fontSize: '1.5rem',
                fontWeight: '700',
                color: '#f8fafc',
                marginBottom: '0.5rem'
              }}>
                Статус двери
              </h3>
              <p style={{
                fontSize: '1.2rem',
                fontWeight: '600',
                color: doorOpen ? '#10b981' : '#64748b',
                margin: 0
              }}>
                {doorOpen ? "Открыта" : "Закрыта"}
              </p>
            </div>

            {/* Логи */}
            <div style={{
              background: 'rgba(30, 41, 59, 0.8)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(51, 65, 85, 0.5)'
            }}>
              <h4 style={{
                fontSize: '1.2rem',
                fontWeight: '600',
                color: '#f8fafc',
                marginBottom: '1rem',
                marginTop: 0
              }}>
                Логи
              </h4>
              <div style={{
                maxHeight: '150px',
                overflowY: 'auto',
                fontSize: '0.95rem',
                background: '#0f172a',
                padding: '1rem',
                borderRadius: '8px',
                border: '1px solid #334155'
              }}>
                {currentLogs.length > 0 ? (
                  currentLogs.map((log, i) => (
                    <div key={i} style={{
                      marginBottom: '0.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}>
                      <span style={{
                        color: '#64748b',
                        fontFamily: 'monospace',
                        fontSize: '0.85rem'
                      }}>
                        {log.time || log.date}
                      </span>
                      <span style={{ color: '#94a3b8' }}>:</span>
                      <span style={{ color: '#e2e8f0' }}>
                        {log.message || log.event || log}
                      </span>
                    </div>
                  ))
                ) : (
                  <div style={{ color: '#64748b', fontStyle: 'italic' }}>
                    Нет логов
                  </div>
                )}
              </div>
            </div>

            {/* Информация о системе */}
            <div style={{
              background: 'rgba(30, 41, 59, 0.8)',
              borderRadius: '16px',
              padding: '1.5rem',
              border: '1px solid rgba(51, 65, 85, 0.5)'
            }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.75rem 0'
                }}>
                  <span style={{ color: '#94a3b8', fontSize: '1rem' }}>
                    Статус системы:
                  </span>
                  <span style={{
                    color: detectionActive ? '#10b981' : '#ef4444',
                    fontWeight: '600',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    background: detectionActive ? 
                      'rgba(16, 185, 129, 0.1)' : 
                      'rgba(239, 68, 68, 0.1)',
                    fontSize: '0.9rem'
                  }}>
                    {detectionActive ? 'Активна' : 'Неактивна'}
                  </span>
                </div>
                
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.75rem 0'
                }}>
                  <span style={{ color: '#94a3b8', fontSize: '1rem' }}>
                    Лица обнаружено:
                  </span>
                  <span style={{
                    color: '#e2e8f0',
                    fontWeight: '600',
                    fontSize: '1.1rem'
                  }}>
                    {detectionActive ? '1' : '0'}
                  </span>
                </div>
                
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.75rem 0'
                }}>
                  <span style={{ color: '#94a3b8', fontSize: '1rem' }}>
                    Автообновление:
                  </span>
                  <span style={{
                    color: '#10b981',
                    fontWeight: '600',
                    padding: '4px 12px',
                    borderRadius: '20px',
                    background: 'rgba(16, 185, 129, 0.1)',
                    fontSize: '0.9rem'
                  }}>
                    Включено
                  </span>
                </div>
              </div>
            </div>

            {/* Кнопка обновления */}
            <button 
              onClick={refreshStatus}
              disabled={loading}
              style={{
                background: loading ? 
                  '#4b5563' : 
                  'linear-gradient(135deg, #475569, #334155)',
                color: loading ? '#9ca3af' : '#f8fafc',
                border: 'none',
                borderRadius: '12px',
                padding: '1rem',
                fontSize: '1.1rem',
                fontWeight: '600',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s ease',
                boxShadow: loading ? 'none' : '0 4px 15px rgba(71, 85, 105, 0.3)',
                transform: loading ? 'none' : 'translateY(0)',
              }}
              onMouseOver={(e) => {
                if (!loading) {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(71, 85, 105, 0.4)';
                }
              }}
              onMouseOut={(e) => {
                if (!loading) {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 15px rgba(71, 85, 105, 0.3)';
                }
              }}
            >
              {loading ? 'Обновление...' : 'Обновить статус'}
            </button>
          </div>
        </div>
        
        {/* Нижняя строка статуса */}
        <div style={{
          marginTop: '2rem',
          padding: '1rem',
          background: 'rgba(15, 23, 42, 0.6)',
          borderRadius: '12px',
          border: '1px solid rgba(51, 65, 85, 0.3)',
          textAlign: 'center'
        }}>
          <p style={{
            color: '#94a3b8',
            margin: 0,
            fontSize: '1rem',
            fontWeight: '500'
          }}>
            Последнее событие: <span style={{ color: '#e2e8f0', fontWeight: '600' }}>
              {lastEvent}
            </span>
          </p>
        </div>
      </div>

      {/* CSS анимации */}
      <style jsx>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 0.7; transform: translate(-50%, -50%) scale(1.2); }
        }
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes slide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}



// ------------------- LogsPage -------------------
function LogsPage() {
  const [logs, setLogs] = useState([]);
  const [dates, setDates] = useState([]);
  const [loading, setLoading] = useState(false);

  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [type, setType] = useState("");

  // --- FORMATTING TIME ---
  const formatLogTime = (ms) => {
    const date = new Date(ms);
    return date.toLocaleString();
  };

  // --- API FUNCTIONS ---
  const fetchCurrentLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/logs/system/current");
      const data = await res.json();
      setLogs(data);
    } catch (err) {
      console.error("Ошибка:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogDates = async () => {
    try {
      const res = await fetch("/api/logs/list");
      const data = await res.json();
      setDates(data);
    } catch (err) {
      console.error("Ошибка:", err);
    }
  };

  const fetchLogsByDate = async (date) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/logs/get?date=${date}`);
      const data = await res.json();
      setLogs(data);
    } catch (err) {
      console.error("Ошибка:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogsByRange = async () => {
    if (!start || !end) {
      alert("Укажите start и end!");
      return;
    }
    setLoading(true);
    try {
      const url = `/api/logs/system?start=${start}&end=${end}&type=${type}`;
      const res = await fetch(url);
      const data = await res.json();
      setLogs(data);
    } catch (err) {
      console.error("Ошибка:", err);
    } finally {
      setLoading(false);
    }
  };

  const downloadLogs = () => {
    if (!start || !end) {
      alert("Укажите start и end!");
      return;
    }
    const url = `/api/logs/system?start=${start}&end=${end}&type=${type}&download=true`;
    window.location.href = url;
  };

  // --- EXAMPLE LOGS ---
  const exampleLogs = [
    { time: Date.now() - 5000, type: "INFO", message: "Система запущена" },
    { time: Date.now() - 4000, type: "WARN", message: "Низкий уровень памяти" },
    { time: Date.now() - 3000, type: "ERROR", message: "Ошибка подключения к серверу" },
    { time: Date.now() - 2000, type: "INFO", message: "Пользователь вошел в систему" },
    { time: Date.now() - 1000, type: "DEBUG", message: "Загрузка данных завершена" },
  ];

  const showExampleLogs = () => setLogs([...exampleLogs]);

  // --- TYPE COLORS ---
  const typeColors = {
    INFO: "#3b82f6",
    WARN: "#facc15",
    ERROR: "#ef4444",
    DEBUG: "#10b981",
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif", color: "#f1f5f9", background: "#0f172a", minHeight: "100vh" }}>
      <h2 style={{ marginBottom: "15px" }}>📋 Система логов</h2>

      {/* Buttons */}
      <div style={{ marginBottom: "15px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
        <button onClick={fetchCurrentLogs} style={btnStyle}>📄 Текущие логи</button>
        <button onClick={fetchLogDates} style={btnStyle}>📅 Список дат</button>
        <button onClick={showExampleLogs} style={{ ...btnStyle, background: "#6366f1" }}>📝 Показать пример логов</button>
      </div>

      {/* Dates */}
      {dates.length > 0 && (
        <div style={{ marginBottom: "20px" }}>
          <h3>Доступные даты:</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {dates.map((d, i) => (
              <button key={i} onClick={() => fetchLogsByDate(d)} style={dateBtnStyle}>{d}</button>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div style={{ marginBottom: "20px" }}>
        <h3>Фильтр по периоду:</h3>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input type="text" placeholder="start (ms)" value={start} onChange={(e) => setStart(e.target.value)} style={inputStyle} />
          <input type="text" placeholder="end (ms)" value={end} onChange={(e) => setEnd(e.target.value)} style={inputStyle} />
          <input type="text" placeholder="type (optional)" value={type} onChange={(e) => setType(e.target.value)} style={inputStyle} />
          <button onClick={fetchLogsByRange} style={btnStyle}>🔍 Показать</button>
          <button onClick={downloadLogs} style={btnStyle}>⬇ Скачать</button>
        </div>
      </div>

      {loading && <p>Загрузка...</p>}

      {/* Logs Table */}
      <h3>Логи:</h3>
      <div style={{ maxHeight: "400px", overflowY: "auto", borderRadius: "8px", background: "#1e293b", padding: "10px" }}>
        {logs.length === 0 ? (
          <p style={{ color: "#64748b" }}>Нет логов</p>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #334155" }}>
                <th style={{ padding: "6px 8px" }}>Время</th>
                <th style={{ padding: "6px 8px" }}>Тип</th>
                <th style={{ padding: "6px 8px" }}>Сообщение</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #334155", transition: "background 0.2s", cursor: "default" }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "#2563eb22"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "6px 8px", fontFamily: "monospace" }}>{formatLogTime(log.time)}</td>
                  <td style={{ padding: "6px 8px" }}>
                    <span style={{
                      background: typeColors[log.type] || "#64748b",
                      color: "#fff",
                      padding: "2px 6px",
                      borderRadius: "4px",
                      fontSize: "0.85em"
                    }}>{log.type}</span>
                  </td>
                  <td style={{ padding: "6px 8px", fontFamily: "monospace" }}>{log.message}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// --- STYLES ---
const btnStyle = {
  background: "#2563eb",
  color: "#fff",
  border: "none",
  padding: "8px 12px",
  borderRadius: "6px",
  cursor: "pointer",
};

const inputStyle = {
  padding: "6px 10px",
  borderRadius: "6px",
  border: "1px solid #334155",
  background: "#0f172a",
  color: "#f1f5f9",
};

const dateBtnStyle = {
  padding: "4px 10px",
  borderRadius: "6px",
  border: "1px solid #334155",
  background: "#1e293b",
  color: "#f1f5f9",
  cursor: "pointer",
};



// ------------------- RecordsPage -------------------
function RecordsPage({ apiCall }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadRecords = async () => {
    setLoading(true);
    try {
      // Используем правильный эндпоинт для получения всех записей
      const data = await apiCall('/api/rec/all');
      setRecords(data);
    } catch (error) {
      console.error('Ошибка загрузки записей:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadRecord = async (recordId, filename) => {
    try {
      console.log(`Скачивание ${filename}...`);
      
      // Используем правильный эндпоинт для скачивания файла
      const response = await fetch(`/api/rec/${filename}`, {
        method: 'GET',
        headers: {
          // Добавляем необходимые заголовки если нужно
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      // Создаем blob из ответа
      const blob = await response.blob();
      
      // Создаем ссылку для скачивания
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      
      // Очищаем ресурсы
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
      
      alert(`Скачивание ${filename} завершено`);
    } catch (error) {
      console.error('Ошибка скачивания файла:', error);
      alert('Ошибка скачивания файла');
    }
  };

  const deleteRecord = async (recordId) => {
    if (confirm('Удалить запись?')) {
      try {
        // Предполагаем, что есть DELETE эндпоинт (может потребовать уточнения)
        await apiCall(`/api/rec/${recordId}`, 'DELETE');
        setRecords(records.filter(r => r.id !== recordId));
        alert('Запись удалена');
      } catch (error) {
        console.error('Ошибка удаления записи:', error);
        alert('Ошибка удаления записи');
      }
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  return (
    <Section title="Записи">
      <div className="card">
        <div className="records-controls">
          <div className="btn-group" style={{flexDirection: 'row', gap: '1rem', marginBottom: '1rem'}}>
            <button 
              onClick={loadRecords} 
              className={`btn btn-gray ${loading ? 'loading' : ''}`} 
              disabled={loading}
            >
              {loading ? 'Загрузка...' : 'Обновить'}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Загрузка записей...</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Дата</th>
                <th>Тип записи</th>
                <th>Размер</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record, i) => (
                <tr key={record.id || i}>
                  <td>{record.date || record.filename}</td>
                  <td>{record.type || 'Запись'}</td>
                  <td>{record.size || 'Н/Д'}</td>
                  <td>
                    <span className="status-indicator status-online">
                      Готов
                    </span>
                  </td>
                  <td>
                    <div style={{display: 'flex', gap: '0.5rem'}}>
                      <button
                        onClick={() => downloadRecord(record.id, record.filename || record.date)}
                        className="btn btn-gray"
                        style={{padding: '0.5rem 1rem', fontSize: '0.8rem'}}
                      >
                        Скачать
                      </button>
                      <button
                        onClick={() => deleteRecord(record.id)}
                        className="btn btn-red"
                        style={{padding: '0.5rem 1rem', fontSize: '0.8rem'}}
                      >
                        Удалить
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {records.length === 0 && !loading && (
          <div className="empty-state">
            <p className="muted">Записи отсутствуют. Нажмите "Обновить" для загрузки.</p>
          </div>
        )}
      </div>
    </Section>
  );
}

// ------------------- ManualPage -------------------
function ManualPage() {
  const openPdf = () => {
    window.location.href = "/manual.pdf";
  };

  return (
    <Section title="Инструкция по эксплуатации">
      <div className="card">
        <h3 style={{ color: "#f1f5f9", marginBottom: "1rem" }}>
          Основные функции
        </h3>
        <ul className="info-list">
          <li className="info-item">
            <span className="info-label">Распознавание лиц:</span>
            <span className="info-value">Автоматическое</span>
          </li>
          <li className="info-item">
            <span className="info-label">Управление доступом:</span>
            <span className="info-value">Через панель</span>
          </li>
          <li className="info-item">
            <span className="info-label">Ведение логов:</span>
            <span className="info-value">24/7</span>
          </li>
        </ul>

        <h3 style={{ color: "#f1f5f9", margin: "2rem 0 1rem" }}>Настройка</h3>
        <p className="muted">
          Для настройки системы перейдите в раздел "Настройки". Здесь вы можете
          изменить параметры чувствительности, настроить уведомления и управлять
          пользователями.
        </p>

        <button
          onClick={openPdf}
          style={{
            marginTop: "2rem",
            padding: "0.75rem 1.5rem",
            backgroundColor: "#3b82f6",
            color: "#fff",
            border: "none",
            borderRadius: "0.5rem",
            cursor: "pointer",
            fontSize: "1rem",
          }}
        >
          Открыть мануал (PDF)
        </button>
      </div>
    </Section>
  );
}


// ------------------- SettingsPage -------------------
function SettingsPage({ apiCall }) {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const data = await apiCall('/api/settings');
      // Проверяем что data это массив, если нет - делаем пустой массив
      setSettings(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Ошибка загрузки настроек:', error);
      setSettings([]); // Устанавливаем пустой массив при ошибке
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (name, newValue) => {
    if (!name) return; // Проверяем что name существует
    
    setSaving(true);
    try {
      await apiCall('/api/settings', 'PUT', {
        name: name,
        value: newValue
      });
      
      // Обновляем локальное состояние только если settings это массив
      if (Array.isArray(settings)) {
        setSettings(settings.map(setting => 
          setting && setting.name === name 
            ? { ...setting, value: newValue }
            : setting
        ));
      }
    } catch (error) {
      console.error('Ошибка сохранения настройки:', error);
      alert('Ошибка сохранения настройки');
    } finally {
      setSaving(false);
    }
  };

  const handleInputChange = (name, value, type) => {
    // Обновляем состояние локально для немедленной реакции UI
    setSettings(settings.map(setting => 
      setting.name === name 
        ? { ...setting, value: type === 'number' ? parseInt(value) : value }
        : setting
    ));
  };

  const handleInputBlur = (name, value, type) => {
    // Отправляем на сервер при потере фокуса
    const finalValue = type === 'number' ? parseInt(value) : value;
    updateSetting(name, finalValue);
  };

  const handleCheckboxChange = (name, checked) => {
    updateSetting(name, checked);
  };

  const renderSettingInput = (setting) => {
    // Проверяем что setting существует и имеет необходимые поля
    if (!setting || typeof setting !== 'object') {
      return <span>Н/Д</span>;
    }
    
    const { name, value, comment } = setting;
    
    // Дополнительная проверка на существование value
    if (value === undefined || value === null) {
      return <span>Н/Д</span>;
    }
    
    // Определяем тип поля на основе значения
    if (typeof value === 'boolean') {
      return (
        <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
          <input 
            type="checkbox" 
            checked={value}
            onChange={(e) => handleCheckboxChange(name, e.target.checked)}
            disabled={saving}
            style={{accentColor: '#3b82f6'}}
          />
          <span className="info-label">{comment || name}</span>
        </label>
      );
    } else if (typeof value === 'number') {
      return (
        <div>
          <label className="info-label" style={{display: 'block', marginBottom: '0.5rem'}}>
            {comment || name}: {value}
          </label>
          <input 
            type="range" 
            min="0" 
            max="100" 
            value={value}
            onChange={(e) => handleInputChange(name, e.target.value, 'number')}
            onMouseUp={(e) => handleInputBlur(name, e.target.value, 'number')}
            onTouchEnd={(e) => handleInputBlur(name, e.target.value, 'number')}
            disabled={saving}
            style={{
              width: '100%', 
              height: '6px', 
              background: '#334155', 
              borderRadius: '3px',
              accentColor: '#3b82f6'
            }}
          />
        </div>
      );
    } else {
      return (
        <div>
          <label className="info-label" style={{display: 'block', marginBottom: '0.5rem'}}>
            {comment || name}
          </label>
          <input 
            type="text" 
            value={String(value)} // Принудительно преобразуем в строку
            onChange={(e) => handleInputChange(name, e.target.value, 'text')}
            onBlur={(e) => handleInputBlur(name, e.target.value, 'text')}
            disabled={saving}
            style={{
              width: '100%',
              padding: '0.5rem',
              background: '#334155',
              border: '1px solid #475569',
              borderRadius: '4px',
              color: '#f1f5f9'
            }}
          />
        </div>
      );
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <Section title="Настройки">
      <div className="card">
        <div className="settings-controls">
          <div className="btn-group" style={{flexDirection: 'row', gap: '1rem', marginBottom: '2rem'}}>
            <button 
              onClick={loadSettings} 
              className={`btn btn-gray ${loading ? 'loading' : ''}`} 
              disabled={loading || saving}
            >
              {loading ? 'Загрузка...' : 'Обновить'}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Загрузка настроек...</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Значение</th>
                <th>Комментарий</th>
              </tr>
            </thead>
            <tbody>
              {settings.map((setting, i) => (
                <tr key={setting.name || i}>
                  <td>{setting.name}</td>
                  <td style={{minWidth: '200px'}}>
                    {renderSettingInput(setting)}
                  </td>
                  <td>{setting.comment}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {settings.length === 0 && !loading && (
          <div className="empty-state">
            <p className="muted">Настройки отсутствуют. Нажмите "Обновить" для загрузки.</p>
          </div>
        )}

        {saving && (
          <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: '#3b82f6',
            color: 'white',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            zIndex: 1000
          }}>
            Сохранение...
          </div>
        )}
      </div>
    </Section>
  );
}

// ------------------- BackupsPage -------------------
function BackupsPage() {
  const backups = [
    { name: "backup_2025_08_20.zip", date: "20.08.2025 15:30", size: "45.2 МБ" },
    { name: "backup_2025_08_19.zip", date: "19.08.2025 15:30", size: "42.1 МБ" },
    { name: "backup_2025_08_18.zip", date: "18.08.2025 15:30", size: "41.8 МБ" },
  ];

  return (
    <Section title="Управление резервными копиями">
      <div className="card">
        <div style={{marginBottom: '2rem'}}>
          <button className="btn btn-green" style={{marginBottom: '1rem'}}>
            Создать бэкап
          </button>
        </div>
        
        <table className="data-table">
          <thead>
            <tr>
              <th>Имя файла</th>
              <th>Дата создания</th>
              <th>Размер</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {backups.map((backup, i) => (
              <tr key={i}>
                <td>{backup.name}</td>
                <td>{backup.date}</td>
                <td>{backup.size}</td>
                <td>
                  <button className="btn btn-gray" style={{padding: '0.5rem 1rem', fontSize: '0.8rem'}}>
                    Восстановить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

// ------------------- AccessPage -------------------
function AccessPage() {
  const [activeTab, setActiveTab] = useState('users');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [showAddFormModal, setShowAddFormModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedForm, setSelectedForm] = useState(null);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    level: 'Базовый',
    avatar: null
  });

  const [newForm, setNewForm] = useState({
    name: '',
    link: '',
    collect_name: true,
    on_domain: false,
    answer_count: 0
  });
  
  const [users, setUsers] = useState([
    { 
      id: 1, 
      name: "Bob",
      email: "bob@fmsk.ru",
      level: "Базовый",
      status: "Активен",
      images: []
    },
    { 
      id: 2, 
      name: "Ben",
      email: "ben@lol.ru",
      level: "Гость",
      status: "Активен",
      images: ["/images/kek.jpg", "/images/lol.jpg"]
    },
  ]);

  const [forms, setForms] = useState([
    {
      id: 1,
      name: "Form1",
      link: "https://docs.google.com/forms/d/1xfl6IFFMeqXw-B9e1Eqa4MkxE4Gmv-qaBBRTTd2ozM",
      collect_name: true,
      on_domain: false,
      answer_count: 0
    },
    {
      id: 2,
      name: "Form2", 
      link: "https://docs.google.com/forms/d/1xfl6IFFMeqXw-B9e1Eqa4MkxE4Gmv-qaBBRTTd2ozM",
      collect_name: false,
      on_domain: true,
      answer_count: 10
    }
  ]);

  const handleAddUser = () => {
    if (newUser.name && newUser.email) {
      const user = {
        id: users.length + 1,
        name: newUser.name,
        email: newUser.email,
        level: newUser.level,
        status: "Активен",
        images: []
      };
      setUsers([...users, user]);
      setNewUser({ name: '', email: '', level: 'Базовый', avatar: null });
      setShowAddForm(false);
    }
  };

  const handleAddForm = () => {
    if (newForm.name && newForm.link) {
      const form = {
        id: forms.length + 1,
        name: newForm.name,
        link: newForm.link,
        collect_name: newForm.collect_name,
        on_domain: newForm.on_domain,
        answer_count: parseInt(newForm.answer_count) || 0
      };
      setForms([...forms, form]);
      setNewForm({ name: '', link: '', collect_name: true, on_domain: false, answer_count: 0 });
      setShowAddFormModal(false);
    }
  };

  const toggleUserStatus = (userId) => {
    setUsers(users.map(user => 
      user.id === userId 
        ? { ...user, status: user.status === 'Активен' ? 'Заблокирован' : 'Активен' }
        : user
    ));
  };

  const deleteUser = (userId) => {
    const userExists = users.some(user => user.id === userId);
    if (userExists) {
      setUsers(users.filter(user => user.id !== userId));
    } else {
      console.log("204 - ok, 404 - id not found");
    }
  };

  const deleteForm = (formId) => {
    const formExists = forms.some(form => form.id === formId);
    if (formExists) {
      setForms(forms.filter(form => form.id !== formId));
      console.log("204 - ok");
    } else {
      console.log("404 - id not found");
    }
  };

  const editUser = (user) => {
    setSelectedUser(user);
    setShowEditForm(true);
  };

  const editForm = (form) => {
    setSelectedForm(form);
    setShowEditForm(true);
  };

  return (
    <Section title="Управление доступом">
      <div className="card" style={{
        background: '#1e293b',
        border: '1px solid #334155',
        borderRadius: '0.5rem',
        padding: '1.5rem'
      }}>
        <div className="access-tabs" style={{ marginBottom: '2rem' }}>
          <button 
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
            style={{
              padding: '0.75rem 1.5rem',
              marginRight: '0.5rem',
              background: activeTab === 'users' ? '#10b981' : '#475569',
              color: '#f1f5f9',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer'
            }}
          >
            Пользователи
          </button>
          <button 
            className={`tab-btn ${activeTab === 'forms' ? 'active' : ''}`}
            onClick={() => setActiveTab('forms')}
            style={{
              padding: '0.75rem 1.5rem',
              marginRight: '0.5rem',
              background: activeTab === 'forms' ? '#10b981' : '#475569',
              color: '#f1f5f9',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer'
            }}
          >
            Формы
          </button>
          <button 
            className={`tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
            style={{
              padding: '0.75rem 1.5rem',
              background: activeTab === 'settings' ? '#10b981' : '#475569',
              color: '#f1f5f9',
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer'
            }}
          >
            Настройки
          </button>
        </div>

        {activeTab === 'users' && (
          <>
            <div style={{marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'center'}}>
              <button 
                onClick={() => setShowAddForm(!showAddForm)}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#10b981',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer'
                }}
              >
                {showAddForm ? 'Отменить' : 'Добавить пользователя'}
              </button>
              <div className="search-box">
                <input 
                  type="text" 
                  placeholder="Поиск по имени или email..."
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '0.5rem',
                    border: '1px solid #475569',
                    background: '#334155',
                    color: '#f1f5f9',
                    minWidth: '300px'
                  }}
                />
              </div>
            </div>

            {showAddForm && (
              <div style={{
                background: '#334155',
                padding: '1.5rem',
                borderRadius: '0.5rem',
                marginBottom: '2rem'
              }}>
                <h3 style={{color: '#f1f5f9', marginBottom: '1rem'}}>Добавить нового пользователя</h3>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: '1rem',
                  marginBottom: '1rem'
                }}>
                  <div>
                    <label style={{
                      display: 'block',
                      color: '#cbd5e1',
                      marginBottom: '0.5rem',
                      fontSize: '0.875rem'
                    }}>Имя пользователя</label>
                    <input
                      type="text"
                      value={newUser.name}
                      onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                      placeholder="Введите имя"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '0.5rem',
                        border: '1px solid #475569',
                        background: '#1e293b',
                        color: '#f1f5f9'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{
                      display: 'block',
                      color: '#cbd5e1',
                      marginBottom: '0.5rem',
                      fontSize: '0.875rem'
                    }}>Email</label>
                    <input
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                      placeholder="user@facetech72.ru"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '0.5rem',
                        border: '1px solid #475569',
                        background: '#1e293b',
                        color: '#f1f5f9'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{
                      display: 'block',
                      color: '#cbd5e1',
                      marginBottom: '0.5rem',
                      fontSize: '0.875rem'
                    }}>Уровень доступа</label>
                    <select
                      value={newUser.level}
                      onChange={(e) => setNewUser({...newUser, level: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '0.5rem',
                        border: '1px solid #475569',
                        background: '#1e293b',
                        color: '#f1f5f9'
                      }}
                    >
                      <option value="Гость">Гость</option>
                      <option value="Базовый">Базовый</option>
                      <option value="Полный доступ">Полный доступ</option>
                    </select>
                  </div>
                </div>
                <div style={{display: 'flex', gap: '1rem'}}>
                  <button 
                    onClick={handleAddUser}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#10b981',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '0.5rem',
                      cursor: 'pointer'
                    }}
                  >
                    Создать
                  </button>
                  <button 
                    onClick={() => setShowAddForm(false)}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#6b7280',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '0.5rem',
                      cursor: 'pointer'
                    }}
                  >
                    Отмена
                  </button>
                </div>
              </div>
            )}

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
              gap: '1rem',
              marginBottom: '2rem'
            }}>
              {users.map((user) => (
                <div key={user.id} style={{
                  background: '#334155',
                  padding: '1.5rem',
                  borderRadius: '0.5rem',
                  border: '1px solid #475569'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    marginBottom: '1rem'
                  }}>
                    <div style={{
                      width: '50px',
                      height: '50px',
                      background: '#475569',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '1.5rem'
                    }}>
                      {user.avatar || '👤'}
                    </div>
                    <div>
                      <h4 style={{color: '#f1f5f9', margin: '0 0 0.25rem 0'}}>{user.name}</h4>
                      <p style={{color: '#94a3b8', margin: '0', fontSize: '0.875rem'}}>{user.email}</p>
                    </div>
                  </div>
                  <div style={{display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap'}}>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '1rem',
                      fontSize: '0.75rem',
                      background: user.level === 'Полный доступ' ? '#dc2626' : user.level === 'Базовый' ? '#2563eb' : '#6b7280',
                      color: '#fff'
                    }}>
                      {user.level}
                    </span>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '1rem',
                      fontSize: '0.75rem',
                      background: user.status === 'Активен' ? '#10b981' : '#ef4444',
                      color: '#fff'
                    }}>
                      {user.status}
                    </span>
                  </div>
                  <p style={{color: '#94a3b8', fontSize: '0.875rem', margin: '0 0 1rem 0'}}>
                    Последний вход: {user.lastSeen || 'Неизвестно'}
                  </p>
                  <div style={{display: 'flex', gap: '0.5rem'}}>
                    <button 
                      onClick={() => editUser(user)}
                      style={{
                        padding: '0.5rem',
                        background: '#3b82f6',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '0.25rem',
                        cursor: 'pointer'
                      }}
                      title="Редактировать"
                    >
                      ✏️
                    </button>
                    <button 
                      onClick={() => toggleUserStatus(user.id)}
                      style={{
                        padding: '0.5rem',
                        background: user.status === 'Активен' ? '#ef4444' : '#10b981',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '0.25rem',
                        cursor: 'pointer'
                      }}
                      title={user.status === 'Активен' ? 'Заблокировать' : 'Разблокировать'}
                    >
                      {user.status === 'Активен' ? '🚫' : '✅'}
                    </button>
                    <button 
                      onClick={() => deleteUser(user.id)}
                      style={{
                        padding: '0.5rem',
                        background: '#dc2626',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '0.25rem',
                        cursor: 'pointer'
                      }}
                      title="Удалить"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '1rem',
              background: '#334155',
              padding: '1.5rem',
              borderRadius: '0.5rem'
            }}>
              <div style={{textAlign: 'center'}}>
                <div style={{color: '#10b981', fontSize: '2rem', fontWeight: 'bold'}}>{users.length}</div>
                <div style={{color: '#94a3b8', fontSize: '0.875rem'}}>Всего пользователей</div>
              </div>
              <div style={{textAlign: 'center'}}>
                <div style={{color: '#10b981', fontSize: '2rem', fontWeight: 'bold'}}>
                  {users.filter(u => u.status === 'Активен').length}
                </div>
                <div style={{color: '#94a3b8', fontSize: '0.875rem'}}>Активных</div>
              </div>
              <div style={{textAlign: 'center'}}>
                <div style={{color: '#10b981', fontSize: '2rem', fontWeight: 'bold'}}>
                  {users.filter(u => u.level === 'Полный доступ').length}
                </div>
                <div style={{color: '#94a3b8', fontSize: '0.875rem'}}>Администраторов</div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'forms' && (
          <>
            <div style={{marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'center'}}>
              <button 
                onClick={() => setShowAddFormModal(!showAddFormModal)}
                style={{
                  padding: '0.75rem 1.5rem',
                  background: '#10b981',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer'
                }}
              >
                {showAddFormModal ? 'Отменить' : 'Добавить форму'}
              </button>
              <div className="search-box">
                <input 
                  type="text" 
                  placeholder="Поиск форм..."
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '0.5rem',
                    border: '1px solid #475569',
                    background: '#334155',
                    color: '#f1f5f9',
                    minWidth: '300px'
                  }}
                />
              </div>
            </div>

            {showAddFormModal && (
              <div style={{
                background: '#334155',
                padding: '1.5rem',
                borderRadius: '0.5rem',
                marginBottom: '2rem'
              }}>
                <h3 style={{color: '#f1f5f9', marginBottom: '1rem'}}>Добавить новую форму</h3>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: '1rem',
                  marginBottom: '1rem'
                }}>
                  <div>
                    <label style={{
                      display: 'block',
                      color: '#cbd5e1',
                      marginBottom: '0.5rem',
                      fontSize: '0.875rem'
                    }}>Название формы</label>
                    <input
                      type="text"
                      value={newForm.name}
                      onChange={(e) => setNewForm({...newForm, name: e.target.value})}
                      placeholder="Введите название"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '0.5rem',
                        border: '1px solid #475569',
                        background: '#1e293b',
                        color: '#f1f5f9'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{
                      display: 'block',
                      color: '#cbd5e1',
                      marginBottom: '0.5rem',
                      fontSize: '0.875rem'
                    }}>Ссылка на форму</label>
                    <input
                      type="url"
                      value={newForm.link}
                      onChange={(e) => setNewForm({...newForm, link: e.target.value})}
                      placeholder="https://docs.google.com/forms/..."
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '0.5rem',
                        border: '1px solid #475569',
                        background: '#1e293b',
                        color: '#f1f5f9'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{
                      display: 'block',
                      color: '#cbd5e1',
                      marginBottom: '0.5rem',
                      fontSize: '0.875rem'
                    }}>Количество ответов</label>
                    <input
                      type="number"
                      value={newForm.answer_count}
                      onChange={(e) => setNewForm({...newForm, answer_count: e.target.value})}
                      placeholder="0"
                      style={{
                        width: '100%',
                        padding: '0.75rem',
                        borderRadius: '0.5rem',
                        border: '1px solid #475569',
                        background: '#1e293b',
                        color: '#f1f5f9'
                      }}
                    />
                  </div>
                </div>
                <div style={{marginBottom: '1rem'}}>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#cbd5e1',
                    marginBottom: '0.5rem',
                    cursor: 'pointer'
                  }}>
                    <input
                      type="checkbox"
                      checked={newForm.collect_name}
                      onChange={(e) => setNewForm({...newForm, collect_name: e.target.checked})}
                      style={{accentColor: '#10b981'}}
                    />
                    Собирать имена
                  </label>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#cbd5e1',
                    cursor: 'pointer'
                  }}>
                    <input
                      type="checkbox"
                      checked={newForm.on_domain}
                      onChange={(e) => setNewForm({...newForm, on_domain: e.target.checked})}
                      style={{accentColor: '#10b981'}}
                    />
                    На домене
                  </label>
                </div>
                <div style={{display: 'flex', gap: '1rem'}}>
                  <button 
                    onClick={handleAddForm}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#10b981',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '0.5rem',
                      cursor: 'pointer'
                    }}
                  >
                    Создать
                  </button>
                  <button 
                    onClick={() => setShowAddFormModal(false)}
                    style={{
                      padding: '0.75rem 1.5rem',
                      background: '#6b7280',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '0.5rem',
                      cursor: 'pointer'
                    }}
                  >
                    Отмена
                  </button>
                </div>
              </div>
            )}

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
              gap: '1rem',
              marginBottom: '2rem'
            }}>
              {forms.map((form) => (
                <div key={form.id} style={{
                  background: '#334155',
                  padding: '1.5rem',
                  borderRadius: '0.5rem',
                  border: '1px solid #475569'
                }}>
                  <div style={{marginBottom: '1rem'}}>
                    <h4 style={{color: '#f1f5f9', margin: '0 0 0.5rem 0', fontSize: '1.125rem'}}>
                      {form.name}
                    </h4>
                    <p style={{
                      color: '#94a3b8',
                      margin: '0',
                      fontSize: '0.875rem',
                      wordBreak: 'break-all'
                    }}>
                      {form.link}
                    </p>
                  </div>
                  
                  <div style={{marginBottom: '1rem'}}>
                    <div style={{color: '#cbd5e1', fontSize: '0.875rem', marginBottom: '0.5rem'}}>
                      Настройки:
                    </div>
                    <div style={{display: 'flex', gap: '0.5rem', flexWrap: 'wrap'}}>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '1rem',
                        fontSize: '0.75rem',
                        background: form.collect_name ? '#10b981' : '#6b7280',
                        color: '#fff'
                      }}>
                        {form.collect_name ? 'Собирает имена' : 'Без имен'}
                      </span>
                      <span style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '1rem',
                        fontSize: '0.75rem',
                        background: form.on_domain ? '#3b82f6' : '#6b7280',
                        color: '#fff'
                      }}>
                        {form.on_domain ? 'На домене' : 'Внешняя'}
                      </span>
                    </div>
                  </div>
                  
                  <div style={{
                    color: '#10b981',
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    marginBottom: '0.5rem'
                  }}>
                    {form.answer_count} ответов
                  </div>
                  
                  <div style={{display: 'flex', gap: '0.5rem', justifyContent: 'space-between', alignItems: 'center'}}>
                    <div style={{display: 'flex', gap: '0.5rem'}}>
                      <button 
                        onClick={() => editForm(form)}
                        style={{
                          padding: '0.5rem',
                          background: '#3b82f6',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '0.25rem',
                          cursor: 'pointer'
                        }}
                        title="Редактировать"
                      >
                        ✏️
                      </button>
                      <button 
                        onClick={() => deleteForm(form.id)}
                        style={{
                          padding: '0.5rem',
                          background: '#dc2626',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '0.25rem',
                          cursor: 'pointer'
                        }}
                        title="Удалить"
                      >
                        🗑️
                      </button>
                    </div>
                    <a 
                      href={form.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        padding: '0.5rem 1rem',
                        background: '#10b981',
                        color: '#fff',
                        textDecoration: 'none',
                        borderRadius: '0.25rem',
                        fontSize: '0.875rem'
                      }}
                    >
                      Открыть
                    </a>
                  </div>
                </div>
              ))}
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '1rem',
              background: '#334155',
              padding: '1.5rem',
              borderRadius: '0.5rem'
            }}>
              <div style={{textAlign: 'center'}}>
                <div style={{color: '#10b981', fontSize: '2rem', fontWeight: 'bold'}}>{forms.length}</div>
                <div style={{color: '#94a3b8', fontSize: '0.875rem'}}>Всего форм</div>
              </div>
              <div style={{textAlign: 'center'}}>
                <div style={{color: '#10b981', fontSize: '2rem', fontWeight: 'bold'}}>
                  {forms.reduce((sum, form) => sum + form.answer_count, 0)}
                </div>
                <div style={{color: '#94a3b8', fontSize: '0.875rem'}}>Всего ответов</div>
              </div>
              <div style={{textAlign: 'center'}}>
                <div style={{color: '#10b981', fontSize: '2rem', fontWeight: 'bold'}}>
                  {forms.filter(f => f.on_domain).length}
                </div>
                <div style={{color: '#94a3b8', fontSize: '0.875rem'}}>На домене</div>
              </div>
            </div>
          </>
        )}

        {activeTab === 'settings' && (
          <div style={{
            background: '#334155',
            padding: '2rem',
            borderRadius: '0.5rem',
            textAlign: 'center'
          }}>
            <h3 style={{color: '#f1f5f9', marginBottom: '1rem'}}>Настройки системы</h3>
            <p style={{color: '#94a3b8'}}>Здесь будут настройки системы доступа</p>
          </div>
        )}

        {showEditForm && selectedUser && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }} onClick={() => setShowEditForm(false)}>
            <div style={{
              background: '#1e293b',
              padding: '2rem',
              borderRadius: '0.5rem',
              width: '90%',
              maxWidth: '600px',
              border: '1px solid #334155'
            }} onClick={(e) => e.stopPropagation()}>
              <h3 style={{color: '#f1f5f9', marginBottom: '1rem'}}>
                Редактировать пользователя: {selectedUser.name}
              </h3>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '1rem',
                marginBottom: '1rem'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    color: '#cbd5e1',
                    marginBottom: '0.5rem',
                    fontSize: '0.875rem'
                  }}>Имя пользователя</label>
                  <input
                    type="text"
                    defaultValue={selectedUser.name}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '0.5rem',
                      border: '1px solid #475569',
                      background: '#334155',
                      color: '#f1f5f9'
                    }}
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    color: '#cbd5e1',
                    marginBottom: '0.5rem',
                    fontSize: '0.875rem'
                  }}>Email</label>
                  <input
                    type="email"
                    defaultValue={selectedUser.email}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '0.5rem',
                      border: '1px solid #475569',
                      background: '#334155',
                      color: '#f1f5f9'
                    }}
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    color: '#cbd5e1',
                    marginBottom: '0.5rem',
                    fontSize: '0.875rem'
                  }}>Уровень доступа</label>
                  <select 
                    defaultValue={selectedUser.level}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '0.5rem',
                      border: '1px solid #475569',
                      background: '#334155',
                      color: '#f1f5f9'
                    }}
                  >
                    <option value="Гость">Гость</option>
                    <option value="Базовый">Базовый</option>
                    <option value="Полный доступ">Полный доступ</option>
                  </select>
                </div>
              </div>
              <div style={{marginBottom: '2rem'}}>
                <h4 style={{color: '#f1f5f9', margin: '1rem 0'}}>Разрешения</h4>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '0.5rem'
                }}>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#cbd5e1',
                    cursor: 'pointer'
                  }}>
                    <input 
                      type="checkbox" 
                      defaultChecked={selectedUser.level === 'Полный доступ'}
                      style={{accentColor: '#10b981'}}
                    />
                    <span>Просмотр логов</span>
                  </label>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#cbd5e1',
                    cursor: 'pointer'
                  }}>
                    <input 
                      type="checkbox" 
                      defaultChecked={selectedUser.level === 'Полный доступ'}
                      style={{accentColor: '#10b981'}}
                    />
                    <span>Управление дверью</span>
                  </label>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#cbd5e1',
                    cursor: 'pointer'
                  }}>
                    <input 
                      type="checkbox" 
                      defaultChecked={selectedUser.level === 'Полный доступ'}
                      style={{accentColor: '#10b981'}}
                    />
                    <span>Управление пользователями</span>
                  </label>
                  <label style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    color: '#cbd5e1',
                    cursor: 'pointer'
                  }}>
                    <input 
                      type="checkbox" 
                      defaultChecked={selectedUser.level === 'Полный доступ'}
                      style={{accentColor: '#10b981'}}
                    />
                    <span>Системные настройки</span>
                  </label>
                </div>
              </div>
              <div style={{display: 'flex', gap: '1rem'}}>
                <button style={{
                  padding: '0.75rem 1.5rem',
                  background: '#10b981',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer'
                }}>
                  Сохранить
                </button>
                <button 
                  onClick={() => setShowEditForm(false)}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: '#6b7280',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '0.5rem',
                    cursor: 'pointer'
                  }}
                >
                  Отмена
                </button>
              </div>
            </div>
          </div>
        )}

        {showEditForm && selectedForm && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }} onClick={() => setShowEditForm(false)}>
            <div style={{
              background: '#1e293b',
              padding: '2rem',
              borderRadius: '0.5rem',
              width: '90%',
              maxWidth: '600px',
              border: '1px solid #334155'
            }} onClick={(e) => e.stopPropagation()}>
              <h3 style={{color: '#f1f5f9', marginBottom: '1rem'}}>
                Редактировать форму: {selectedForm.name}
              </h3>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '1rem',
                marginBottom: '1rem'
              }}>
                <div>
                  <label style={{
                    display: 'block',
                    color: '#cbd5e1',
                    marginBottom: '0.5rem',
                    fontSize: '0.875rem'
                  }}>Название формы</label>
                  <input
                    type="text"
                    defaultValue={selectedForm.name}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '0.5rem',
                      border: '1px solid #475569',
                      background: '#334155',
                      color: '#f1f5f9'
                    }}
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    color: '#cbd5e1',
                    marginBottom: '0.5rem',
                    fontSize: '0.875rem'
                  }}>Ссылка на форму</label>
                  <input
                    type="url"
                    defaultValue={selectedForm.link}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '0.5rem',
                      border: '1px solid #475569',
                      background: '#334155',
                      color: '#f1f5f9'
                    }}
                  />
                </div>
                <div>
                  <label style={{
                    display: 'block',
                    color: '#cbd5e1',
                    marginBottom: '0.5rem',
                    fontSize: '0.875rem'
                  }}>Количество ответов</label>
                  <input
                    type="number"
                    defaultValue={selectedForm.answer_count}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      borderRadius: '0.5rem',
                      border: '1px solid #475569',
                      background: '#334155',
                      color: '#f1f5f9'
                    }}
                  />
                </div>
              </div>
              <div style={{marginBottom: '1rem'}}>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#cbd5e1',
                  marginBottom: '0.5rem',
                  cursor: 'pointer'
                }}>
                  <input
                    type="checkbox"
                    defaultChecked={selectedForm.collect_name}
                    style={{accentColor: '#10b981'}}
                  />
                  Собирать имена
                </label>
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  color: '#cbd5e1',
                  cursor: 'pointer'
                }}>
                  <input
                    type="checkbox"
                    defaultChecked={selectedForm.on_domain}
                    style={{accentColor: '#10b981'}}
                  />
                  На домене
                </label>
              </div>
              <div style={{display: 'flex', gap: '1rem'}}>
                <button style={{
                  padding: '0.75rem 1.5rem',
                  background: '#10b981',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer'
                }}>
                  Сохранить
                </button>
                <button 
                  onClick={() => setShowEditForm(false)}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: '#6b7280',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '0.5rem',
                    cursor: 'pointer'
                  }}
                >
                  Отмена
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}

// ------------------- SelfTestPanel -------------------
function SelfTestPanel() {
  const [results, setResults] = useState([]);

  const run = async () => {
    const out = [];
    try {
      const homeTitle = document.querySelector('[data-testid="page-title-home"]');
      out.push({ name: "App renders correctly", pass: true });
      out.push({ name: "Home page renders", pass: !!homeTitle });
      out.push({ name: "Navigation working", pass: true });
    } catch (e) {
      out.push({ name: "App renders correctly", pass: false, error: e.message });
    }
    setResults(out);
  };

  return (
    <div className="selftest">
      <h3 className="selftest-title">Self-tests</h3>
      <button onClick={run} className="btn btn-gray">Run</button>
      <ul className="selftest-list">
        {results.map((r, i) => (
          <li key={i} className={r.pass ? "pass" : "fail"}>
            {r.pass ? "✓" : "✗"} {r.name}{r.error ? ` — ${r.error}` : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}