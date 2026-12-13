/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {useEffect, useState} from 'react';
import {LayoutShell} from './components/LayoutShell';
import {DEFAULT_CONFIG, DEMO_SCENARIOS} from './data/mockFeederData';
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
import {
  ConfiguracionComedero,
  EstadoComederoESP32,
  EstadoDispensador,
  NavSection,
} from './types/feeder';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('inicio');
  const [escenarioActual, setEscenarioActual] =
    useState<EstadoDispensador>('en_espera');
  const [estadoComedero, setEstadoComedero] = useState<EstadoComederoESP32>(
    () => structuredClone(DEMO_SCENARIOS[0].estado)
  );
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
      if (!cancelado) setEstadoComedero(nuevoEstado);
    });
    return () => {
      cancelado = true;
    };
  }, [escenarioActual]);

  const handleGuardarConfig = async (nuevaConfig: ConfiguracionComedero) => {
    const guardada = await guardarConfiguracion(nuevaConfig);
    setConfig(guardada);
  };

  const handleTara = async () => {
    const res = await ejecutarTaraBalanza();
    if (res.ok && estadoComedero.estadoBalanza === 'Operativa') {
      setEstadoComedero((prev) => ({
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

  return (
    <LayoutShell
      activeSection={activeSection}
      onNavigate={setActiveSection}
      nombreDispositivo={estadoComedero.nombreDispositivo}
      idDispositivo={estadoComedero.idDispositivo}
      estadoWifi={estadoComedero.estadoWifi}
      escenarioActual={escenarioActual}
      onCambiarEscenario={setEscenarioActual}
    >
      {activeSection === 'inicio' && (
        <HomeScreen
          estado={estadoComedero}
          config={config}
          escenarioActual={escenarioActual}
          onCambiarEscenario={setEscenarioActual}
          onVerHistorial={() => setActiveSection('historial')}
        />
      )}

      {activeSection === 'historial' && (
        <HistoryScreen estado={estadoComedero} />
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
        <SystemScreen estado={estadoComedero} />
      )}
    </LayoutShell>
  );
}
