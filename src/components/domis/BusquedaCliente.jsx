import { useState, useEffect } from "react"
import useAdmin from "../../hooks/useAdmin"
import clienteAxios from "../../config/axios"

const BusquedaCliente = () => {
    const { setNombreCli, setEmpresaCli, setDireccionCli, setTelefonoCli, setClienteId } = useAdmin()
    const [busqueda, setBusqueda] = useState('')
    const [clientes, setClientes] = useState([])

    useEffect(() => {
        clienteAxios
            .get('/clientes/listar-clientes', { withCredentials: true })
            .then(({ data }) => setClientes(data))
            .catch(console.error)
    }, [])

    const clientesFiltrados = busqueda.trim() === ''
        ? []
        : clientes.filter((c) => {
            const q = busqueda.toLowerCase()
            return (
                c.empresa?.toLowerCase().includes(q) ||
                c.nombres?.toLowerCase().includes(q)
            )
        })

    const seleccionarCliente = (cliente) => {
        setClienteId(cliente._id)
        setNombreCli(cliente.nombres)
        setEmpresaCli(cliente.empresa)
        setTelefonoCli(cliente.telefono)
        setDireccionCli(cliente.direccion)
        setBusqueda('')
    }

    return (
        <div className="relative mb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
                Buscar cliente existente
            </label>
            <div className="flex items-center rounded-lg border border-gray-300 bg-white focus-within:ring-2 focus-within:ring-orange-400 focus-within:border-transparent transition">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    className="w-5 h-5 ml-3 text-gray-400 shrink-0"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
                <input
                    type="text"
                    className="pl-2 pr-4 py-2 outline-none text-gray-800 placeholder-gray-400 w-full rounded-lg bg-transparent text-sm"
                    placeholder="Buscar por nombre o empresa..."
                    onChange={(e) => setBusqueda(e.target.value)}
                    value={busqueda}
                />
                {busqueda && (
                    <button
                        onClick={() => setBusqueda('')}
                        className="mr-3 text-gray-400 hover:text-gray-600"
                    >
                        ✕
                    </button>
                )}
            </div>

            {busqueda.trim() !== '' && (
                <ul className="absolute top-full left-0 right-0 z-20 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-52 overflow-auto">
                    {clientesFiltrados.length === 0 ? (
                        <li className="px-4 py-3 text-sm text-gray-500">
                            Sin resultados para <span className="font-medium">"{busqueda}"</span>
                        </li>
                    ) : (
                        clientesFiltrados.map((cliente) => (
                            <li
                                key={cliente._id}
                                className="px-4 py-2.5 cursor-pointer hover:bg-orange-50 flex flex-col border-b border-gray-100 last:border-none"
                                onClick={() => seleccionarCliente(cliente)}
                            >
                                <span className="text-sm font-medium text-gray-800">{cliente.empresa}</span>
                                {cliente.nombres && (
                                    <span className="text-xs text-gray-500">{cliente.nombres}</span>
                                )}
                            </li>
                        ))
                    )}
                </ul>
            )}
        </div>
    )
}

export default BusquedaCliente