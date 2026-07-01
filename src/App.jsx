import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

//Layouts
import PublicLayout from './layout/PublicLayout';
import AdminLayout from './layout/AdminLayout';

//Paginas Globales
import Login from './pages/Login';

//Paginas Admin
import Home from './pages/admin/Home';
import Clientes from './pages/admin/Clientes';
import Mensajeros from './pages/admin/Mensajeros';
import Domis from './pages/admin/Domis';
import CuadreClientes from './components/cuadres/clientes/CuadreClientes';
import CuadreMensajeros from './components/cuadres/mensajeros/rutas/CuadreMensajeros';
import CuadresClientesTest from './pages/admin/CuadresClientesTest';
import CuadresMensajerosTest from './pages/admin/CuadresMensajerosTest';

//Providers
import { AdminProvider } from './context/AdminProvider';

function App() {

  return (
    <>
      <ToastContainer />
      <BrowserRouter>
        <AdminProvider>
          <Routes>
            {/**Ruta Publica */}
            <Route path='/' element={<PublicLayout />} >
              <Route index element={<Login />} />
            </Route>
            {/**Ruta Admin */}
            <Route path="/admin" element={<AdminLayout />} >
              <Route index element={<Home />} />
              <Route path='clientes' element={<Clientes />} />
              <Route path='mensajeros' element={<Mensajeros />} />
              <Route path='cuadres' element={<CuadresClientesTest />} />
              <Route path='cuadres/mensajeros' element={<CuadresMensajerosTest />} />
              <Route path='domis' element={<Domis />} />
            </Route>
          </Routes>
        </AdminProvider>
      </BrowserRouter>
    </>
  )
}

export default App
