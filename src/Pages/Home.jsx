import React, { useEffect, useState } from 'react'
import Header from '../Components/Header'
import useTokenCheck from '../security/useTokenCheck'
import PostsSections from '../Components/PostsSections'
import axios from 'axios'
import { Route, Routes } from 'react-router-dom'
import PostDetails from './PostDetails'

const Home = () => {

    const user = useTokenCheck()
    const [posts , setPosts] = useState(null)

    const get = async ()=>{

        try {
            
            const req = await axios.get(`${import.meta.env.VITE_API}/api/posts`)
            setPosts(req.data)

        } catch (err) {
            console.log(err);
        }
    }

    useEffect(()=>{
get()
    },[])

  return (
    <div>
      
<Header user={user}/>
     


<Routes>
    <Route index element={<PostsSections postsData={posts}/>}/>
    <Route path='details/:id' element={<PostDetails/>}/>
    
</Routes>

    </div>
  )
}

export default Home
