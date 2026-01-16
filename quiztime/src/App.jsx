import { useState } from 'react'
import Main from './components/mainPage'
import Menu from './components/mainMeunu'

function App() {
  const [inMenu, setMenu] = useState(true)

  return (
    <>
      <Menu inMenu={inMenu} setMenu={setMenu} />
      {!inMenu && <Main setMenu={setMenu}/>}
    </>
  )
}

export default App
