import { Route, Routes } from 'react-router-dom'
import { FileQuestion } from 'lucide-react'
import { Placeholder } from '../shared/ui'
import { Layout } from './Layout'
import { navigation, profileRoute } from './navigation'

const modules = [...navigation.flatMap(item => item.children ?? [item]), profileRoute]

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {modules.map(({ path, Page }) => path === '/'
          ? <Route key={path} index element={<Page />} />
          : <Route key={path} path={path} element={<Page />} />)}
        <Route path="*" element={
          <Placeholder icon={FileQuestion} title="Página no encontrada">
            Revisa la dirección o vuelve al inicio.
          </Placeholder>
        } />
      </Route>
    </Routes>
  )
}
