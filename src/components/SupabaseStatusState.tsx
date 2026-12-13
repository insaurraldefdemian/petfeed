import React from 'react';
import {Database, OctagonAlert, RefreshCw} from 'lucide-react';

interface SupabaseStatusStateProps {
  cargando: boolean;
  error: string | null;
  sinDatos: boolean;
  onReintentar: () => void;
  onUsarSimulador?: () => void;
}

export const SupabaseStatusState: React.FC<SupabaseStatusStateProps> = ({
  cargando,
  error,
  sinDatos,
  onReintentar,
  onUsarSimulador,
}) => {
  if (cargando) {
    return (
      <section
        aria-busy="true"
        aria-live="polite"
        className="bg-white border border-[#E4E8E2] rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-3">
          <RefreshCw className="w-5 h-5 text-[#224934] animate-spin shrink-0" />
          <div>
            <h2 className="font-display text-base font-semibold text-[#1C2620]">
              Consultando registros en Supabase...
            </h2>
            <p className="text-xs text-[#6B746D]">
              Obteniendo el estado actual y el historial del comedero.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="h-24 rounded-xl bg-[#F2F4EF] animate-pulse" />
          <div className="h-24 rounded-xl bg-[#F2F4EF] animate-pulse" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        role="alert"
        className="bg-[#FFF8F8] border border-[#F1BABA] rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FCE3E3] text-[#C93B3B] flex items-center justify-center shrink-0">
            <OctagonAlert className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#9F2929]">
              Error de conexión con Supabase
            </h2>
            <p className="text-sm text-[#49524B] mt-1 leading-relaxed">
              {error}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={onReintentar}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#224934] text-white text-sm font-semibold hover:bg-[#193727] inline-flex items-center gap-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Reintentar conexión</span>
          </button>

          {onUsarSimulador && (
            <button
              type="button"
              onClick={onUsarSimulador}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE1DA] bg-white text-[#49524B] text-sm font-semibold hover:bg-[#F4F6F3] transition-colors"
            >
              Ver modo simulador
            </button>
          )}
        </div>
      </section>
    );
  }

  if (sinDatos) {
    return (
      <section className="bg-white border border-[#E4E8E2] rounded-2xl p-6 text-center sm:text-left">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-[#EDF2EE] text-[#224934] flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#1C2620]">
                Todavía no hay registros en Supabase
              </h2>
              <p className="text-xs sm:text-sm text-[#5C635D] mt-1 max-w-xl leading-relaxed">
                La conexión con la tabla <span className="font-mono">registros_comedero</span> fue exitosa, pero aún no contiene filas. Insertá un registro de prueba en Supabase para ver el peso del plato, el estado y las porciones reales.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onReintentar}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE1DA] bg-[#FAFBF9] text-sm font-semibold text-[#224934] hover:bg-[#EDF2EE] inline-flex items-center justify-center gap-2 shrink-0 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Actualizar</span>
          </button>
        </div>
      </section>
    );
  }

  return null;
};
