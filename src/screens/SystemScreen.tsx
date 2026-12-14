import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cog,
  OctagonAlert,
  Radar,
  Scale,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {SupabaseStatusState} from '../components/SupabaseStatusState';
import {EstadoComederoESP32, FuenteDatos} from '../types/feeder';

interface SystemScreenProps {
  estado: EstadoComederoESP32 | null;
  fuenteDatos: FuenteDatos;
  cargandoSupabase: boolean;
  errorSupabase: string | null;
  sinDatosSupabase: boolean;
  onRecargarSupabase: () => void;
  onUsarSimulador: () => void;
}

export const SystemScreen: React.FC<SystemScreenProps> = ({
  estado,
  fuenteDatos,
  cargandoSupabase,
  errorSupabase,
  sinDatosSupabase,
  onRecargarSupabase,
  onUsarSimulador,
}) => {
  if (fuenteDatos === 'supabase' && !estado) {
    return (
      <div className="space-y-5">
        <header>
          <h1 className="font-display text-2xl sm:text-[26px] font-bold text-[#1C2620] tracking-tight">
            Estado técnico del sistema
          </h1>
          <p className="text-sm text-[#6B746D] mt-0.5">
            Diagnóstico de sensores, motor, red local ESP32 e indicadores físicos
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

  const balanzaOk = estado.estadoBalanza === 'Operativa';
  const ultrasonicoOk = estado.estadoSensorUltrasonico === 'Operativo';
  const motorOk = estado.estadoMotor !== 'Error';
  const wifiOk = estado.estadoWifi === 'Conectado';

  const sistemaSaludable = balanzaOk && ultrasonicoOk && motorOk && wifiOk;

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-display text-2xl sm:text-[26px] font-bold text-[#1C2620] tracking-tight">
          Estado técnico del sistema
        </h1>
        <p className="text-sm text-[#6B746D] mt-0.5">
          Diagnóstico de sensores, motor, red local ESP32 e indicadores físicos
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

      {/* Estado general del sistema */}
      <section
        className={`rounded-2xl border p-5 flex items-start gap-4 ${
          sistemaSaludable
            ? 'bg-white border-[#DCE4DA]'
            : 'bg-[#FFF8F8] border-[#F1BABA]'
        }`}
      >
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
            sistemaSaludable
              ? 'bg-[#EDF2EE] text-[#224934]'
              : 'bg-[#FCE3E3] text-[#C93B3B]'
          }`}
        >
          {sistemaSaludable ? (
            <CheckCircle2 className="w-6 h-6" />
          ) : (
            <OctagonAlert className="w-6 h-6" />
          )}
        </div>

        <div>
          <p className="text-xs font-semibold text-[#6B746D]">
            Estado general del hardware
          </p>
          <h2
            className={`font-display text-lg sm:text-xl font-bold mt-0.5 ${
              sistemaSaludable ? 'text-[#224934]' : 'text-[#9F2929]'
            }`}
          >
            {sistemaSaludable
              ? 'Todos los componentes responden correctamente'
              : 'Atención requerida en componentes del sistema'}
          </h2>
          <p className="text-xs sm:text-sm text-[#49524B] mt-1">
            {sistemaSaludable
              ? 'Los sensores, el motor y el punto de acceso Wi-Fi están listos para operar.'
              : 'Al menos un módulo presenta falla o desconexión. Revisá los detalles y alertas debajo.'}
          </p>
        </div>
      </section>

      {/* Tarjetas individuales de hardware */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* A. Balanza HX711 */}
        <article className="bg-white border border-[#E4E8E2] rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  balanzaOk
                    ? 'bg-[#EDF2EE] text-[#224934]'
                    : 'bg-[#FCE3E3] text-[#C93B3B]'
                }`}
              >
                <Scale className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-[#1C2620]">
                  Balanza HX711
                </h3>
                <p
                  className={`text-xs font-bold mt-0.5 ${
                    balanzaOk ? 'text-[#224934]' : 'text-[#B53232]'
                  }`}
                >
                  Estado: {estado.estadoBalanza}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F0F2EE] flex items-center justify-between text-sm">
            <span className="text-[#6B746D]">Último peso recibido</span>
            <span className="font-mono font-semibold text-[#1C2620] tabular-nums">
              {estado.pesoPlato !== null ? `${estado.pesoPlato} g` : 'Sin lectura'}
            </span>
          </div>
        </article>

        {/* B. Sensor ultrasónico HC-SR04 */}
        <article className="bg-white border border-[#E4E8E2] rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  ultrasonicoOk
                    ? 'bg-[#EDF2EE] text-[#224934]'
                    : 'bg-[#FCE3E3] text-[#C93B3B]'
                }`}
              >
                <Radar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-[#1C2620]">
                  Sensor ultrasónico HC-SR04
                </h3>
                <p
                  className={`text-xs font-bold mt-0.5 ${
                    ultrasonicoOk ? 'text-[#224934]' : 'text-[#B53232]'
                  }`}
                >
                  Estado: {estado.estadoSensorUltrasonico}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F0F2EE] flex items-center justify-between text-sm">
            <span className="text-[#6B746D]">Distancia detectada</span>
            <span className="font-mono font-semibold text-[#1C2620] tabular-nums">
              {estado.distanciaMascota !== null
                ? `${estado.distanciaMascota} cm`
                : 'Sin lectura'}
            </span>
          </div>
        </article>

        {/* C. Motor paso a paso */}
        <article className="bg-white border border-[#E4E8E2] rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                estado.estadoMotor === 'Error'
                  ? 'bg-[#FCE3E3] text-[#C93B3B]'
                  : estado.estadoMotor === 'Funcionando'
                    ? 'bg-[#224934] text-white'
                    : 'bg-[#EDF2EE] text-[#224934]'
              }`}
            >
              <Cog
                className={`w-5 h-5 ${
                  estado.estadoMotor === 'Funcionando' ? 'animate-spin' : ''
                }`}
              />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-[#1C2620]">
                Motor paso a paso
              </h3>
              <p
                className={`text-xs font-bold mt-0.5 ${
                  estado.estadoMotor === 'Error'
                    ? 'text-[#B53232]'
                    : 'text-[#224934]'
                }`}
              >
                Estado: {estado.estadoMotor}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F0F2EE] flex items-center justify-between text-sm">
            <span className="text-[#6B746D]">Accionamiento</span>
            <span className="font-medium text-[#3E4740]">
              {estado.estadoMotor === 'Funcionando'
                ? 'Rotando dosificador'
                : estado.estadoMotor === 'Disponible'
                  ? 'En reposo, listo'
                  : 'Bloqueado por seguridad'}
            </span>
          </div>
        </article>

        {/* D. Conexión Wi-Fi */}
        <article className="bg-white border border-[#E4E8E2] rounded-2xl p-5">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                wifiOk
                  ? 'bg-[#EDF2EE] text-[#224934]'
                  : 'bg-[#FCE3E3] text-[#C93B3B]'
              }`}
            >
              {wifiOk ? (
                <Wifi className="w-5 h-5" />
              ) : (
                <WifiOff className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="font-display text-base font-semibold text-[#1C2620]">
                Conexión Wi-Fi (Access Point)
              </h3>
              <p
                className={`text-xs font-bold mt-0.5 ${
                  wifiOk ? 'text-[#224934]' : 'text-[#B53232]'
                }`}
              >
                Estado: {estado.estadoWifi}
              </p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#F0F2EE] space-y-1.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[#6B746D]">Nombre de la red</span>
              <span className="font-mono font-semibold text-[#1C2620]">
                {estado.nombreRedWifi}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#6B746D]">Dirección IP del ESP32</span>
              <span className="font-mono font-semibold text-[#1C2620] tabular-nums">
                {estado.direccionIP}
              </span>
            </div>
          </div>
        </article>
      </section>

      {/* E. Indicadores LED */}
      <section className="bg-white border border-[#E4E8E2] rounded-2xl p-5">
        <h2 className="font-display text-base font-semibold text-[#1C2620]">
          Indicadores LED del equipo
        </h2>
        <p className="text-xs text-[#6B746D] mt-0.5">
          Estado físico de las luces frontales del comedero
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#EEF1EC] bg-[#FAFBF9] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`w-4 h-4 rounded-full border shrink-0 ${
                  estado.ledVerdeActivo
                    ? 'bg-[#2E8B57] border-[#1F633D] shadow-[0_0_8px_rgba(46,139,87,0.55)]'
                    : 'bg-[#D5DCD5] border-[#BDC6BD]'
                }`}
              />
              <div>
                <p className="text-sm font-semibold text-[#1C2620]">
                  LED verde
                </p>
                <p className="text-xs text-[#6B746D]">Motor funcionando</p>
              </div>
            </div>
            <span
              className={`text-xs font-bold ${
                estado.ledVerdeActivo ? 'text-[#224934]' : 'text-[#6B746D]'
              }`}
            >
              {estado.ledVerdeActivo ? 'Encendido' : 'Apagado'}
            </span>
          </div>

          <div className="rounded-xl border border-[#EEF1EC] bg-[#FAFBF9] p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`w-4 h-4 rounded-full border shrink-0 ${
                  estado.ledRojoActivo
                    ? 'bg-[#D94848] border-[#A82E2E] shadow-[0_0_8px_rgba(217,72,72,0.5)]'
                    : 'bg-[#D5DCD5] border-[#BDC6BD]'
                }`}
              />
              <div>
                <p className="text-sm font-semibold text-[#1C2620]">LED rojo</p>
                <p className="text-xs text-[#6B746D]">Espera o alerta</p>
              </div>
            </div>
            <span
              className={`text-xs font-bold ${
                estado.ledRojoActivo ? 'text-[#B53232]' : 'text-[#6B746D]'
              }`}
            >
              {estado.ledRojoActivo ? 'Encendido' : 'Apagado'}
            </span>
          </div>
        </div>
      </section>

      {/* Lista de alertas técnicas */}
      <section className="bg-white border border-[#E4E8E2] rounded-2xl p-5">
        <h2 className="font-display text-base font-semibold text-[#1C2620] mb-3">
          Alertas técnicas activas
        </h2>

        {estado.alertasTecnicas.length === 0 ? (
          <p className="text-sm text-[#5C635D] py-2">
            No se registran alertas técnicas en este momento.
          </p>
        ) : (
          <ul className="space-y-2.5">
            {estado.alertasTecnicas.map((alerta) => {
              const esError = alerta.nivel === 'error';
              return (
                <li
                  key={alerta.id}
                  className={`rounded-xl border p-4 flex items-start justify-between gap-3 ${
                    esError
                      ? 'bg-[#FFF8F8] border-[#F1BABA]'
                      : 'bg-[#FFFBF4] border-[#F2D19B]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {esError ? (
                      <OctagonAlert className="w-5 h-5 text-[#C93B3B] shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0 mt-0.5" />
                    )}
                    <div>
                      <p
                        className={`text-sm font-bold ${
                          esError ? 'text-[#9F2929]' : 'text-[#9A5304]'
                        }`}
                      >
                        {alerta.titulo}
                      </p>
                      <p className="text-xs sm:text-sm text-[#49524B] mt-0.5 leading-relaxed">
                        {alerta.detalle}
                      </p>
                    </div>
                  </div>

                  <span className="text-xs font-mono text-[#6B746D] tabular-nums shrink-0">
                    {alerta.hora}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
