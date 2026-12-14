/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useRef, useState} from 'react';
import {LayoutShell} from './components/LayoutShell';
import {DEFAULT_CONFIG, DEMO_SCENARIOS} from './data/mockFeederData';
import {isSupabaseConfigured} from './lib/supabaseClient';
import {HistoryScreen} from './screens/HistoryScreen';
import {HomeScreen} from './screens/HomeScreen';
import {SettingsScreen} from './screens/SettingsScreen';
import {SystemScreen} from './screens/SystemScreen';
import {
  ejecutarCalibracionBalanza,
  ejecutarTaraBalanza,
  guardarConfiguracion,
  obtenerConfiguracion,
  obtenerEstadoComedero,
  obtenerEstadoSimulador,
} from './services/esp32Api';
import {
  ConfiguracionComedero,
  EstadoComederoESP32,
  EstadoDispensador,
  FuenteDatos,
  NavSection,
} from './types/feeder';

const POLLING_INTERVAL_MS = 2000;

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('inicio');
  const [fuenteDatos, setFuenteDatos] = useState<FuenteDatos>(() =>
    isSupabaseConfigured ? 'supabase' : 'simulador'
  );
  const [escenarioActual, setEscenarioActual] =
    useState<EstadoDispensador>('en_espera');
  const [estadoSimulador, setEstadoSimulador] = useState<EstadoComederoESP32>(
    () => structuredClone(DEMO_SCENARIOS[0].estado)
  );
  const [estadoSupabase, setEstadoSupabase] =
    useState<EstadoComederoESP32 | null>(null);
  const [cargandoSupabase, setCargandoSupabase] = useState<boolean>(false);
  const [actualizandoManual, setActualizandoManual] = useState<boolean>(false);
  const [errorSupabase, setErrorSupabase] = useState<string | null>(null);
  const [sinDatosSupabase, setSinDatosSupabase] = useState<boolean>(false);
  const [config, setConfig] = useState<ConfiguracionComedero>(DEFAULT_CONFIG);

  const consultaEnCursoRef = useRef<boolean>(false);
  const estadoSupabaseRef = useRef<EstadoComederoESP32 | null>(null);
  const fuenteDatosRef = useRef<FuenteDatos>(fuenteDatos);
  const montadoRef = useRef<boolean>(true);

  useEffect(() => {
    fuenteDatosRef.current = fuenteDatos;
  }, [fuenteDatos]);

  useEffect(() => {
    montadoRef.current = true;
    return () => {
      montadoRef.current = false;
    };
  }, []);

  useEffect(() => {
    let cancelado = false;
    obtenerConfiguracion().then((cfg) => {
      if (!cancelado) setConfig(cfg);
    });
    return () => {
      cancelado = true;
    };
  }, []);

  useEffect(() => {
    let cancelado = false;
    obtenerEstadoSimulador(escenarioActual).then((nuevoEstado) => {
      if (!cancelado) setEstadoSimulador(nuevoEstado);
    });
    return () => {
      cancelado = true;
    };
  }, [escenarioActual]);

  const cargarDesdeSupabase = useCallback(
    async (opciones?: {manual?: boolean}) => {
      if (consultaEnCursoRef.current) {
        return;
      }

      consultaEnCursoRef.current = true;

      if (!estadoSupabaseRef.current) {
        setCargandoSupabase(true);
      }
      if (opciones?.manual) {
        setActualizandoManual(true);
      }

      try {
        const resultado = await obtenerEstadoComedero();
        if (!montadoRef.current || fuenteDatosRef.current !== 'supabase') {
          return;
        }
        estadoSupabaseRef.current = resultado.estado;
        setEstadoSupabase(resultado.estado);
        setSinDatosSupabase(resultado.sinDatos);
        setErrorSupabase(null);
      } catch (err) {
        if (!montadoRef.current || fuenteDatosRef.current !== 'supabase') {
          return;
        }
        const mensaje =
          err instanceof Error
            ? err.message
            : 'Error desconocido al conectar con Supabase.';
        setErrorSupabase(mensaje);
      } finally {
        consultaEnCursoRef.current = false;
        if (montadoRef.current) {
          setCargandoSupabase(false);
          setActualizandoManual(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    if (fuenteDatos !== 'supabase') {
      return;
    }

    cargarDesdeSupabase();

    const intervalId = window.setInterval(() => {
      cargarDesdeSupabase();
    }, POLLING_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [fuenteDatos, cargarDesdeSupabase]);

  const handleRecargarManual = useCallback(() => {
    cargarDesdeSupabase({manual: true});
  }, [cargarDesdeSupabase]);

  const handleGuardarConfig = async (nuevaConfig: ConfiguracionComedero) => {
    const guardada = await guardarConfiguracion(nuevaConfig);
    setConfig(guardada);
  };

  const handleTara = async () => {
    const res = await ejecutarTaraBalanza();
    if (res.ok && estadoSimulador.estadoBalanza === 'Operativa') {
      setEstadoSimulador((prev) => ({
        ...prev,
        pesoPlato: 0,
      }));
    }
    return res.mensaje;
  };

  const handleCalibrar = async (pesoReferencia: number) => {
    const res = await ejecutarCalibracionBalanza(pesoReferencia);
    return res.mensaje;
  };

  const estadoActivo =
    fuenteDatos === 'supabase' ? estadoSupabase : estadoSimulador;

  const nombreEncabezado =
    estadoActivo?.nombreDispositivo ?? 'Comedero Cocina';
  const idEncabezado = estadoActivo?.idDispositivo ?? 'PF-ESP32-01';
  const wifiEncabezado =
    fuenteDatos === 'supabase'
      ? errorSupabase
        ? 'Desconectado'
        : 'Conectado'
      : estadoSimulador.estadoWifi;

  return (
    <LayoutShell
      activeSection={activeSection}
      onNavigate={setActiveSection}
      nombreDispositivo={nombreEncabezado}
      idDispositivo={idEncabezado}
      estadoWifi={wifiEncabezado}
      fuenteDatos={fuenteDatos}
      onCambiarFuenteDatos={setFuenteDatos}
      escenarioActual={escenarioActual}
      onCambiarEscenario={setEscenarioActual}
      onRecargarSupabase={handleRecargarManual}
      cargandoSupabase={actualizandoManual}
    >
      {activeSection === 'inicio' && (
        <HomeScreen
          estado={estadoActivo}
          config={config}
          fuenteDatos={fuenteDatos}
          onCambiarFuenteDatos={setFuenteDatos}
          escenarioActual={escenarioActual}
          onCambiarEscenario={setEscenarioActual}
          cargandoSupabase={cargandoSupabase && !estadoSupabase}
          actualizandoManual={actualizandoManual}
          errorSupabase={errorSupabase}
          sinDatosSupabase={sinDatosSupabase}
          onRecargarSupabase={handleRecargarManual}
          onVerHistorial={() => setActiveSection('historial')}
        />
      )}

      {activeSection === 'historial' && (
        <HistoryScreen
          estado={estadoActivo}
          fuenteDatos={fuenteDatos}
          cargandoSupabase={cargandoSupabase && !estadoSupabase}
          errorSupabase={errorSupabase}
          sinDatosSupabase={sinDatosSupabase}
          onRecargarSupabase={handleRecargarManual}
          onUsarSimulador={() => setFuenteDatos('simulador')}
        />
      )}

      {activeSection === 'configuracion' && (
        <SettingsScreen
          config={config}
          onGuardarConfig={handleGuardarConfig}
          onEjecutarTara={handleTara}
          onEjecutarCalibracion={handleCalibrar}
        />
      )}

      {activeSection === 'sistema' && (
        <SystemScreen
          estado={estadoActivo}
          fuenteDatos={fuenteDatos}
          cargandoSupabase={cargandoSupabase && !estadoSupabase}
          errorSupabase={errorSupabase}
          sinDatosSupabase={sinDatosSupabase}
          onRecargarSupabase={handleRecargarManual}
          onUsarSimulador={() => setFuenteDatos('simulador')}
        />
      )}
    </LayoutShell>
  );
}
