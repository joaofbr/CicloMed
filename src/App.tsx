import { AppRoutes } from './app/routes';
import { AppProviders } from './app/providers';
import './index.css';

function App() {
  return (
    <AppProviders>
      <AppRoutes />
    </AppProviders>
  );
}

export default App;
