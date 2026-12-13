import React, {useState} from 'react';
import {CheckCircle2, Scale, X} from 'lucide-react';

interface TareModalProps {
  open: boolean;
  onClose: () => void;
  onConfirmTare: () => void;
}

export const TareModal: React.FC<TareModalProps> = ({
  open,
  onClose,
  onConfirmTare,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C2620]/45 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tare-modal-title"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl border border-[#E4E8E2] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EDF2EE] text-[#224934] flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h3
                id="tare-modal-title"
                className="font-display text-lg font-bold text-[#1C2620]"
              >
                Realizar tara de la balanza
              </h3>
              <p className="text-xs text-[#6B746D]">
                Puesta a cero del plato vacío
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-[#6B746D] hover:bg-[#F3F5F1] hover:text-[#1C2620]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm text-[#49524B] leading-relaxed">
          <p>
            Esta acción le indica al comedero que el peso actual corresponde a
            cero gramos.
          </p>
          <div className="rounded-xl bg-[#F7F8F5] border border-[#E4E8E2] p-3.5 text-xs text-[#49524B]">
            Antes de continuar, retirá todo el alimento del plato y asegurate de
            que tu mascota no esté apoyada sobre él.
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse sm:flex-row gap-2.5 sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DCE1DA] text-sm font-semibold text-[#49524B] hover:bg-[#F4F6F3] transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirmTare}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#224934] text-sm font-semibold text-white hover:bg-[#193727] transition-colors"
          >
            Confirmar tara ahora
          </button>
        </div>
      </div>
    </div>
  );
};

interface CalibrationModalProps {
  open: boolean;
  onClose: () => void;
  onFinishCalibration: (pesoReferencia: number) => void;
}

export const CalibrationModal: React.FC<CalibrationModalProps> = ({
  open,
  onClose,
  onFinishCalibration,
}) => {
  const [paso, setPaso] = useState<1 | 2 | 3>(1);
  const [pesoReferencia, setPesoReferencia] = useState<number>(100);

  if (!open) return null;

  const handleClose = () => {
    setPaso(1);
    onClose();
  };

  const handleConfirm = () => {
    onFinishCalibration(pesoReferencia);
    setPaso(1);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C2620]/45 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="calibration-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-[#E4E8E2] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#6B8E76] tabular-nums">
              Paso {paso} de 3
            </p>
            <h3
              id="calibration-modal-title"
              className="font-display text-lg font-bold text-[#1C2620] mt-0.5"
            >
              Calibración guiada de balanza
            </h3>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar calibración"
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-xl text-[#6B746D] hover:bg-[#F3F5F1] hover:text-[#1C2620]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step progress bars */}
        <div className="grid grid-cols-3 gap-2 mt-4">
          {[1, 2, 3].map((stepIndex) => (
            <div
              key={stepIndex}
              className={`h-1.5 rounded-full transition-colors ${
                stepIndex <= paso ? 'bg-[#224934]' : 'bg-[#E4E8E2]'
              }`}
            />
          ))}
        </div>

        <div className="mt-5 min-h-[140px]">
          {paso === 1 && (
            <div className="space-y-3">
              <h4 className="font-display text-base font-semibold text-[#1C2620]">
                1. Vaciar completamente el plato
              </h4>
              <p className="text-sm text-[#49524B] leading-relaxed">
                Retirá todo el alimento del plato y apoyá el comedero sobre una
                superficie firme y nivelada. Esto permite registrar el punto cero
                base sin interferencias.
              </p>
              <div className="rounded-xl bg-[#F7F8F5] border border-[#E4E8E2] p-3 text-xs text-[#5C635D]">
                Cuando el plato esté libre de peso, tocá “Siguiente paso”.
              </div>
            </div>
          )}

          {paso === 2 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-display text-base font-semibold text-[#1C2620]">
                  2. Colocar un peso conocido
                </h4>
                <p className="text-sm text-[#49524B] leading-relaxed mt-1">
                  Apoyá en el centro del plato un objeto cuyo peso conozcas con
                  precisión (por ejemplo, un paquete sellado de 100 g o 200 g) e
                  indicalo abajo.
                </p>
              </div>

              <div>
                <label
                  htmlFor="peso-referencia-input"
                  className="block text-xs font-semibold text-[#49524B] mb-1.5"
                >
                  Peso de referencia colocado (gramos)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="peso-referencia-input"
                    type="number"
                    min={10}
                    max={2000}
                    value={pesoReferencia}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setPesoReferencia(
                        Number.isFinite(val) ? Math.max(10, Math.min(2000, val)) : 100
                      );
                    }}
                    className="w-32 rounded-xl border border-[#DCE1DA] px-3.5 py-2.5 text-base font-mono font-semibold text-[#1C2620] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#224934]/30"
                  />
                  <span className="text-sm font-medium text-[#5C635D]">gramos</span>
                </div>
              </div>
            </div>
          )}

          {paso === 3 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-[#224934]">
                <CheckCircle2 className="w-5 h-5" />
                <h4 className="font-display text-base font-semibold text-[#1C2620]">
                  3. Confirmar y guardar factor
                </h4>
              </div>
              <p className="text-sm text-[#49524B] leading-relaxed">
                Todo listo para calibrar el sensor HX711 usando tu referencia de{' '}
                <strong className="font-mono tabular-nums text-[#1C2620]">
                  {pesoReferencia} g
                </strong>
                . No muevas el objeto hasta confirmar.
              </p>
              <div className="rounded-xl bg-[#EDF2EE] border border-[#CFDDD2] p-3 text-xs text-[#224934]">
                Al confirmar, el comedero actualizará su calibración interna sin
                modificar tus porciones programadas.
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col-reverse sm:flex-row gap-2.5 sm:justify-between">
          {paso > 1 ? (
            <button
              type="button"
              onClick={() => setPaso((prev) => (prev === 3 ? 2 : 1))}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DCE1DA] text-sm font-semibold text-[#49524B] hover:bg-[#F4F6F3] transition-colors"
            >
              Volver
            </button>
          ) : (
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DCE1DA] text-sm font-semibold text-[#49524B] hover:bg-[#F4F6F3] transition-colors"
            >
              Cancelar
            </button>
          )}

          {paso < 3 ? (
            <button
              type="button"
              onClick={() => setPaso((prev) => (prev === 1 ? 2 : 3))}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#224934] text-sm font-semibold text-white hover:bg-[#193727] transition-colors"
            >
              Siguiente paso
            </button>
          ) : (
            <button
              type="button"
              onClick={handleConfirm}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#224934] text-sm font-semibold text-white hover:bg-[#193727] transition-colors"
            >
              Finalizar calibración
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
