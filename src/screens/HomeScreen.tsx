import React, {useState} from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cog,
  OctagonAlert,
  PauseCircle,
  Radar,
  Scale,
  UserCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {SupabaseStatusState} from '../components/SupabaseStatusState';
import {DEMO_SCENARIOS} from '../data/mockFeederData';
import {
  ConfiguracionComedero,
  EstadoComederoESP32,
  EstadoDispensador,
  FuenteDatos,
} from '../types/feeder';
import {
  getCategoriaEventoEstilo,
  getEstadoDispensadorInfo,
} from '../utils/feederStatus';

interface HomeScreenProps {
  estado: EstadoComederoESP32 | null;
  config: ConfiguracionComedero;
  fuenteDatos: FuenteDatos;
  onCambiarFuenteDatos: (fuente: FuenteDatos) => void;
  escenarioActual: EstadoDispensador;
  onCambiarEscenario: (escenario: EstadoDispensador) => void;
  cargandoSupabase: boolean;
  actualizandoManual: boolean;
  errorSupabase: string | null;
  sinDatosSupabase: boolean;
  onRecargarSupabase: () => void;
  onVerHistorial: () => void;
}

const DEVICE_HERO_IMG = '/src/assets/images/petfeed_device_hero_1797179106302.jpg';
const PET_COMPANION_IMG =
  '/src/assets/images/pet_companion_illustration_1797179106763.jpg';

