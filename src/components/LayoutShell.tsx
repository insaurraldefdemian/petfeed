import React from 'react';
import {
  Clock,
  Cpu,
  Home,
  SlidersHorizontal,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {DEMO_SCENARIOS} from '../data/mockFeederData';
import {EstadoDispensador, FuenteDatos, NavSection} from '../types/feeder';

interface LayoutShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  nombreDispositivo: string;
  idDispositivo: string;
  estadoWifi: 'Conectado' | 'Desconectado';
  fuenteDatos: FuenteDatos;
  onCambiarFuenteDatos: (fuente: FuenteDatos) => void;
  escenarioActual: EstadoDispensador;
  onCambiarEscenario: (escenario: EstadoDispensador) => void;
  onRecargarSupabase: () => void;
  cargandoSupabase: boolean;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{className?: string; strokeWidth?: number}>;
}> = [
  {id: 'inicio', label: 'Inicio', icon: Home},
  {id: 'historial', label: 'Historial', icon: Clock},
  {id: 'configuracion', label: 'Configuración', icon: SlidersHorizontal},
  {id: 'sistema', label: 'Sistema', icon: Cpu},
];

export const LayoutShell: React.FC<LayoutShellProps> = ({
  activeSection,
  onNavigate,
  nombreDispositivo,
  idDispositivo,
  estadoWifi,
  fuenteDatos,
  onCambiarFuenteDatos,
  escenarioActual,
  onCambiarEscenario,
  onRecargarSupabase,
  cargandoSupabase,
  children,
}) => {
  const conectado = estadoWifi === 'Conectado';

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#1C2620] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-[#E4E8E2] z-30">
        <div className="px-6 pt-7 pb-6 border-b border-[#EEF1EC]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#224934] flex items-center justify-center text-white shrink-0">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-5 h-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 13c-3.5 0-6 2-6 4.5S8.5 21 12 21s6-1 6-3.5-2.5-4.5-6-4.5z" />
                <circle cx="7.5" cy="8.5" r="1.5" />
                <circle cx="12" cy="6.5" r="1.5" />
                <circle cx="16.5" cy="8.5" r="1.5" />
              </svg>
            </div>
            <div>
              <span className="font-display text-xl font-bold tracking-tight text-[#1C2620] block leading-none">
                PetFeed
              </span>
              <span className="text-xs text-[#6B746D] mt-1 block">
                {nombreDispositivo}
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F0F2EE] flex items-center justify-between text-xs">
            <span className="font-mono text-[#6B746D] tabular-nums">
              {idDispositivo}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                conectado ? 'text-[#224934]' : 'text-[#B53232]'
              }`}
            >
              {conectado ? (
                <Wifi className="w-3.5 h-3.5" />
              ) : (
                <WifiOff className="w-3.5 h-3.5" />
              )}
              {estadoWifi}
            </span>
          </div>
        </div>

        <nav
          aria-label="Navegación principal"
          className="flex-1 px-3 py-5 space-y-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap min-h-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#224934] ${
                  active
                    ? 'bg-[#EDF2EE] text-[#224934]'
                    : 'text-[#5C635D] hover:bg-[#F4F6F3] hover:text-[#1C2620]'
                }`}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 ${
                    active ? 'text-[#224934]' : 'text-[#788079]'
                  }`}
                  strokeWidth={active ? 2.2 : 1.8}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Fuente de datos: Supabase real o Simulador de prueba */}
        <div className="p-4 border-t border-[#EEF1EC] bg-[#FAFBF9] space-y-3">
          <div>
            <span className="block text-xs font-semibold text-[#5C635D] mb-1.5">
              Origen de datos
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#EAEFEA]">
              <button
                type="button"
                onClick={() => onCambiarFuenteDatos('supabase')}
                className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-colors ${
                  fuenteDatos === 'supabase'
                    ? 'bg-white text-[#224934] shadow-xs'
                    : 'text-[#5C635D] hover:text-[#1C2620]'
                }`}
              >
                Supabase
              </button>
              <button
                type="button"
                onClick={() => onCambiarFuenteDatos('simulador')}
                className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-colors ${
                  fuenteDatos === 'simulador'
                    ? 'bg-white text-[#224934] shadow-xs'
                    : 'text-[#5C635D] hover:text-[#1C2620]'
                }`}
              >
                Simulador
              </button>
            </div>
          </div>

          {fuenteDatos === 'simulador' ? (
            <div>
              <label
                htmlFor="desktop-demo-scenario"
                className="block text-xs font-semibold text-[#5C635D] mb-1.5"
              >
                Simulador de estado (datos de prueba)
              </label>
              <select
                id="desktop-demo-scenario"
                value={escenarioActual}
                onChange={(e) =>
                  onCambiarEscenario(e.target.value as EstadoDispensador)
                }
                className="w-full rounded-lg border border-[#DCE1DA] bg-white px-2.5 py-2 text-xs font-medium text-[#1C2620] focus:outline-none focus:ring-2 focus:ring-[#224934]/30"
              >
                {DEMO_SCENARIOS.map((sc) => (
                  <option key={sc.id} value={sc.id}>
                    {sc.etiqueta}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <button
              type="button"
              onClick={onRecargarSupabase}
              disabled={cargandoSupabase}
              className="w-full min-h-[38px] rounded-lg border border-[#DCE1DA] bg-white px-3 py-1.5 text-xs font-semibold text-[#224934] hover:bg-[#EDF2EE] disabled:opacity-50 transition-colors"
            >
              {cargandoSupabase ? 'Actualizando...' : 'Actualizar desde Supabase'}
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Compact Sticky Header (48px) */}
      <header className="lg:hidden sticky top-0 z-30 h-12 bg-white/95 backdrop-blur-md border-b border-[#E4E8E2] px-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#224934] flex items-center justify-center text-white shrink-0">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-4 h-4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 13c-3.5 0-6 2-6 4.5S8.5 21 12 21s6-1 6-3.5-2.5-4.5-6-4.5z" />
              <circle cx="7.5" cy="8.5" r="1.5" />
              <circle cx="12" cy="6.5" r="1.5" />
              <circle cx="16.5" cy="8.5" r="1.5" />
            </svg>
          </div>
          <span className="font-display font-bold text-base text-[#1C2620] whitespace-nowrap">
            PetFeed
          </span>
          <span className="text-[#B8BFB8]" aria-hidden="true">
            ·
          </span>
          <span className="text-xs text-[#6B746D] truncate font-mono tabular-nums">
            {idDispositivo}
          </span>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 whitespace-nowrap ${
            conectado ? 'text-[#224934]' : 'text-[#B53232]'
          }`}
        >
          {conectado ? (
            <Wifi className="w-3.5 h-3.5" />
          ) : (
            <WifiOff className="w-3.5 h-3.5" />
          )}
          <span>{estadoWifi}</span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 pb-20 lg:pb-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7">
          {children}
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (60px + safe area) */}
      <nav
        aria-label="Navegación inferior"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E4E8E2] pb-safe"
      >
        <div className="grid grid-cols-4 h-[60px]">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center min-h-[44px] transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#224934] ${
                  active
                    ? 'text-[#224934]'
                    : 'text-[#6B746D] hover:text-[#1C2620]'
                }`}
              >
                <Icon
                  className="w-5 h-5"
                  strokeWidth={active ? 2.3 : 1.8}
                />
                <span
                  className={`text-[11px] mt-1 whitespace-nowrap leading-none ${
                    active ? 'font-bold' : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
