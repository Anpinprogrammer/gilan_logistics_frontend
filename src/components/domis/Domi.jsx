import useAdmin from '../../hooks/useAdmin'
import { IoMdEye } from "react-icons/io";
import { CiEdit } from "react-icons/ci";
import { HiTrash } from "react-icons/hi2";
import Swal from 'sweetalert2';
import clienteAxios from '../../config/axios'
import { formatearFecha } from '../../data';

const rutas = {
    1: 'mañana',
    2: 'tarde',
    3: 'noche'
}

const Domi = ({ domi, onVerMas, recibidoPor }) => {
    const { noDomi, cliente, mensajero, estado } = domi
    const { setClienteId, setIdDomi, setModalOpen, setDomiDetalle, setEditar, setNombreCli, setEmpresaCli, setDireccionCli, setTelefonoCli, setValorDomi, setPagoMen, setMensajeroSeleccionado, setFecha, setNombreEntrega, setNotas, setDireccion, setTelefono, setRuta } = useAdmin()

    const mostrarDetalleDomi = () => {
        setDomiDetalle(domi)
        onVerMas()
    }

    const editarDomi = () => {
        setEditar(true)
        setModalOpen(true)
        setIdDomi(domi._id)
        setClienteId(cliente._id)
        setNombreCli(cliente.nombres)
        setEmpresaCli(cliente.empresa)
        setDireccionCli(cliente.direccion)
        setTelefonoCli(cliente.telefono)
        setValorDomi(domi.valorDomi)
        setPagoMen(domi.pagoMensajero)
        setMensajeroSeleccionado(mensajero._id)
        setFecha(formatearFecha(domi.fecha))
        setNombreEntrega(domi.nombreEntrega)
        setTelefono(domi.telefono)
        setNotas(domi.notas)
        setDireccion(domi.direccion)
        setRuta(Object.keys(rutas).find(key => rutas[key] === domi.ruta))
    }

    const eliminarDomi = async () => {
        const respuesta = await Swal.fire({
                              title: '¿Estas seguro de eliminar este Domi ?',
                              text: '¡Si confirmas la accion no se puede deshacer!',
                              showDenyButton: true,
                              confirmButtonText: 'Si',
                              denyButtonText: `Cancelar`
                          })
    
        if(respuesta.isConfirmed){
            try {
                const {data} = await clienteAxios.delete(`/domis/eliminar-domi/${domi._id}`, {withCredentials: true})
                Swal.fire(data.msg)
            } catch (error) {
                console.log(error)
            }
        }

        
        
    }

  return (
    <tr className="even:bg-[#F8F8F8] border-b last-of-type:border-none">
    <td className="text-start p-2 lg:px-7 lg:py-5">{noDomi}</td>
    <td className="text-start p-2 lg:px-7 lg:py-5">{cliente?.empresa}</td>
    <td className="text-start p-2 lg:px-7 lg:py-5">{mensajero?.nombres}</td>
    <td className="text-start p-2 lg:px-7 lg:py-5">
      <div className="flex flex-col gap-0.5">
        <span>{estado}</span>
        {recibidoPor !== undefined && (
          <span className={`text-xs font-medium ${
            recibidoPor === 'Mensajero' ? 'text-orange-500' :
            recibidoPor === 'Cliente'   ? 'text-blue-500'   :
            recibidoPor                 ? 'text-green-600'  : 'text-gray-400'
          }`}>
            {recibidoPor ? `Cobrado: ${recibidoPor}` : 'Sin registrar'}
          </span>
        )}
      </div>
    </td>
    <td className="text-start p-2 lg:px-7 lg:py-5">
        <div className='flex gap-1'>
            <IoMdEye 
                className='h-6 w-6 cursor-pointer'
                onClick={mostrarDetalleDomi}
            />
            {estado !== 'entregado' && (
            <>    
            <CiEdit
                className='h-6 w-6 cursor-pointer'
                onClick={editarDomi}
            />
        
            
                <HiTrash
                className='h-6 w-6 cursor-pointer'
                onClick={eliminarDomi}
            />
            </>
            )}
        </div>
        
    </td>
</tr>
  )
}

export default Domi