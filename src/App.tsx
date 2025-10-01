import Header from './components/Header/Header'
import './index.css'
import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import CategoryPage from './pages/Category'
import ContactPage from './pages/Contact'
import LoginPage from './pages/login/Login'

function App() {

  return (
    <div className='body'>
    <Header />
    <div className='page'>

    
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/category/:category" element={<CategoryPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/admin/login" element={<LoginPage />} />
      {/* <Route path="/admin" element={
        <ProtectedRoute>
          <PhotoUploadPage />
        </ProtectedRoute>
      }
    /> */}

    </Routes> 
    </div>
   
    </div>
  )
}

export default App
