import React, {useMemo, useState} from 'react';
import {ActivityChart} from '../components/ActivityChart';
import {SupabaseStatusState} from '../components/SupabaseStatusState';
import {
  EstadoComederoESP32,
  FiltroHistorial,
  FuenteDatos,
} from '../types/feeder';
import {getCategoriaEventoEstilo} from '../utils/feederStatus';

interface HistoryScreenProps {
  estado: EstadoComederoESP32 | null;
  fuenteDatos: FuenteDatos;
  cargandoSupabase: boolean;
  errorSupabase: string | null;
  sinDatosSupabase: boolean;
  onRecargarSupabase: () => void;
  onUsarSimulador: () => void;
}

const FILTROS: Array<{id: FiltroHistorial; label: string}> = [
  {id: 'todos', label: 'Todos'},
  {id: 'alimentacion', label: 'Alimentación'},
  {id: 'intentos_fallidos', label: 'Intentos fallidos'},
  {id: 'alertas', label: 'Alertas'},
  {id: 'errores', label: 'Errores'},
];

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  estado,
  fuenteDatos,
  cargandoSupabase,
  errorSupabase,
  sinDatosSupabase,
  onRecargarSupabase,
  onUsarSimulador,
}) => {
  const [filtro, setFiltro] = useState<FiltroHistorial>('todos');

  const eventosFiltrados = useMemo(() => {
    if (!estado) return [];
    switch (filtro) {
      case 'todos':
        return estado.historialEventos;
      case 'alimentacion':
        return estado.historialEventos.filter(
          (e) => e.categoria === 'alimentacion'
        );
      case 'intentos_fallidos':
        return estado.historialEventos.filter(
          (e) => e.categoria === 'intento_fallido'
        );
      case 'alertas':
        return estado.historialEventos.filter((e) => e.categoria === 'alerta');
      case 'errores':
        return estado.historialEventos.filter((e) => e.categoria === 'error');
    }
  }, [estado, filtro]);

  if (fuenteDatos === 'supabase' && !estado) {
    return (
      <div className="space-y-5">
        <header>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold text-[#1C2620] tracking-tight">
            Historial de actividad
          </h1>
          <p className="text-sm text-[#6B746D] mt-0.5">
            Registro de porciones servidas, detecciones y eventos del comedero
          </p>
        </header>

        <SupabaseStatusState
          cargando={cargandoSupabase}
          error={errorSupabase}
          sinDatos={sinDatosSupabase}
          onReintentar={onRecargarSupabase}
          onUsarSimulador={onUsarSimulador}
        />
      </div>
    );
  }

  if (!estado) return null;

  const intentosFallidos = Math.max(
    0,
    estado.intentosDispensado - estado.porcionesConfirmadas
  );

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl sm:text-[26px] font-bold text-[#1C2620] tracking-tight">
          Historial de actividad
        </h1>
        <p className="text-sm text-[#6B746D] mt-0.5">
          Registro de porciones servidas, detecciones y eventos del comedero
        </p>
      </header>

      {fuenteDatos === 'supabase' && errorSupabase && (
        <div
          role="alert"
          className="rounded-xl bg-[#FFF8F8] border border-[#F1BABA] px-4 py-3 text-xs sm:text-sm text-[#9F2929]"
        >
          Error temporal de conexión con Supabase ({errorSupabase}). Reintentando automáticamente cada 2 s.
        </div>
      )}

      {/* A. Resumen */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white border border-[#E4E8E2] rounded-2xl p-4">
          <p className="text-xs text-[#6B746D] leading-snug">
            Porciones confirmadas
          </p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#224934] font-mono tabular-nums mt-1.5">
            {estado.porcionesConfirmadas}
          </p>
        </div>

        <div className="bg-white border border-[#E4E8E2] rounded-2xl p-4">
          <p className="text-xs text-[#6B746D] leading-snug">
            Total de intentos
          </p>
          <p className="font-display text-2xl sm:text-3xl font-bold text-[#1C2620] font-mono tabular-nums mt-1.5">
            {estado.intentosDispensado}
          </p>
        </div>

        <div className="bg-white border border-[#E4E8E2] rounded-2xl p-4">
          <p className="text-xs text-[#6B746D] leading-snug">
            Intentos fallidos
          </p>
          <p
            className={`font-display text-2xl sm:text-3xl font-bold font-mono tabular-nums mt-1.5 ${
              intentosFallidos > 0 ? 'text-[#A65A05]' : 'text-[#1C2620]'
            }`}
          >
            {intentosFallidos}
          </p>
        </div>
      </section>

      {/* Gráfico sencillo */}
      <ActivityChart datos={estado.actividadHoraria} />

      {/* C. Filtros + B. Registro de eventos */}
      <section className="bg-white border border-[#E4E8E2] rounded-2xl p-5">
        <div className="flex flex-col gap-3 pb-4 border-b border-[#EEF1EC]">
          <h2 className="font-display text-base font-semibold text-[#1C2620]">
            Registro de eventos
          </h2>

          <div
            role="tablist"
            aria-label="Filtrar historial de eventos"
            className="flex flex-wrap gap-1.5 p-1 bg-[#F2F4EF] rounded-xl w-fit"
          >
            {FILTROS.map((item) => {
              const activo = filtro === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={activo}
                  onClick={() => setFiltro(item.id)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    activo
                      ? 'bg-white text-[#224934] shadow-xs'
                      : 'text-[#5C635D] hover:text-[#1C2620]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {eventosFiltrados.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-semibold text-[#3E4740]">
              No hay eventos en esta categoría
            </p>
            <p className="text-xs text-[#6B746D] mt-1">
              Probá seleccionando otro filtro para ver todos los registros.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[#F0F2EE]">
            {eventosFiltrados.map((evt) => {
              const estilo = getCategoriaEventoEstilo(evt.categoria);
              return (
                <li
                  key={evt.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${estilo.dotColor}`}
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className={`text-sm font-bold ${estilo.labelColor}`}>
                          {evt.tipo}
                        </span>
                        <span className="text-xs text-[#6B746D]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs font-medium text-[#49524B]">
                          {evt.resultado}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#49524B] mt-0.5">
                        {evt.descripcion}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-mono text-[#6B746D] tabular-nums pl-5 sm:pl-0 shrink-0">
                    <span>{evt.fecha}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#3E4740]">
                      {evt.hora}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
