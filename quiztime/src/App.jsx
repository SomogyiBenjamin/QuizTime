import { useState } from 'react'
import Main from './components/mainPage'
import Menu from './components/mainMeunu'
import ModeMenu from './components/modeSelect'
import AdventureMode from './components/adventureMode'
import { useAsyncError } from 'react-router'

function App() {
  const [inMenu, setMenu] = useState(true)
  const [modeMenu, setMode] =useState(false)
  const [studyMode, setStudy]=useState(undefined)
  return (
    <>
      <Menu inMenu={inMenu} setMenu={setMenu} mode={modeMenu} setMode={setMode} />
      {(!inMenu && modeMenu==true) && <ModeMenu setStudyMode={setStudy} setMode={setMode}/>}
      {(!inMenu && !modeMenu && studyMode==true) && <Main setMenu={setMenu}/>}
      {(!inMenu && !modeMenu && studyMode==false) && <AdventureMode setMenu={setMenu}/>}
    </>
  )
}

export default App
