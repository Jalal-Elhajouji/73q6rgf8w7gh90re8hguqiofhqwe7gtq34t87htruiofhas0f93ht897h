import { AppLayout } from './components/layout/AppLayout'
import { useHashRoute } from './lib/useHashRoute'
import { Home } from './pages/Home'
import { Transactions } from './pages/Transactions'

function App() {
  const path = useHashRoute()

  return (
    <AppLayout currentPath={path}>
      {path === '/transactions' ? <Transactions /> : <Home />}
    </AppLayout>
  )
}

export default App
