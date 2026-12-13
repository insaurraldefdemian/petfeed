import React, {useEffect, useState} from 'react';
import {
  CheckCircle2,
  Minus,
  Plus,
  RotateCcw,
  Scale,
  Wrench,
} from 'lucide-react';
import {
  CalibrationModal,
  TareModal,
} from '../components/CalibrationModal';
import {DEFAULT_CONFIG} from '../data/mockFeederData';
import {ConfiguracionComedero} from '../types/feeder';

interface SettingsScreenProps {
  config: ConfiguracionComedero;
  onGuardarConfig: (nuevaConfig: ConfiguracionComedero) => Promise<void>;
  onEjecutarTara: () => Promise<string>;
  onEjecutarCalibracion: (pesoReferencia: number) => Promise<string>;
}

interface ParametroSliderProps {
  id: string;
  titulo: string;
  explicacion: string;
  valor: number;
  unidad: string;
  min: number;
  max: number;
  step?: number;
  onChange: (nuevoValor: number) => void;
}

const ParametroSlider: React.FC<ParametroSliderProps> = ({
  id,
  titulo,
  explicacion,
  valor,
  unidad,
  min,
  max,
  step = 1,
  onChange,
}) => {
  const clamp = (v: number) => {
    if (!Number.isFinite(v)) return min;
    return Math.max(min, Math.min(max, Math.round(v)));
  };

  return (
    <div className="bg-white border border-[#E4E8E2] rounded-2xl p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <label
            htmlFor={id}
            className="font-display text-base font-semibold text-[#1C2620] block"
          >
            {titulo}
          </label>
          <p className="text-xs sm:text-sm text-[#5C635D] mt-1 leading-relaxed">
            {explicacion}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <span className="font-display text-2xl font-bold text-[#224934] font-mono tabular-nums">
            {valor}
          </span>
          <span className="text-xs font-semibold text-[#5C635D] ml-1">
            {unidad}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChange(clamp(valor - step))}
          disabled={valor <= min}
          aria-label={`Disminuir ${titulo}`}
          className="min-w-[44px] min-h-[44px] rounded-xl border border-[#DCE1DA] bg-[#FAFBF9] flex items-center justify-center text-[#1C2620] hover:bg-[#EDF2EE] disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          <Minus className="w-4 h-4" />
        </button>

        <div className="flex-1">
          <input
            id={id}
            type="range"
            min={min}
            max={max}
            step={step}
            value={valor}
            onChange={(e) => onChange(clamp(Number(e.target.value)))}
            className="petfeed-slider"
          />
          <div className="flex justify-between text-[11px] font-mono text-[#788079] tabular-nums mt-1.5">
            <span>
              {min} {unidad}
            </span>
            <span>
              {max} {unidad}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onChange(clamp(valor + step))}
          disabled={valor >= max}
          aria-label={`Aumentar ${titulo}`}
          className="min-w-[44px] min-h-[44px] rounded-xl border border-[#DCE1DA] bg-[#FAFBF9] flex items-center justify-center text-[#1C2620] hover:bg-[#EDF2EE] disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  config,
  onGuardarConfig,
  onEjecutarTara,
  onEjecutarCalibracion,
}) => {
  const [draft, setDraft] = useState<ConfiguracionComedero>(config);
  const [mensajeConfirmacion, setMensajeConfirmacion] = useState<string | null>(
    null
  );
  const [taraOpen, setTaraOpen] = useState(false);
  const [calibracionOpen, setCalibracionOpen] = useState(false);

  useEffect(() => {
    setDraft(config);
  }, [config]);

  const hayCambios =
    draft.pesoMinimoPlato !== config.pesoMinimoPlato ||
    draft.distanciaMaximaDeteccion !== config.distanciaMaximaDeteccion ||
    draft.tiempoMinimoPresencia !== config.tiempoMinimoPresencia ||
    draft.tiempoEsperaEntrePorciones !== config.tiempoEsperaEntrePorciones;

  const mostrarConfirmacion = (texto: string) => {
    setMensajeConfirmacion(texto);
    window.setTimeout(() => {
      setMensajeConfirmacion((actual) => (actual === texto ? null : actual));
    }, 4500);
  };

  const handleGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    const validada: ConfiguracionComedero = {
      pesoMinimoPlato: Math.max(10, Math.min(200, draft.pesoMinimoPlato)),
      distanciaMaximaDeteccion: Math.max(
        5,
        Math.min(60, draft.distanciaMaximaDeteccion)
      ),
      tiempoMinimoPresencia: Math.max(
        1,
        Math.min(10, draft.tiempoMinimoPresencia)
      ),
      tiempoEsperaEntrePorciones: Math.max(
        5,
        Math.min(300, draft.tiempoEsperaEntrePorciones)
      ),
    };
    await onGuardarConfig(validada);
    mostrarConfirmacion('Configuración guardada correctamente.');
  };

  const handleRestaurar = async () => {
    setDraft({...DEFAULT_CONFIG});
    await onGuardarConfig({...DEFAULT_CONFIG});
    mostrarConfirmacion('Se restauraron los valores predeterminados.');
  };

  const handleConfirmarTara = async () => {
    const msg = await onEjecutarTara();
    setTaraOpen(false);
    mostrarConfirmacion(msg);
  };

  const handleConfirmarCalibracion = async (pesoReferencia: number) => {
    const msg = await onEjecutarCalibracion(pesoReferencia);
    setCalibracionOpen(false);
    mostrarConfirmacion(msg);
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl sm:text-[26px] font-bold text-[#1C2620] tracking-tight">
          Configuración del comedero
        </h1>
        <p className="text-sm text-[#6B746D] mt-0.5">
          Ajustá cómo detecta a tu mascota y cuándo habilita una nueva porción
        </p>
      </header>

      {mensajeConfirmacion && (
        <div
          role="status"
          className="rounded-2xl bg-[#EDF2EE] border border-[#BFD2C3] px-4 py-3.5 flex items-center gap-3 text-sm font-semibold text-[#224934]"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{mensajeConfirmacion}</span>
        </div>
      )}

      <form onSubmit={handleGuardar} className="space-y-4">
        <ParametroSlider
          id="peso-minimo-plato"
          titulo="Peso mínimo del plato"
          explicacion="Si el plato tiene menos de esta cantidad de alimento, el comedero habilitará el dispensado cuando tu mascota se acerque."
          valor={draft.pesoMinimoPlato}
          unidad="g"
          min={10}
          max={200}
          step={5}
          onChange={(v) => setDraft({...draft, pesoMinimoPlato: v})}
        />

        <ParametroSlider
          id="distancia-maxima"
          titulo="Distancia máxima de detección"
          explicacion="Distancia límite a la que el sensor ultrasónico considera que tu mascota está frente al plato."
          valor={draft.distanciaMaximaDeteccion}
          unidad="cm"
          min={5}
          max={60}
          step={1}
          onChange={(v) => setDraft({...draft, distanciaMaximaDeteccion: v})}
        />

        <ParametroSlider
          id="tiempo-presencia"
          titulo="Tiempo mínimo de presencia"
          explicacion="Segundos seguidos que tu mascota debe permanecer frente al plato antes de servir, para evitar activaciones accidentales."
          valor={draft.tiempoMinimoPresencia}
          unidad={draft.tiempoMinimoPresencia === 1 ? 'seg' : 'segs'}
          min={1}
          max={10}
          step={1}
          onChange={(v) => setDraft({...draft, tiempoMinimoPresencia: v})}
        />

        <ParametroSlider
          id="tiempo-espera"
          titulo="Tiempo de espera entre porciones"
          explicacion="Pausa mínima obligatoria después de cada intento de dispensado para evitar servir alimento demasiado seguido."
          valor={draft.tiempoEsperaEntrePorciones}
          unidad="s"
          min={5}
          max={300}
          step={5}
          onChange={(v) => setDraft({...draft, tiempoEsperaEntrePorciones: v})}
        />

        <div className="pt-2 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={handleRestaurar}
            className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[#DCE1DA] bg-white text-sm font-semibold text-[#49524B] hover:bg-[#F3F5F1] inline-flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restaurar valores predeterminados</span>
          </button>

          <button
            type="submit"
            className={`min-h-[48px] px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-colors inline-flex items-center justify-center gap-2 ${
              hayCambios
                ? 'bg-[#224934] hover:bg-[#193727]'
                : 'bg-[#466B55] hover:bg-[#224934]'
            }`}
          >
            <span>Guardar cambios</span>
          </button>
        </div>
      </form>

      {/* Acciones de balanza */}
      <section className="bg-white border border-[#E4E8E2] rounded-2xl p-5 space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-[#1C2620]">
            Mantenimiento de balanza
          </h2>
          <p className="text-xs sm:text-sm text-[#5C635D] mt-0.5">
            Realizá estas acciones manualmente únicamente cuando limpies el plato
            o notes diferencias en la medición del peso.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTaraOpen(true)}
            className="min-h-[56px] p-4 rounded-xl border border-[#DCE1DA] bg-[#FAFBF9] hover:bg-[#EDF2EE] hover:border-[#BFD2C3] text-left transition-colors flex items-center gap-3.5"
          >
            <div className="w-10 h-10 rounded-xl bg-white border border-[#E4E8E2] text-[#224934] flex items-center justify-center shrink-0">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display text-sm font-bold text-[#1C2620] block">
                Realizar tara
              </span>
              <span className="text-xs text-[#6B746D]">
                Poner la lectura del plato vacío en 0 g
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setCalibracionOpen(true)}
            className="min-h-[56px] p-4 rounded-xl border border-[#DCE1DA] bg-[#FAFBF9] hover:bg-[#EDF2EE] hover:border-[#BFD2C3] text-left transition-colors flex items-center gap-3.5"
          >
            <div className="w-10 h-10 rounded-xl bg-white border border-[#E4E8E2] text-[#224934] flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display text-sm font-bold text-[#1C2620] block">
                Calibrar balanza
              </span>
              <span className="text-xs text-[#6B746D]">
                Asistente guiado paso a paso
              </span>
            </div>
          </button>
        </div>
      </section>

      <TareModal
        open={taraOpen}
        onClose={() => setTaraOpen(false)}
        onConfirmTare={handleConfirmarTara}
      />

      <CalibrationModal
        open={calibracionOpen}
        onClose={() => setCalibracionOpen(false)}
        onFinishCalibration={handleConfirmarCalibracion}
      />
    </div>
  );
};
