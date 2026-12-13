/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useCallback, useEffect, useState} from 'react';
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
} from './services/esp32Api';
import {obtenerDatosComederoSupabase} from './services/supabaseFeederService';
import {
  ConfiguracionComedero,
  EstadoComederoESP32,
  EstadoDispensador,
  FuenteDatos,
  NavSection,
} from './types/feeder';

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
  const [errorSupabase, setErrorSupabase] = useState<string | null>(null);
  const [sinDatosSupabase, setSinDatosSupabase] = useState<boolean>(false);
  const [config, setConfig] = useState<ConfiguracionComedero>(DEFAULT_CONFIG);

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
    obtenerEstadoComedero(escenarioActual).then((nuevoEstado) => {
      if (!cancelado) setEstadoSimulador(nuevoEstado);
    });
    return () => {
      cancelado = true;
    };
  }, [escenarioActual]);

  const cargarDesdeSupabase = useCallback(async () => {
    setCargandoSupabase(true);
    setErrorSupabase(null);
    setSinDatosSupabase(false);
    try {
      const resultado = await obtenerDatosComederoSupabase();
      setEstadoSupabase(resultado.estado);
      setSinDatosSupabase(resultado.sinDatos);
    } catch (err) {
      const mensaje =
        err instanceof Error
          ? err.message
          : 'Error desconocido al conectar con Supabase.';
      setEstadoSupabase(null);
      setErrorSupabase(mensaje);
    } finally {
      setCargandoSupabase(false);
    }
  }, []);

  useEffect(() => {
    if (fuenteDatos === 'supabase') {
      cargarDesdeSupabase();
    }
  }, [fuenteDatos, cargarDesdeSupabase]);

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
      onRecargarSupabase={cargarDesdeSupabase}
      cargandoSupabase={cargandoSupabase}
    >
      {activeSection === 'inicio' && (
        <HomeScreen
          estado={estadoActivo}
          config={config}
          fuenteDatos={fuenteDatos}
          onCambiarFuenteDatos={setFuenteDatos}
          escenarioActual={escenarioActual}
          onCambiarEscenario={setEscenarioActual}
          cargandoSupabase={cargandoSupabase}
          errorSupabase={errorSupabase}
          sinDatosSupabase={sinDatosSupabase}
          onRecargarSupabase={cargarDesdeSupabase}
          onVerHistorial={() => setActiveSection('historial')}
        />
      )}

      {activeSection === 'historial' && (
        <HistoryScreen
          estado={estadoActivo}
          fuenteDatos={fuenteDatos}
          cargandoSupabase={cargandoSupabase}
          errorSupabase={errorSupabase}
          sinDatosSupabase={sinDatosSupabase}
          onRecargarSupabase={cargarDesdeSupabase}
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
          cargandoSupabase={cargandoSupabase}
          errorSupabase={errorSupabase}
          sinDatosSupabase={sinDatosSupabase}
          onRecargarSupabase={cargarDesdeSupabase}
          onUsarSimulador={() => setFuenteDatos('simulador')}
        />
      )}
    </LayoutShell>
  );
}
