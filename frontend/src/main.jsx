import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import './app/styles/global.css';
import './app/styles/official-site.css';
import './app/styles/landing.css';
import { registerMiniHomeWorker } from './features/minihome/model/install';
import { migrateDemoSession } from './features/account/model/demoAccount';

migrateDemoSession();

// 공통 스타일과 함께 React 앱을 시작한다.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

registerMiniHomeWorker();

