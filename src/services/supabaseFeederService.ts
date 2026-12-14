import {isSupabaseConfigured, supabase} from '../lib/supabaseClient';
import {
  AlertaTecnica,
  CategoriaEvento,
  EstadoComederoESP32,
  EstadoComederoSupabase,
  EstadoDispensador,
  EventoHistorial,
  PuntoActividadHoraria,
  RegistroComederoRow,
} from '../types/feeder';

export const TABLA_REGISTROS_COMEDERO = 'registros_comedero';

export interface ResultadoConsultaSupabase {
  estado: EstadoComederoESP32 | null;
  registros: RegistroComederoRow[];
  sinDatos: boolean;
}

function mapEstadoSupabaseADispensador(
  estado: EstadoComederoSupabase
): EstadoDispensador {
  switch (estado) {
    case 'LISTO':
      return 'en_espera';
    case 'ESPERANDO':
      return 'tiempo_espera';
    case 'TOLVA VACIA':
      return 'tolva_vacia';
    case 'ERROR BALANZA':
      return 'error_balanza';
  }
}

function mapCategoriaEvento(estado: EstadoComederoSupabase): CategoriaEvento {
  switch (estado) {
    case 'LISTO':
      return 'alimentacion';
    case 'ESPERANDO':
      return 'deteccion';
    case 'TOLVA VACIA':
      return 'alerta';
    case 'ERROR BALANZA':
      return 'error';
  }
}

function formatFechaCorta(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return '—';

  const hoy = new Date();
  const esHoy =
    fecha.getFullYear() === hoy.getFullYear() &&
    fecha.getMonth() === hoy.getMonth() &&
    fecha.getDate() === hoy.getDate();

  if (esHoy) return 'Hoy';

  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
  }).format(fecha);
}

