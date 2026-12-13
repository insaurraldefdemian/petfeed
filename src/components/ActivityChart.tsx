import React from 'react';
import {PuntoActividadHoraria} from '../types/feeder';

interface ActivityChartProps {
  datos: PuntoActividadHoraria[];
}

export const ActivityChart: React.FC<ActivityChartProps> = ({datos}) => {
  const maxValor = Math.max(
    2,
    ...datos.map((d) => d.confirmadas + d.fallidos)
  );

  return (
    <div className="bg-white border border-[#E4E8E2] rounded-2xl p-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
        <div>
          <h3 className="font-display text-base font-semibold text-[#1C2620]">
            Actividad de alimentación por horario
          </h3>
          <p className="text-xs text-[#6B746D] mt-0.5">
            Comparación entre porciones confirmadas e intentos fallidos
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs text-[#5C635D]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#224934]" />
            Porciones confirmadas
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#E08E36]" />
            Intentos fallidos
          </span>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-40 pt-4 border-b border-[#EEF1EC] pb-2">
        {datos.map((item) => {
          const alturaConfirmada =
            item.confirmadas > 0
              ? Math.max(18, Math.round((item.confirmadas / maxValor) * 100))
              : 0;
          const alturaFallida =
            item.fallidos > 0
              ? Math.max(18, Math.round((item.fallidos / maxValor) * 100))
              : 0;

          return (
            <div
              key={item.franja}
              className="flex flex-col items-center justify-end h-full gap-1.5"
            >
              <div className="flex items-end justify-center gap-1.5 w-full h-28">
                {item.confirmadas > 0 ? (
                  <div
                    className="w-4 sm:w-6 rounded-t-md bg-[#224934] transition-all duration-200 flex items-start justify-center pt-1"
                    style={{height: `${alturaConfirmada}%`}}
                    title={`${item.franja}: ${item.confirmadas} porción(es) confirmada(s)`}
                  >
                    <span className="text-[10px] font-mono font-semibold text-white tabular-nums leading-none">
                      {item.confirmadas}
                    </span>
                  </div>
                ) : (
                  <div className="w-4 sm:w-6 h-1.5 rounded-full bg-[#ECEFE9]" />
                )}

                {item.fallidos > 0 && (
                  <div
                    className="w-4 sm:w-6 rounded-t-md bg-[#E08E36] transition-all duration-200 flex items-start justify-center pt-1"
                    style={{height: `${alturaFallida}%`}}
                    title={`${item.franja}: ${item.fallidos} intento(s) fallido(s)`}
                  >
                    <span className="text-[10px] font-mono font-semibold text-white tabular-nums leading-none">
                      {item.fallidos}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-6 gap-2 sm:gap-4 pt-2 text-center">
        {datos.map((item) => (
          <span
            key={item.franja}
            className="text-[11px] font-mono text-[#6B746D] tabular-nums"
          >
            {item.franja}
          </span>
        ))}
      </div>
    </div>
  );
};
