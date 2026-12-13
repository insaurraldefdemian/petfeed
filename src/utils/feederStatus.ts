import {CategoriaEvento, EstadoDispensador} from '../types/feeder';

export interface EstadoVisualDispensador {
  titulo: string;
  descripcion: string;
  tone: 'neutral' | 'sage' | 'active' | 'waiting' | 'warning' | 'error';
  surfaceClass: string;
  badgeTextClass: string;
  iconBgClass: string;
  borderClass: string;
}

export function getEstadoDispensadorInfo(
  estado: EstadoDispensador,
  tiempoEsperaRestante: number
): EstadoVisualDispensador {
  switch (estado) {
    case 'en_espera':
      return {
        titulo: 'En espera',
        descripcion:
          'El comedero está listo y monitoreando el peso del plato y la presencia de tu mascota.',
        tone: 'sage',
        surfaceClass: 'bg-white',
        badgeTextClass: 'text-[#224934]',
        iconBgClass: 'bg-[#EDF2EE] text-[#224934]',
        borderClass: 'border-[#DDE4DC]',
      };
    case 'mascota_detectada':
      return {
        titulo: 'Mascota detectada',
        descripcion:
          'El sensor detectó a tu mascota frente al plato. Verificando peso y tiempo de presencia.',
        tone: 'active',
        surfaceClass: 'bg-[#F3F7F4]',
        badgeTextClass: 'text-[#1F4A33]',
        iconBgClass: 'bg-[#DCE7DF] text-[#1F4A33]',
        borderClass: 'border-[#BDD0C2]',
      };
    case 'dispensando':
      return {
        titulo: 'Dispensando alimento',
        descripcion:
          'El motor está girando para servir una porción fresca en el plato en este momento.',
        tone: 'active',
        surfaceClass: 'bg-[#EDF4EF]',
        badgeTextClass: 'text-[#1B432D]',
        iconBgClass: 'bg-[#224934] text-white',
        borderClass: 'border-[#9BB8A4]',
      };
    case 'tiempo_espera':
      return {
        titulo: 'Tiempo de espera entre porciones',
        descripcion: `Pausa de seguridad activa. Faltan ${tiempoEsperaRestante} segundos antes de habilitar otro dispensado.`,
        tone: 'waiting',
        surfaceClass: 'bg-white',
        badgeTextClass: 'text-[#4C5850]',
        iconBgClass: 'bg-[#EEF0EC] text-[#4C5850]',
        borderClass: 'border-[#DCE0DA]',
      };
    case 'tolva_vacia':
      return {
        titulo: 'Tolva posiblemente vacía',
        descripcion:
          'Se intentó dispensar pero el peso del plato no aumentó. Revisá el depósito de alimento.',
        tone: 'warning',
        surfaceClass: 'bg-[#FFFBF4]',
        badgeTextClass: 'text-[#9A5304]',
        iconBgClass: 'bg-[#FDECD2] text-[#B45E05]',
        borderClass: 'border-[#F2D19B]',
      };
    case 'error_balanza':
      return {
        titulo: 'Error de balanza',
        descripcion:
          'No se reciben datos de la celda de carga HX711. El dispensado automático quedó pausado.',
        tone: 'error',
        surfaceClass: 'bg-[#FFF8F8]',
        badgeTextClass: 'text-[#9F2929]',
        iconBgClass: 'bg-[#FCE3E3] text-[#C93B3B]',
        borderClass: 'border-[#F1BABA]',
      };
  }
}

export function getCategoriaEventoEstilo(categoria: CategoriaEvento): {
  labelColor: string;
  dotColor: string;
  rowTint: string;
} {
  switch (categoria) {
    case 'alimentacion':
      return {
        labelColor: 'text-[#224934]',
        dotColor: 'bg-[#4E7A5B]',
        rowTint: 'bg-[#EDF2EE]',
      };
    case 'deteccion':
      return {
        labelColor: 'text-[#445C4B]',
        dotColor: 'bg-[#7A9882]',
        rowTint: 'bg-[#F1F4F0]',
      };
    case 'intento_fallido':
      return {
        labelColor: 'text-[#A65A05]',
        dotColor: 'bg-[#D97706]',
        rowTint: 'bg-[#FEF6E8]',
      };
    case 'alerta':
      return {
        labelColor: 'text-[#A65A05]',
        dotColor: 'bg-[#D97706]',
        rowTint: 'bg-[#FEF6E8]',
      };
    case 'error':
      return {
        labelColor: 'text-[#B53232]',
        dotColor: 'bg-[#C93B3B]',
        rowTint: 'bg-[#FDEEEE]',
      };
  }
}