function formatHoraCorta(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return '--:--';

  return new Intl.DateTimeFormat('es-AR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(fecha);
}

function buildActividadHoraria(
  registros: RegistroComederoRow[]
): PuntoActividadHoraria[] {
  const franjas = ['06:00', '09:00', '12:00', '15:00', '18:00', '21:00'];
  const mapa = new Map<string, {confirmadas: number; fallidos: number}>();
  franjas.forEach((f) => mapa.set(f, {confirmadas: 0, fallidos: 0}));

  registros.forEach((reg, idx) => {
    const fecha = new Date(reg.created_at);
    if (Number.isNaN(fecha.getTime())) return;
    const hora = fecha.getHours();

    let bucket = '21:00';
    if (hora < 9) bucket = '06:00';
    else if (hora < 12) bucket = '09:00';
    else if (hora < 15) bucket = '12:00';
    else if (hora < 18) bucket = '15:00';
    else if (hora < 21) bucket = '18:00';

    const actual = mapa.get(bucket);
    if (!actual) return;

    if (reg.estado === 'TOLVA VACIA') {
      actual.fallidos += 1;
    } else if (reg.estado === 'LISTO' || reg.estado === 'ESPERANDO') {
      const siguiente = registros[idx + 1];
      const incremento = siguiente
        ? Math.max(0, reg.porciones_servidas - siguiente.porciones_servidas)
        : reg.porciones_servidas > 0
          ? 1
          : 0;
      if (incremento > 0) {
        actual.confirmadas += incremento;
      }
    }
  });

  return franjas.map((franja) => {
    const val = mapa.get(franja) ?? {confirmadas: 0, fallidos: 0};
    return {
      franja,
      confirmadas: val.confirmadas,
      fallidos: val.fallidos,
    };
  });
}

function buildHistorialEventos(
  registros: RegistroComederoRow[]
): EventoHistorial[] {
  return registros.map((reg) => {
    const categoria = mapCategoriaEvento(reg.estado);
    const fecha = formatFechaCorta(reg.created_at);
    const hora = formatHoraCorta(reg.created_at);

    let tipo = 'Estado registrado';
    let resultado: string = reg.estado;
    let descripcion =
      reg.observacion?.trim() ||
      `Peso leído: ${reg.peso_plato_g !== null ? `${reg.peso_plato_g} g` : 'sin lectura'} · Porciones acumuladas: ${reg.porciones_servidas}`;

    if (reg.estado === 'LISTO') {
      tipo = 'Comedero listo';
      resultado = 'Operación normal';
    } else if (reg.estado === 'ESPERANDO') {
      tipo = 'En tiempo de espera';
      resultado = 'Pausa entre porciones';
    } else if (reg.estado === 'TOLVA VACIA') {
      tipo = 'Alerta de tolva vacía';
      resultado = 'Revisar alimento';
      if (!reg.observacion) {
        descripcion =
          'El comedero reportó TOLVA VACIA al no detectar aumento suficiente de peso.';
      }
    } else if (reg.estado === 'ERROR BALANZA') {
      tipo = 'Error de balanza';
      resultado = 'Dispensado pausado';
      if (!reg.observacion) {
        descripcion =
          'No se recibió lectura válida de la balanza HX711 (ERROR BALANZA).';
      }
    }

    return {
      id: reg.id,
      fecha,
      hora,
      tipo,
      categoria,
      descripcion,
      resultado,
    };
  });
}

export function mapRegistrosToEstadoComedero(
  registros: RegistroComederoRow[]
): EstadoComederoESP32 | null {
  if (registros.length === 0) {
    return null;
  }

  const ultimo = registros[0];
  const estadoDispensador = mapEstadoSupabaseADispensador(ultimo.estado);
  const errorBalanza = ultimo.estado === 'ERROR BALANZA';
  const tolvaVacia = ultimo.estado === 'TOLVA VACIA';

  const alertasTecnicas: AlertaTecnica[] = [];
  if (errorBalanza) {
    alertasTecnicas.push({
      id: `alerta-${ultimo.id}`,
      nivel: 'error',
      titulo: 'Error de balanza (ERROR BALANZA)',
      detalle:
        ultimo.observacion?.trim() ||
        'El último registro en Supabase reportó una falla en la celda de carga HX711.',
      hora: formatHoraCorta(ultimo.created_at),
    });
  } else if (tolvaVacia) {
    alertasTecnicas.push({
      id: `alerta-${ultimo.id}`,
      nivel: 'advertencia',
      titulo: 'Tolva posiblemente vacía (TOLVA VACIA)',
      detalle:
        ultimo.observacion?.trim() ||
        'El último registro en Supabase indica que la tolva podría estar sin alimento.',
      hora: formatHoraCorta(ultimo.created_at),
    });
  }

  const fallosTolva = registros.filter((r) => r.estado === 'TOLVA VACIA').length;
  const porciones = Math.max(0, Number(ultimo.porciones_servidas) || 0);

  return {
    idDispositivo: ultimo.dispositivo_id || 'PF-ESP32-01',
    nombreDispositivo: 'Comedero Cocina',
    pesoPlato: errorBalanza ? null : ultimo.peso_plato_g,
    distanciaMascota: ultimo.distancia_cm ?? null,
    mascotaDetectada: Boolean(ultimo.mascota_detectada),
    estadoDispensador,
    porcionesConfirmadas: porciones,
    intentosDispensado: porciones + fallosTolva,
    ultimaAlimentacionHora: formatHoraCorta(ultimo.created_at),
    ultimaAlimentacionGramos:
      !errorBalanza && ultimo.peso_plato_g !== null ? ultimo.peso_plato_g : 0,
    tiempoEsperaRestante: ultimo.estado === 'ESPERANDO' ? 30 : 0,
    estadoBalanza: errorBalanza ? 'Error' : 'Operativa',
    estadoSensorUltrasonico: 'Operativo',
    estadoMotor: errorBalanza ? 'Error' : 'Disponible',
    estadoWifi: 'Conectado',
    nombreRedWifi: 'Supabase Cloud',
    direccionIP: '192.168.4.1',
    ledVerdeActivo: false,
    ledRojoActivo: errorBalanza || tolvaVacia || ultimo.estado === 'ESPERANDO',
    alertasTecnicas,
    historialEventos: buildHistorialEventos(registros),
    actividadHoraria: buildActividadHoraria(registros),
  };
}

export async function obtenerDatosComederoSupabase(): Promise<ResultadoConsultaSupabase> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(
      'Faltan configurar las variables de entorno VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.'
    );
  }

  const {data, error} = await supabase
    .from(TABLA_REGISTROS_COMEDERO)
    .select(
      'id, dispositivo_id, peso_plato_g, estado, porciones_servidas, distancia_cm, mascota_detectada, observacion, created_at'
    )
    .order('created_at', {ascending: false})
    .limit(50);

  if (error) {
    throw new Error(`No se pudo consultar Supabase: ${error.message}`);
  }

  const registros = ((data ?? []) as RegistroComederoRow[])
    .slice()
    .sort((a, b) => {
      const timeA = Date.parse(a.created_at);
      const timeB = Date.parse(b.created_at);
      if (Number.isNaN(timeA) && Number.isNaN(timeB)) return 0;
      if (Number.isNaN(timeA)) return 1;
      if (Number.isNaN(timeB)) return -1;
      return timeB - timeA;
    });

  if (registros.length === 0) {
    return {
      estado: null,
      registros: [],
      sinDatos: true,
    };
  }

  return {
    estado: mapRegistrosToEstadoComedero(registros),
    registros,
    sinDatos: false,
  };
}
