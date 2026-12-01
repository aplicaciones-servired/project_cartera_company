import { utils, ColInfo, writeFile } from 'xlsx'
import { CarteraI } from '../types/cartera'
import { Button } from './ui'
import { toast } from 'sonner'
import { buildCarteraMessage, sendWhatsAppMessage } from '../services/whatsapp'
import { useState } from 'react'
import WhatsAppPhoneDialog from './WhatsAppPhoneDialog'

const generateExcelData = (datos: CarteraI[]): unknown[] => {
  const titulo = [{ A: 'Reporte Cartera ' }]
  const headers = [
    {
      A: 'EMPRESA',
      B: 'CEDULA',
      C: 'NOMBRES',
      D: 'CARGO',
      E: 'BASE',
      F: 'SALDO ANT',
      G: 'DÉBITO',
      H: 'CRÉDITO',
      I: 'NUEVO SALDO',
      J: 'CARTERA',
      K: 'RECHAZADOS',
      L: 'ACEPTADOS',
      M: 'P CONTEO',
      N: 'VENTA BNET',
      O: 'CUADRE WEB',
      P: 'ANULADOS',
      Q: 'ZONA',
      R: 'VALOR RECAUDO',
      S: 'CATEGORÍA',
      T: 'DOMINGUEROS',
      U: 'QUINCENAZOS'
    }
  ]

  const rows = datos.map((it) => ({
    A: it.Empresa,
    B: it.Vinculado,
    C: it.Nombres,
    D: it.Cargo,
    E: it.Base.toString(),
    F: it.SaldoAnt.toString(),
    G: it.Debito.toString(),
    H: it.Credito.toString(),
    I: it.NuevoSaldo.toString(),
    J: it.Cartera.toString(),
    K: it.Rechazados.toString(),
    L: it.Aceptados.toString(),
    M: it.PendientesCont.toString(),
    N: it.Vtabnet.toString(),
    O: it.CuadreWeb.toString(),
    P: it.Anulados.toString(),
    Q: it.Zona,
    R: (it.ValorRecaudo ?? 0).toString(),
    S: it.Categoria || 'No tiene categoría',
    T: (it.Domingueros ?? 0).toString(),
    U: (it.Quincenazos ?? 0).toString()
  }))

  return [...titulo, ...headers, ...rows]
}

const createExcelFile = (data: unknown[]): void => {
  const libro = utils.book_new()
  const hoja = utils.json_to_sheet(data, { skipHeader: true })

  hoja['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }]

  const colWidths: ColInfo[] = [
    { width: 10 }, { width: 10 }, { width: 30 }, { width: 10 }, { width: 20 },
    { width: 10 }, { width: 10 }, { width: 20 }, { width: 10 }, { width: 10 },
    { width: 10 }, { width: 10 }, { width: 10 }, { width: 10 }, { width: 10 },
    { width: 10 }, { width: 12 }, { width: 16 }, { width: 20 }, { width: 16 },
    { width: 16 }
  ]

  hoja['!cols'] = colWidths
  utils.book_append_sheet(libro, hoja, 'Cartera')
  writeFile(libro, 'ReporteCartera.xlsx')
}

export const BottonExporCartera = ({ datos, showWhatsAppAction = false }: { datos: CarteraI[], showWhatsAppAction?: boolean }): JSX.Element => {
  const [dialogOpen, setDialogOpen] = useState(false)

  const handleDownload = (): void => {
    const dataFinal = generateExcelData(datos)

    const promises = new Promise((resolve) => {
      setTimeout(() => {
        resolve({ name: 'sonner' })
      }, 3000)
    })

    toast.promise(promises, {
      loading: 'Generando Archivo ...',
      description: 'Espere un momento',
      style: { background: '#fcd34d' },
      success: () => {
        createExcelFile(dataFinal)
        return 'Archivo Generado Correctamente'
      },
      error: 'Error al Generar Archivo'
    })
  }

  const handleSendWhatsApp = async (phone: string): Promise<void> => {
    const promises = sendWhatsAppMessage({
      phone,
      message: buildCarteraMessage(datos)
    })

    toast.promise(promises, {
      loading: 'Enviando por WhatsApp ...',
      success: 'Mensaje enviado correctamente',
      error: 'No fue posible enviar el mensaje'
    })
  }

  return (
    <div className="flex gap-2">
      <Button onClick={handleDownload}>
        Exportar a Excel
      </Button>
      {showWhatsAppAction && (
        <>
          <Button variant="secondary" onClick={() => setDialogOpen(true)}>
            Enviar por WhatsApp
          </Button>
          <WhatsAppPhoneDialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            onSend={handleSendWhatsApp}
            title='Enviar cartera por WhatsApp'
            description='Ingresa el número al que quieres enviar el reporte de cartera.'
          />
        </>
      )}
    </div>
  )
}