function EstadoIcono({estado}: {estado: EstadoDispensador}) {
  switch (estado) {
    case 'en_espera':
      return <CheckCircle2 className="w-6 h-6" />;
    case 'mascota_detectada':
      return <UserCheck className="w-6 h-6" />;
    case 'dispensando':
      return <Cog className="w-6 h-6 animate-spin" />;
    case 'tiempo_espera':
      return <PauseCircle className="w-6 h-6" />;
    case 'tolva_vacia':
      return <AlertTriangle className="w-6 h-6" />;
    case 'error_balanza':
      return <OctagonAlert className="w-6 h-6" />;
  }
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  estado,
  config,
  fuenteDatos,
  onCambiarFuenteDatos,
  escenarioActual,
  onCambiarEscenario,
  cargandoSupabase,
  actualizandoManual,
  errorSupabase,
  sinDatosSupabase,
  onRecargarSupabase,
  onVerHistorial,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);
  const [petImgError, setPetImgError] = useState(false);

  const mobileSourceSelector = (
    <section className="lg:hidden bg-[#F0F2ED] border border-[#DCE1DA] rounded-2xl p-4 space-y-3">
      <div>
        <span className="block text-xs font-semibold text-[#49524B] mb-1.5">
          Origen de datos
        </span>
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#E3E7E0]">
          <button
            type="button"
            onClick={() => onCambiarFuenteDatos('supabase')}
            className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold transition-colors ${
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
            className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold transition-colors ${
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
            htmlFor="mobile-demo-scenario"
            className="block text-xs font-semibold text-[#49524B] mb-1.5"
          >
            Simulador de estado (datos de prueba)
          </label>
          <select
            id="mobile-demo-scenario"
            value={escenarioActual}
            onChange={(e) =>
              onCambiarEscenario(e.target.value as EstadoDispensador)
            }
            className="w-full min-h-[44px] rounded-xl border border-[#DCE1DA] bg-white px-3 py-2 text-sm font-medium text-[#1C2620] focus:outline-none focus:ring-2 focus:ring-[#224934]/30"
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
          disabled={actualizandoManual}
          className="w-full min-h-[44px] rounded-xl border border-[#DCE1DA] bg-white px-3 py-2 text-sm font-semibold text-[#224934] hover:bg-[#EDF2EE] disabled:opacity-50 transition-colors"
        >
          {actualizandoManual ? 'Actualizando...' : 'Actualizar desde Supabase'}
        </button>
      )}
    </section>
  );

  if (fuenteDatos === 'supabase' && !estado) {
    return (
      <div className="space-y-5">
        <header>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold text-[#1C2620] tracking-tight text-balance">
            Comedero Cocina
          </h1>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[#6B746D] mt-0.5">
            <span>PetFeed</span>
            <span aria-hidden="true">·</span>
            <span>Datos en vivo desde Supabase</span>
          </div>
        </header>

        <SupabaseStatusState
          cargando={cargandoSupabase}
          error={errorSupabase}
          sinDatos={sinDatosSupabase}
          onReintentar={onRecargarSupabase}
          onUsarSimulador={() => onCambiarFuenteDatos('simulador')}
        />

        {mobileSourceSelector}
      </div>
    );
  }

  if (!estado) return null;

  const infoEstado = getEstadoDispensadorInfo(
    estado.estadoDispensador,
    estado.tiempoEsperaRestante
  );

  const conectado = estado.estadoWifi === 'Conectado';
  const maxEscalaGramos = Math.max(120, config.pesoMinimoPlato * 2);
  const pesoActual = estado.pesoPlato ?? 0;
  const porcentajePeso = Math.min(
    100,
    Math.round((pesoActual / maxEscalaGramos) * 100)
  );
  const porcentajeUmbral = Math.min(
    95,
    Math.round((config.pesoMinimoPlato / maxEscalaGramos) * 100)
  );

  const proximoDispensadoTexto = (() => {
    if (estado.estadoBalanza === 'Error' || estado.estadoMotor === 'Error') {
      return 'Pausado por error';
    }
    if (estado.tiempoEsperaRestante > 0) {
      return `Espera: ${estado.tiempoEsperaRestante} s`;
    }
    if (
      estado.pesoPlato !== null &&
      estado.pesoPlato >= config.pesoMinimoPlato
    ) {
      return 'Plato suficiente';
    }
    return 'Disponible';
  })();

  const eventosRecientes = estado.historialEventos.slice(0, 5);

  return (
    <div className="space-y-5">
      {/* Section Header (Desktop rich header, Mobile concise context) */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold text-[#1C2620] tracking-tight text-balance">
            {estado.nombreDispositivo}
          </h1>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-[#6B746D] mt-0.5">
            <span>PetFeed</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {estado.idDispositivo}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {estado.direccionIP}
            </span>
          </div>
        </div>

        <div
          className={`hidden lg:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold ${
            conectado
              ? 'bg-white border-[#DCE4DA] text-[#224934]'
              : 'bg-[#FFF8F8] border-[#F1BABA] text-[#B53232]'
          }`}
        >
          {conectado ? (
            <Wifi className="w-4 h-4" />
          ) : (
            <WifiOff className="w-4 h-4" />
          )}
          <span>Wi-Fi ESP32: {estado.estadoWifi}</span>
        </div>
      </header>

      {fuenteDatos === 'supabase' && errorSupabase && (
        <div
          role="alert"
          className="rounded-xl bg-[#FFF8F8] border border-[#F1BABA] px-4 py-3 text-xs sm:text-sm text-[#9F2929] flex items-center justify-between gap-3"
        >
          <span>
            Error temporal de conexión con Supabase ({errorSupabase}). Reintentando automáticamente cada 2 s.
          </span>
        </div>
      )}

      {/* B. Focal Anchor: General Feeder Status Card */}
      <section
        aria-labelledby="estado-general-titulo"
        className={`rounded-2xl border p-5 sm:p-6 transition-colors ${infoEstado.surfaceClass} ${infoEstado.borderClass}`}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-8 space-y-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${infoEstado.iconBgClass}`}
              >
                <EstadoIcono estado={estado.estadoDispensador} />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#6B746D]">
                  Estado general del comedero
                </p>
                <h2
                  id="estado-general-titulo"
                  className={`font-display text-xl sm:text-2xl font-bold tracking-tight ${infoEstado.badgeTextClass}`}
                >
                  {infoEstado.titulo}
                </h2>
              </div>
            </div>

            <p className="text-sm sm:text-[15px] text-[#3E4740] leading-relaxed max-w-2xl">
              {infoEstado.descripcion}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C635D]">
              <span>
                Red Wi-Fi:{' '}
                <strong className="font-semibold text-[#1C2620]">
                  {estado.nombreRedWifi}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Estado conexión:{' '}
                <strong
                  className={`font-semibold ${
                    conectado ? 'text-[#224934]' : 'text-[#B53232]'
                  }`}
                >
                  {estado.estadoWifi}
                </strong>
              </span>
            </div>
          </div>

          <div className="md:col-span-4">
            <div className="overflow-hidden rounded-xl border border-[#E4E8E2] bg-[#F2F4EF] aspect-[4/3]">
              {!heroImgError ? (
                <img
                  src={DEVICE_HERO_IMG}
                  alt="Comedero automático inteligente PetFeed con plato de acero inoxidable"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br from-[#EDF2EE] to-[#E2E9E1]">
                  <Scale className="w-8 h-8 text-[#224934] mb-2" />
                  <span className="text-xs font-semibold text-[#224934]">
                    Comedero PetFeed
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* C & D. Primary Sensor Cards: Plate Weight & Pet Detection */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {/* C. Peso del plato */}
        <article className="bg-white border border-[#E4E8E2] rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-semibold text-[#1C2620]">
                  Peso actual del plato
                </h2>
                <p className="text-xs text-[#6B746D] mt-0.5">
                  Lectura en tiempo real de la celda de carga
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-[#EDF2EE] text-[#224934] flex items-center justify-center shrink-0">
                <Scale className="w-5 h-5" />
              </div>
            </div>

            <div className="mt-4 flex items-baseline gap-2">
              {estado.pesoPlato !== null ? (
                <>
                  <span className="font-display text-4xl sm:text-[42px] font-bold text-[#1C2620] font-mono tabular-nums tracking-tight leading-none">
                    {estado.pesoPlato}
                  </span>
                  <span className="text-lg font-semibold text-[#5C635D]">
                    g
                  </span>
                </>
              ) : (
                <span className="font-display text-2xl font-bold text-[#B53232]">
                  Sin lectura
                </span>
              )}
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-xs text-[#5C635D] mb-1.5 tabular-nums">
              <span>0 g</span>
              <span>Umbral mínimo: {config.pesoMinimoPlato} g</span>
              <span>{maxEscalaGramos} g</span>
            </div>

            <div className="relative h-3 rounded-full bg-[#ECEFE9] overflow-hidden">
              {estado.pesoPlato !== null && (
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    estado.pesoPlato < config.pesoMinimoPlato
                      ? 'bg-[#6B8E76]'
                      : 'bg-[#224934]'
                  }`}
                  style={{width: `${porcentajePeso}%`}}
                />
              )}
              <div
                aria-hidden="true"
                title={`Umbral mínimo (${config.pesoMinimoPlato} g)`}
                className="absolute top-0 bottom-0 w-0.5 bg-[#1C2620]/60"
                style={{left: `${porcentajeUmbral}%`}}
              />
            </div>

            <p className="text-xs text-[#6B746D] mt-2.5 leading-snug">
              Indica únicamente el alimento en el plato, no el nivel restante en
              la tolva.
            </p>
          </div>
        </article>

        {/* D. Detección de mascota */}
        <article className="bg-white border border-[#E4E8E2] rounded-2xl p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-[#1C2620]">
                Detección de mascota
              </h2>
              <p className="text-xs text-[#6B746D] mt-0.5">
                Sensor ultrasónico frontal
              </p>
            </div>
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                estado.mascotaDetectada
                  ? 'bg-[#224934] text-white'
                  : 'bg-[#F0F2EE] text-[#5C635D]'
              }`}
            >
              <Radar className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl overflow-hidden border border-[#E4E8E2] bg-[#FAFBF9] shrink-0">
              {!petImgError ? (
                <img
                  src={PET_COMPANION_IMG}
                  alt="Ilustración de mascota junto a su plato"
                  referrerPolicy="no-referrer"
                  onError={() => setPetImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-[#EDF2EE] text-[#224934]">
                  <UserCheck className="w-6 h-6" />
                </div>
              )}
            </div>

            <div className="min-w-0">
              <p
                className={`font-display text-lg sm:text-xl font-bold leading-snug ${
                  estado.mascotaDetectada
                    ? 'text-[#224934]'
                    : 'text-[#3E4740]'
                }`}
              >
                {estado.mascotaDetectada
                  ? 'Mascota detectada'
                  : 'No se detecta ninguna mascota'}
              </p>
              <div className="mt-1 flex items-center gap-2 text-sm text-[#5C635D]">
                <span>Distancia medida:</span>
                <strong className="font-mono font-semibold text-[#1C2620] tabular-nums">
                  {estado.distanciaMascota !== null
                    ? `${estado.distanciaMascota} cm`
                    : 'Sin señal'}
                </strong>
              </div>
            </div>
          </div>

          <div className="mt-5 pt-3 border-t border-[#F0F2EE] flex items-center justify-between text-xs text-[#6B746D]">
            <span>Rango de detección configurado</span>
            <span className="font-mono font-semibold text-[#1C2620] tabular-nums">
              Hasta {config.distanciaMaximaDeteccion} cm
            </span>
          </div>
        </article>
      </section>

      {/* E. Alimentación (confirmadas vs intentos claramente diferenciados) */}
      <section className="bg-white border border-[#E4E8E2] rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-4">
          <h2 className="font-display text-base font-semibold text-[#1C2620]">
            Resumen de alimentación de hoy
          </h2>
          <p className="text-xs text-[#6B746D]">
            Diferencia entre intentos del motor y porciones verificadas por peso
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#EEF1EC]">
          <div className="py-2 sm:py-1 sm:pr-4">
            <p className="text-xs text-[#6B746D]">Porciones confirmadas</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#224934] font-mono tabular-nums mt-1">
              {estado.porcionesConfirmadas}
            </p>
            <p className="text-[11px] text-[#5C635D] mt-0.5">
              Aumento de peso verificado
            </p>
          </div>

          <div className="py-2 pl-4 sm:py-1 sm:px-4">
            <p className="text-xs text-[#6B746D]">Intentos de dispensado</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#1C2620] font-mono tabular-nums mt-1">
              {estado.intentosDispensado}
            </p>
            <p className="text-[11px] text-[#5C635D] mt-0.5">
              Activaciones totales del motor
            </p>
          </div>

          <div className="py-2 sm:py-1 sm:px-4">
            <p className="text-xs text-[#6B746D]">Última porción confirmada</p>
            <p className="font-display text-xl sm:text-2xl font-bold text-[#1C2620] font-mono tabular-nums mt-1.5">
              {estado.ultimaAlimentacionHora}
            </p>
            <p className="text-[11px] text-[#5C635D] font-mono tabular-nums mt-0.5">
              +{estado.ultimaAlimentacionGramos} g servidos
            </p>
          </div>

          <div className="py-2 pl-4 sm:py-1 sm:pl-4">
            <p className="text-xs text-[#6B746D]">Próximo dispensado</p>
            <p
              className={`font-display text-lg sm:text-xl font-bold mt-1.5 tabular-nums ${
                estado.tiempoEsperaRestante > 0
                  ? 'text-[#A65A05]'
                  : estado.estadoBalanza === 'Error'
                    ? 'text-[#B53232]'
                    : 'text-[#224934]'
              }`}
            >
              {proximoDispensadoTexto}
            </p>
            <p className="text-[11px] text-[#5C635D] mt-0.5 tabular-nums">
              Espera configurada: {config.tiempoEsperaEntrePorciones} s
            </p>
          </div>
        </div>
      </section>

      {/* F. Actividad reciente */}
      <section className="bg-white border border-[#E4E8E2] rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#6B8E76]" />
            <h2 className="font-display text-base font-semibold text-[#1C2620]">
              Actividad reciente
            </h2>
          </div>

          <button
            type="button"
            onClick={onVerHistorial}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#224934] hover:underline min-h-[44px] px-2 -mr-2"
          >
            <span>Ver historial</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <ul className="divide-y divide-[#F0F2EE]">
          {eventosRecientes.map((evt) => {
            const estilo = getCategoriaEventoEstilo(evt.categoria);
            return (
              <li
                key={evt.id}
                className="py-3 first:pt-1 last:pb-1 flex items-start justify-between gap-3"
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
                      <span className="text-xs text-[#6B746D]">
                        {evt.resultado}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#49524B] mt-0.5">
                      {evt.descripcion}
                    </p>
                  </div>
                </div>

                <span className="text-xs font-mono text-[#6B746D] tabular-nums whitespace-nowrap shrink-0 mt-0.5">
                  {evt.hora}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Mobile data source & demo scenario selector */}
      {mobileSourceSelector}
    </div>
  );
};
