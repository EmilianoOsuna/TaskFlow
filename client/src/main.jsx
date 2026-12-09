import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { StoreProvider } from './store.jsx';
import { Shell, useHash } from './ui.jsx';
import Auth from './pages/Auth.jsx';
import Board from './pages/Board.jsx';
import TaskModal from './pages/TaskModal.jsx';
import Projects, { NewProject } from './pages/Projects.jsx';
import Members from './pages/Members.jsx';
import States from './pages/States.jsx';
import Model from './pages/Model.jsx';
import './styles.css';

const PAGES = { '/tablero': Board, '/tarea': Board, '/proyectos': Projects, '/integrantes': Members, '/estados': States, '/modelo': Model };

function App() {
  const route = useHash();
  const [path, query = ''] = route.split('?');
  const [, base, arg] = path.split('/');
  const isAuth = base === 'login' || base === 'registro';
  const Page = PAGES['/' + base] || Board;

  let modal = null;
  if (base === 'tarea') modal = <TaskModal key={arg} code={arg} estadoInicial={new URLSearchParams(query).get('estado')} />;
  if (base === 'proyectos' && arg === 'nuevo') modal = <NewProject key="np" />;

  return (
    <AnimatePresence mode="wait" initial={false}>
      {isAuth ? (
        <motion.div key="auth" className="screen" exit={{ opacity: 0, scale: 0.985 }} transition={{ duration: 0.25 }}>
          <Auth mode={base} />
        </motion.div>
      ) : (
        <motion.div key="app" className="screen" initial={{ opacity: 0, scale: 1.01 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
          <Shell route={path}><Page /></Shell>
          <AnimatePresence>{modal}</AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <StoreProvider><App /></StoreProvider>
    </MotionConfig>
  </StrictMode>,
);
