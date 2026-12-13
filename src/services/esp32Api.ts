import {DEFAULT_CONFIG, DEMO_SCENARIOS} from '../data/mockFeederData';
import {
  ConfiguracionComedero,
  EstadoComederoESP32,
  EstadoDispensador,
} from '../types/feeder';

/**
 * Capa de servicio preparada para conectar con el ESP32 en modo Access Point.
 *
 * En la segunda etapa, el dashboard se servirá desde el ESP32 en http://192.168.4.1
 * y estas funciones reemplazarán los datos simulados por llamadas fetch() a:
 * - GET  /api/estado
 * - GET  /api/config
 * - POST /api/config
 * - POST /api/tara
 * - POST /api/calibrar
 */
export const ESP32_BASE_URL = 'http://192.168.4.1';

let localMockConfig: ConfiguracionComedero = {...DEFAULT_CONFIG};

export async function obtenerEstadoComedero(
  escenario: EstadoDispensador = 'en_espera'
): Promise<EstadoComederoESP32> {
  // Futuro endpoint real:
  // const response = await fetch(`${ESP32_BASE_URL}/api/estado`);
  // return response.json();
  const encontrado =
    DEMO_SCENARIOS.find((item) => item.id === escenario) ?? DEMO_SCENARIOS[0];
  return structuredClone(encontrado.estado);
}

export async function obtenerConfiguracion(): Promise<ConfiguracionComedero> {
  // Futuro endpoint real:
  // const response = await fetch(`${ESP32_BASE_URL}/api/config`);
  // return response.json();
  return {...localMockConfig};
}

export async function guardarConfiguracion(
  nuevaConfig: ConfiguracionComedero
): Promise<ConfiguracionComedero> {
  // Futuro endpoint real:
  // const response = await fetch(`${ESP32_BASE_URL}/api/config`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify(nuevaConfig),
  // });
  // return response.json();
  localMockConfig = {...nuevaConfig};
  return {...localMockConfig};
}

export async function ejecutarTaraBalanza(): Promise<{ok: boolean; mensaje: string}> {
  // Futuro endpoint real:
  // const response = await fetch(`${ESP32_BASE_URL}/api/tara`, { method: 'POST' });
  // return response.json();
  return {
    ok: true,
    mensaje: 'Tara completada. El plato quedó establecido en 0 g.',
  };
}

export async function ejecutarCalibracionBalanza(
  pesoReferenciaGramos: number
): Promise<{ok: boolean; mensaje: string}> {
  // Futuro endpoint real:
  // const response = await fetch(`${ESP32_BASE_URL}/api/calibrar`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ pesoReferenciaGramos }),
  // });
  // return response.json();
  return {
    ok: true,
    mensaje: `Balanza calibrada con peso de referencia de ${pesoReferenciaGramos} g.`,
  };
}
