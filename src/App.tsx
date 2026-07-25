/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Github, 
  Workflow, 
  ExternalLink, 
  CheckCircle2, 
  Settings, 
  Globe, 
  Terminal, 
  Send, 
  Copy, 
  Check, 
  RefreshCw,
  GitBranch,
  FolderGit2,
  Code2,
  AlertCircle,
  Key,
  Layers,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface RepoData {
  full_name: string;
  description: string;
  default_branch: string;
  html_url: string;
  visibility: string;
  updated_at: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  template_repository?: {
    full_name: string;
  };
}

interface CommitData {
  sha: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    };
  };
  html_url: string;
}

export default function App() {
  const [repoInput, setRepoInput] = useState('miataco23/n8n_auto');
  const [activeRepo, setActiveRepo] = useState('miataco23/n8n_auto');
  const [repoData, setRepoData] = useState<RepoData | null>(null);
  const [commits, setCommits] = useState<CommitData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Tab selection
  const [activeTab, setActiveTab] = useState<'studio-sync' | 'repo-inspector' | 'n8n-webhook' | 'code-snippets'>('studio-sync');

  // n8n webhook tester
  const [webhookUrl, setWebhookUrl] = useState('');
  const [webhookPayload, setWebhookPayload] = useState('{\n  "event": "ai_studio_trigger",\n  "data": "Sample payload from AI Studio"\n}');
  const [webhookResponse, setWebhookResponse] = useState<string | null>(null);
  const [testingWebhook, setTestingWebhook] = useState(false);

  // Copy state
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const fetchRepoInfo = async (repoName: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`https://api.github.com/repos/${repoName}`);
      if (!res.ok) {
        if (res.status === 404) {
          throw new Error('Repositorio no encontrado o es privado (requiere token de acceso).');
        }
        throw new Error(`Error de la API de GitHub: ${res.statusText}`);
      }
      const data = await res.json();
      setRepoData(data);

      // Fetch recent commits
      const commitsRes = await fetch(`https://api.github.com/repos/${repoName}/commits?per_page=5`);
      if (commitsRes.ok) {
        const commitsData = await commitsRes.json();
        setCommits(commitsData);
      }
      setActiveRepo(repoName);
    } catch (err: any) {
      setError(err.message || 'Ocurrió un error al cargar la información.');
      setRepoData(null);
      setCommits([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRepoInfo('miataco23/n8n_auto');
  }, []);

  const handleRepoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (repoInput.trim()) {
      fetchRepoInfo(repoInput.trim());
    }
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(key);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const handleTestWebhook = async () => {
    if (!webhookUrl) return;
    setTestingWebhook(true);
    setWebhookResponse(null);
    try {
      let parsedPayload = {};
      try {
        parsedPayload = JSON.parse(webhookPayload);
      } catch (e) {
        parsedPayload = { raw: webhookPayload };
      }

      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(parsedPayload),
      });

      const text = await res.text();
      try {
        setWebhookResponse(JSON.stringify(JSON.parse(text), null, 2));
      } catch {
        setWebhookResponse(text || `Status: ${res.status} ${res.statusText}`);
      }
    } catch (err: any) {
      setWebhookResponse(`Error al conectar con el Webhook: ${err.message}`);
    } finally {
      setTestingWebhook(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-sky-500/10 border border-sky-500/20 rounded-xl text-sky-400">
              <Github className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                Conexión GitHub & n8n
                <span className="text-xs px-2 py-0.5 bg-sky-500/10 border border-sky-500/30 text-sky-400 rounded-full font-mono">
                  {activeRepo}
                </span>
              </h1>
              <p className="text-xs text-slate-400">
                Guía interactiva de sincronización con Google AI Studio y flujos n8n
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`https://github.com/${activeRepo}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Ver en GitHub
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Quick Repo Selector Banner */}
        <section className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <FolderGit2 className="w-5 h-5 text-sky-400 shrink-0" />
            <div>
              <div className="text-sm font-medium text-slate-200">Repositorio detectado:</div>
              <div className="text-xs text-slate-400">Ingresa o verifica cualquier repositorio público de GitHub</div>
            </div>
          </div>

          <form onSubmit={handleRepoSubmit} className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <input
                type="text"
                value={repoInput}
                onChange={(e) => setRepoInput(e.target.value)}
                placeholder="usuario/repositorio"
                className="w-full pl-3 pr-8 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-200 focus:outline-none focus:border-sky-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors shrink-0"
            >
              {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              Consultar
            </button>
          </form>
        </section>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
          {[
            { id: 'studio-sync', label: '1. Sincronizar en AI Studio', icon: Settings },
            { id: 'repo-inspector', label: '2. Estado del Repositorio', icon: Github },
            { id: 'n8n-webhook', label: '3. Probador de n8n Webhook', icon: Workflow },
            { id: 'code-snippets', label: '4. Código e Integraciones', icon: Code2 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all shrink-0 ${
                  isActive
                    ? 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* TAB 1: AI STUDIO SYNC INSTRUCTIONS */}
        {activeTab === 'studio-sync' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-4">
              <h2 className="text-xl font-semibold text-slate-100 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                ¿Cómo conectar tu proyecto de AI Studio a <code className="text-sky-400 font-mono bg-slate-800 px-2 py-0.5 rounded">{activeRepo}</code>?
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Para vincular tu aplicación actual directamente con tu repositorio de GitHub desde esta interfaz de desarrollo de Google AI Studio, sigue estos 3 sencillos pasos:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-3 relative overflow-hidden">
                  <div className="w-8 h-8 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 font-semibold flex items-center justify-center text-sm">
                    1
                  </div>
                  <h3 className="text-sm font-semibold text-slate-200">Abre el Menú de Ajustes</h3>
                  <p className="text-xs text-slate-400 leading-normal">
                    En la barra superior de Google AI Studio (arriba a la derecha), haz clic en el botón de **Configuración / Ajustes** o el icono de exportación.
                  </p>
                </div>

                <div className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-3 relative overflow-hidden">
                  <div className="w-8 h-8 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 font-semibold flex items-center justify-center text-sm">
                    2
                  </div>
                  <h3 className="text-sm font-semibold text-slate-200">Selecciona "Export / Sync to GitHub"</h3>
                  <p className="text-xs text-slate-400 leading-normal">
                    Elige la opción de vincular con GitHub. Si es tu primera vez, autoriza el acceso a tu cuenta de GitHub.
                  </p>
                </div>

                <div className="p-5 bg-slate-950 border border-slate-800 rounded-xl space-y-3 relative overflow-hidden">
                  <div className="w-8 h-8 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 font-semibold flex items-center justify-center text-sm">
                    3
                  </div>
                  <h3 className="text-sm font-semibold text-slate-200">Vincular Repositorio</h3>
                  <p className="text-xs text-slate-400 leading-normal">
                    Selecciona tu repositorio <code className="text-sky-400 font-mono">{activeRepo}</code> para guardar commits automáticos o sincronizar ramas.
                  </p>
                </div>
              </div>
            </div>

            {/* Additional info card */}
            <div className="p-5 bg-sky-950/20 border border-sky-800/40 rounded-xl flex items-start gap-4">
              <Key className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-sm font-medium text-sky-200">Integración con n8n en el Repositorio</h4>
                <p className="text-xs text-sky-300/80 leading-relaxed">
                  Tu repositorio <span className="font-mono text-sky-200">{activeRepo}</span> proviene de una plantilla de AI Studio. Puedes almacenar dentro de él los archivos de flujos de n8n (JSONs de workflows) en una carpeta llamada <code className="bg-sky-950 border border-sky-700/50 px-1.5 py-0.5 rounded text-sky-200">/n8n-workflows/</code> para control de versiones.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: REPO INSPECTOR */}
        {activeTab === 'repo-inspector' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {loading && (
              <div className="p-12 text-center space-y-3 bg-slate-900/30 border border-slate-800 rounded-2xl">
                <RefreshCw className="w-8 h-8 text-sky-400 animate-spin mx-auto" />
                <p className="text-sm text-slate-400">Consultando API de GitHub para {activeRepo}...</p>
              </div>
            )}

            {error && (
              <div className="p-6 bg-rose-950/20 border border-rose-800/40 rounded-2xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-medium text-rose-200">No se pudo cargar la información del repositorio</h4>
                  <p className="text-xs text-rose-300/80 mt-1">{error}</p>
                </div>
              </div>
            )}

            {repoData && !loading && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Repo summary card */}
                <div className="md:col-span-1 p-5 bg-slate-900/50 border border-slate-800 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase font-mono text-slate-400 tracking-wider">Repositorio</span>
                    <span className="px-2 py-0.5 bg-slate-800 text-slate-300 text-xs rounded border border-slate-700 capitalize">
                      {repoData.visibility}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-100 font-mono">{repoData.full_name}</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      {repoData.description || 'Sin descripción en GitHub'}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-800 space-y-2 text-xs">
                    <div className="flex justify-between text-slate-300">
                      <span className="text-slate-500">Rama principal:</span>
                      <span className="font-mono text-sky-400 flex items-center gap-1">
                        <GitBranch className="w-3 h-3" />
                        {repoData.default_branch}
                      </span>
                    </div>
                    {repoData.template_repository && (
                      <div className="flex justify-between text-slate-300">
                        <span className="text-slate-500">Plantilla base:</span>
                        <span className="font-mono text-slate-300 text-[11px] truncate max-w-[140px]">
                          {repoData.template_repository.full_name}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-300">
                      <span className="text-slate-500">Última actualización:</span>
                      <span>{new Date(repoData.updated_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <a
                    href={repoData.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
                  >
                    Abrir Repositorio <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Commits list */}
                <div className="md:col-span-2 p-5 bg-slate-900/50 border border-slate-800 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-sky-400" />
                      Últimos Commits
                    </h3>
                    <span className="text-xs text-slate-500 font-mono">{commits.length} commits recientes</span>
                  </div>

                  {commits.length === 0 ? (
                    <div className="text-xs text-slate-500 py-6 text-center">No hay commits registrados aún.</div>
                  ) : (
                    <div className="space-y-2.5">
                      {commits.map((c) => (
                        <div key={c.sha} className="p-3 bg-slate-950 border border-slate-800/80 rounded-xl space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <a
                              href={c.html_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs font-medium text-slate-200 hover:text-sky-400 transition-colors line-clamp-1"
                            >
                              {c.commit.message}
                            </a>
                            <span className="font-mono text-[10px] text-sky-400/80 px-1.5 py-0.5 bg-sky-500/10 rounded border border-sky-500/20 shrink-0">
                              {c.sha.substring(0, 7)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-slate-500">
                            <span>{c.commit.author.name}</span>
                            <span>{new Date(c.commit.author.date).toLocaleString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* TAB 3: N8N WEBHOOK TESTER */}
        {activeTab === 'n8n-webhook' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-2xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-pink-500/10 border border-pink-500/30 rounded-xl text-pink-400">
                  <Workflow className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-100">Probador de Webhooks de n8n</h3>
                  <p className="text-xs text-slate-400">
                    Si tienes un flujo activo en n8n con un nodo Webhook, prueba el envío de datos en tiempo real.
                  </p>
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    URL del Webhook de n8n (Production / Test URL)
                  </label>
                  <input
                    type="text"
                    value={webhookUrl}
                    onChange={(e) => setWebhookUrl(e.target.value)}
                    placeholder="https://tu-instancia-n8n.cloud/webhook/..."
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-pink-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Cuerpo del Mensaje JSON (Payload)
                  </label>
                  <textarea
                    rows={4}
                    value={webhookPayload}
                    onChange={(e) => setWebhookPayload(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 font-mono focus:outline-none focus:border-pink-500"
                  />
                </div>

                <button
                  onClick={handleTestWebhook}
                  disabled={!webhookUrl || testingWebhook}
                  className="px-4 py-2 bg-pink-600 hover:bg-pink-500 disabled:opacity-50 text-white rounded-xl text-xs font-medium flex items-center gap-2 transition-colors"
                >
                  {testingWebhook ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Enviando a n8n...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      Probar Webhook de n8n
                    </>
                  )}
                </button>

                {webhookResponse && (
                  <div className="pt-2">
                    <label className="block text-xs font-medium text-slate-300 mb-1">Respuesta del Servidor:</label>
                    <pre className="p-4 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-emerald-400 overflow-x-auto max-h-60">
                      {webhookResponse}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 4: CODE SNIPPETS */}
        {activeTab === 'code-snippets' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                <Terminal className="w-5 h-5 text-sky-400" />
                Ejemplos de Integración en Código
              </h3>

              {/* Snippet 1 */}
              <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300">
                    Llamar a n8n desde un endpoint de Express (Backend)
                  </span>
                  <button
                    onClick={() =>
                      handleCopy(
                        `app.post('/api/trigger-n8n', async (req, res) => {\n  const response = await fetch('YOUR_N8N_WEBHOOK_URL', {\n    method: 'POST',\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify(req.body)\n  });\n  const data = await response.json();\n  res.json(data);\n});`,
                        'express'
                      )
                    }
                    className="p-1.5 text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    {copiedText === 'express' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <pre className="p-3 bg-slate-950 rounded-lg text-xs font-mono text-slate-300 overflow-x-auto">
{`app.post('/api/trigger-n8n', async (req, res) => {
  const response = await fetch('YOUR_N8N_WEBHOOK_URL', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req.body)
  });
  const data = await response.json();
  res.json(data);
});`}
                </pre>
              </div>

              {/* Snippet 2 */}
              <div className="p-4 bg-slate-900/50 border border-slate-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300">
                    Consultar GitHub API para obtener archivos de {activeRepo}
                  </span>
                  <button
                    onClick={() =>
                      handleCopy(
                        `const getRepoFiles = async () => {\n  const res = await fetch('https://api.github.com/repos/${activeRepo}/contents');\n  const files = await res.json();\n  console.log(files);\n};`,
                        'github-contents'
                      )
                    }
                    className="p-1.5 text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    {copiedText === 'github-contents' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
                <pre className="p-3 bg-slate-950 rounded-lg text-xs font-mono text-slate-300 overflow-x-auto">
{`const getRepoFiles = async () => {
  const res = await fetch('https://api.github.com/repos/${activeRepo}/contents');
  const files = await res.json();
  console.log(files);
};`}
                </pre>
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}

