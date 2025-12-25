import React, { useEffect, useState } from 'react'
import { Routes , Route } from 'react-router-dom';
import AuthPage from './Pages/AuthPage';
import useTokenCheck from './security/useTokenCheck.jsx';
import Home from './Pages/Home.jsx';
import PostDetails from './Pages/PostDetails.jsx';
import Header from './Components/Header.jsx';

const App = () => {

 const user = useTokenCheck()
  return (
    <div>
      

      <Routes>

<Route path={'/'} element={<AuthPage/>}/>
<Route path={'/home/*'} element={<Home/>}/>

      </Routes>


    </div>
  )
}

export default App
