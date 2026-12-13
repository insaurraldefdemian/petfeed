export type NavSection = 'inicio' | 'historial' | 'configuracion' | 'sistema';

export type EstadoDispensador =
  | 'en_espera'
  | 'mascota_detectada'
  | 'dispensando'
  | 'tiempo_espera'
  | 'tolva_vacia'
  | 'error_balanza';

export type EstadoComponente = 'Operativa' | 'Operativo' | 'Error';
export type EstadoMotor = 'Disponible' | 'Funcionando' | 'Error';
export type EstadoWifi = 'Conectado' | 'Desconectado';

export type CategoriaEvento =
  | 'alimentacion'
  | 'intento_fallido'
  | 'alerta'
  | 'error'
  | 'deteccion';

export type FiltroHistorial =
  | 'todos'
  | 'alimentacion'
  | 'intentos_fallidos'
  | 'alertas'
  | 'errores';

export interface EventoHistorial {
  id: string;
  fecha: string;
  hora: string;
  tipo: string;
  categoria: CategoriaEvento;
  descripcion: string;
  resultado: string;
}

export interface AlertaTecnica {
  id: string;
  nivel: 'advertencia' | 'error';
  titulo: string;
  detalle: string;
  hora: string;
}

export interface PuntoActividadHoraria {
  franja: string;
  confirmadas: number;
  fallidos: number;
}

export interface EstadoComederoESP32 {
  idDispositivo: string;
  nombreDispositivo: string;
  pesoPlato: number | null;
  distanciaMascota: number | null;
  mascotaDetectada: boolean;
  estadoDispensador: EstadoDispensador;
  porcionesConfirmadas: number;
  intentosDispensado: number;
  ultimaAlimentacionHora: string;
  ultimaAlimentacionGramos: number;
  tiempoEsperaRestante: number;
  estadoBalanza: 'Operativa' | 'Error';
  estadoSensorUltrasonico: 'Operativo' | 'Error';
  estadoMotor: EstadoMotor;
  estadoWifi: EstadoWifi;
  nombreRedWifi: string;
  direccionIP: string;
  ledVerdeActivo: boolean;
  ledRojoActivo: boolean;
  alertasTecnicas: AlertaTecnica[];
  historialEventos: EventoHistorial[];
  actividadHoraria: PuntoActividadHoraria[];
}

export interface ConfiguracionComedero {
  pesoMinimoPlato: number;
  distanciaMaximaDeteccion: number;
  tiempoMinimoPresencia: number;
  tiempoEsperaEntrePorciones: number;
}

export interface EscenarioDemo {
  id: EstadoDispensador;
  etiqueta: string;
  estado: EstadoComederoESP32;
}

export type FuenteDatos = 'supabase' | 'simulador';

export type EstadoComederoSupabase =
  | 'LISTO'
  | 'ESPERANDO'
  | 'TOLVA VACIA'
  | 'ERROR BALANZA';

export interface RegistroComederoRow {
  id: string;
  dispositivo_id: string;
  peso_plato_g: number | null;
  estado: EstadoComederoSupabase;
  porciones_servidas: number;
  distancia_cm?: number | null;
  mascota_detectada?: boolean | null;
  observacion?: string | null;
  created_at: string;
}

