import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Icon, Logo, go, spring, soft } from '../ui.jsx';
import { useStore } from '../store.jsx';

const COLORS = ['#8f9b93', '#ffd166', '#7cc4ff', '#c6f36b'];
const SEED = [0, 0, 0, 1, 1, 2, 3, 3].map((col, id) => ({ id, col, w: [72, 54, 86, 64, 78, 58, 70, 50][id] }));

/* ---------- tablero miniatura: las tarjetas se arrastran entre columnas ---------- */
function MiniBoard() {
  const [cards, setCards] = useState(SEED);
  const [over, setOver] = useState(null);
  const [touched, setTouched] = useState(false);
  const [dragging, setDragging] = useState(null);
  const cols = useRef([]);

  const colAt = (x) => cols.current.findIndex((el) => { const r = el?.getBoundingClientRect(); return r && x >= r.left - 5 && x <= r.right + 5; });
  const moveTo = (id, col) => setCards((l) => [...l.filter((c) => c.id !== id), { ...l.find((c) => c.id === id), col }]);

  // demo automática: mientras nadie lo toque, una tarjeta avanza sola
  useEffect(() => {
    if (touched) return;
    const t = setInterval(() => setCards((l) => {
      const movable = l.filter((c) => c.col < 3);
      if (!movable.length) return SEED;
      const c = movable[Math.floor(Math.random() * movable.length)];
      return [...l.filter((x) => x.id !== c.id), { ...c, col: c.col + 1 }];
    }), 2600);
    return () => clearInterval(t);
  }, [touched]);

  return (
    <div className="mini-wrap">
      <LayoutGroup id="mini">
        <div className="mini">
          {COLORS.map((c, i) => {
            const list = cards.filter((k) => k.col === i);
            return (
              <motion.div key={i} ref={(el) => (cols.current[i] = el)} className={'mini-col' + (over === i ? ' over' : '')} style={{ '--c': c, zIndex: list.some((k) => k.id === dragging) ? 3 : 1 }}
                animate={{ scale: over === i ? 1.03 : 1 }} transition={spring}>
                <motion.span className="mini-bar" animate={{ width: 25 + list.length * 15 + '%' }} transition={soft} />
                {list.map((k) => (
                  <motion.span key={k.id} layoutId={'m' + k.id} className="mini-card" transition={spring}
                    drag dragSnapToOrigin dragElastic={1} dragMomentum={false}
                    whileHover={{ y: -2, borderColor: c + '88' }}
                    whileDrag={{ scale: 1.12, rotate: -4, zIndex: 20, cursor: 'grabbing', boxShadow: '0 18px 36px -10px rgba(0,0,0,.7), 0 0 0 1px ' + c }}
                    onDragStart={() => { setTouched(true); setDragging(k.id); }}
                    onDrag={(_, info) => setOver(colAt(info.point.x - scrollX))}
                    onDragEnd={(_, info) => { const to = colAt(info.point.x - scrollX); if (to >= 0 && to !== k.col) moveTo(k.id, to); setOver(null); setDragging(null); }}>
                    <i style={{ width: k.w + '%' }} /><i style={{ width: k.w * 0.55 + '%' }} />
                  </motion.span>
                ))}
              </motion.div>
            );
          })}
        </div>
      </LayoutGroup>
      <AnimatePresence>
        {!touched && (
          <motion.span className="mini-hint mono" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.8 } }} exit={{ opacity: 0, y: 4 }}>
            <motion.span animate={{ x: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}><Icon.grip size={14} /></motion.span>
            Arrastra una tarjeta a otra columna
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------- pasos de registro: se lanzan y regresan con resorte ---------- */
function Steps({ progress }) {
  const steps = [
    ['Crea tu cuenta', ' con tu correo de la escuela.'],
    ['Abre un proyecto', ' e invita a tus compañeros.'],
    ['Mueve las tareas', ' de Por hacer a Hecho.'],
  ];
  return (
    <ol className="steps">
      {steps.map(([a, b], i) => {
        const done = i === 0 && progress >= 1;
        return (
          <motion.li key={i} drag dragSnapToOrigin dragElastic={0.5} dragTransition={{ bounceStiffness: 500, bounceDamping: 18 }}
            initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ ...soft, delay: 0.25 + 0.08 * i }}
            whileHover={{ x: 4 }} whileDrag={{ scale: 1.03, rotate: -1.5, cursor: 'grabbing', zIndex: 5, backgroundColor: '#151b18' }}>
            <span className="step-num mono">
              <AnimatePresence mode="wait" initial={false}>
                {done
                  ? <motion.span key="ok" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={spring}><Icon.check size={14} /></motion.span>
                  : <motion.span key="n" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>{'0' + (i + 1)}</motion.span>}
              </AnimatePresence>
            </span>
            <span className="muted"><span className={done ? 'accent' : 'txt'}>{a}</span>{b}</span>
            {i === 0 && (
              <span className="step-meter" aria-hidden="true"><motion.span animate={{ scaleX: progress }} transition={soft} /></span>
            )}
          </motion.li>
        );
      })}
    </ol>
  );
}

/* ---------- campos ---------- */
const Field = ({ id, label, children, i }) => (
  <motion.div className="field" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...soft, delay: 0.08 + 0.05 * i }}>
    <label htmlFor={id}>{label}</label>
    {children}
  </motion.div>
);

function Password({ id, value, onChange, auto, placeholder }) {
  const [show, setShow] = useState(false);
  const Eye = show ? Icon.eyeOff : Icon.eye;
  return (
    <div className="input pw">
      <input id={id} type={show ? 'text' : 'password'} autoComplete={auto} value={value} onChange={onChange} placeholder={placeholder} required minLength={8} />
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Ocultar contraseña' : 'Mostrar contraseña'} title={show ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={String(show)} initial={{ opacity: 0, rotate: -30 }} animate={{ opacity: 1, rotate: 0 }} exit={{ opacity: 0, rotate: 30 }} transition={{ duration: 0.15 }} className="row"><Eye /></motion.span>
        </AnimatePresence>
      </button>
    </div>
  );
}

function Submit({ busy, children }) {
  return (
    <motion.button type="submit" className="btn primary block sheen" whileHover="hover" whileTap={{ scale: 0.98 }} disabled={busy}>
      <AnimatePresence mode="wait" initial={false}>
        {busy ? (
          <motion.span key="b" className="spinner" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} />
        ) : (
          <motion.span key="t" className="row gap8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {children}<motion.span className="row" variants={{ hover: { x: 4 } }} transition={spring}><Icon.arrow size={16} /></motion.span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

function useSubmit(accion) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (ev) => {
    ev.preventDefault();
    setBusy(true);
    setError('');
    try { await accion(); go('/tablero'); } catch (e) { setError(e.message); setBusy(false); }
  };
  return [busy, submit, error];
}

const FormError = ({ msg }) => (
  <AnimatePresence>
    {msg && <motion.p className="form-error" role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{msg}</motion.p>}
  </AnimatePresence>
);

function LoginForm() {
  const { login } = useStore();
  const [email, setEmail] = useState('emiliano@tepic.tecnm.mx');
  const [pw, setPw] = useState('password123'); // usuario de los datos de ejemplo
  const [busy, submit, error] = useSubmit(() => login(email, pw));
  return (
    <form className="auth-form" onSubmit={submit}>
      <motion.div className="auth-title" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={soft}>
        <h1>Inicia sesión</h1>
        <p className="muted">¿Aún no tienes cuenta? <a href="#/registro" className="accent-link">Crear cuenta</a></p>
      </motion.div>
      <div className="fields-stack">
        <Field id="email" label="Correo" i={0}><input id="email" type="email" className="input" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field id="pass" label="Contraseña" i={1}><Password id="pass" auto="current-password" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
        <motion.label className="check" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
          <input type="checkbox" defaultChecked />Mantener la sesión abierta
        </motion.label>
      </div>
      <motion.div className="fields-stack tight" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...soft, delay: 0.3 }}>
        <FormError msg={error} />
        <Submit busy={busy}>Entrar</Submit>
        <p className="muted sm fine">La contraseña se guarda cifrada (bcrypt) en la colección <span className="mono txt">usuarios</span>.</p>
      </motion.div>
    </form>
  );
}

const LABELS = ['Muy débil', 'Débil', 'Aceptable', 'Buena', 'Fuerte'];
const TONES = ['#5e6b64', '#ff8a65', '#ffd166', '#c6f36b', '#c6f36b'];

function RegisterForm({ onProgress }) {
  const { registrar } = useStore();
  const [f, setF] = useState({ nombre: '', email: '', pw: '' });
  const [busy, submit, error] = useSubmit(() => registrar(f.nombre.trim(), f.email.trim(), f.pw));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pw = f.pw;
  const score = (pw.length >= 8) + (/[A-Z]/.test(pw) || /[^A-Za-z0-9]/.test(pw)) + /[0-9]/.test(pw) + (pw.length >= 12);
  useEffect(() => { onProgress((!!f.nombre.trim() + /.+@.+\..+/.test(f.email) + (score >= 2)) / 3); }, [f, score, onProgress]);

  return (
    <form className="auth-form" onSubmit={submit}>
      <motion.div className="auth-title" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={soft}>
        <h1>Crea tu cuenta</h1>
        <p className="muted">¿Ya tienes una? <a href="#/login" className="accent-link">Inicia sesión</a></p>
      </motion.div>
      <div className="fields-stack">
        <Field id="nombre" label="Nombre completo" i={0}><input id="nombre" className="input" autoComplete="name" required placeholder="Como aparecerá en el tablero" value={f.nombre} onChange={set('nombre')} /></Field>
        <Field id="email" label="Correo" i={1}><input id="email" type="email" className="input" autoComplete="email" required placeholder="tu@correo.com" value={f.email} onChange={set('email')} /></Field>
        <Field id="pass" label="Contraseña" i={2}>
          <Password id="pass" auto="new-password" value={pw} onChange={set('pw')} placeholder="Mínimo 8 caracteres" />
          <div className="meter">
            <div className="meter-bars" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <span key={i}><motion.span animate={{ scaleX: i < score ? 1 : 0, backgroundColor: TONES[score] }} transition={{ ...spring, delay: i * 0.04 }} /></span>
              ))}
            </div>
            <AnimatePresence mode="wait">
              <motion.span key={pw ? score : 'x'} className="mono sm meter-label" style={{ color: score ? TONES[score] : '#8f9b93' }}
                initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}>
                {pw ? LABELS[score] : ''}
              </motion.span>
            </AnimatePresence>
          </div>
        </Field>
        <motion.label className="check top" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <input type="checkbox" required />Acepto que mis datos se guarden para usar Taskflow en esta materia.
        </motion.label>
      </div>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...soft, delay: 0.35 }}>
        <FormError msg={error} />
        <Submit busy={busy}>Crear cuenta</Submit>
      </motion.div>
    </form>
  );
}

/* ---------- layout compartido: el panel izquierdo persiste entre login y registro ---------- */
const HEAD = {
  login: ['Cada tarea,', 'en su columna.'],
  registro: ['Tu equipo,', 'en un solo tablero.'],
};

export default function Auth({ mode }) {
  const [progress, setProgress] = useState(0);
  const aside = useRef(null);
  const dir = mode === 'registro' ? 1 : -1;
  const spot = (e) => {
    const r = aside.current.getBoundingClientRect();
    aside.current.style.setProperty('--mx', e.clientX - r.left + 'px');
    aside.current.style.setProperty('--my', e.clientY - r.top + 'px');
  };

  return (
    <div className="auth">
      <section className="auth-aside" ref={aside} onPointerMove={spot}>
        <a href="#/login" className="brand"><Logo /><span>Taskflow</span></a>
        <div className="auth-hero">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h2 key={mode} className="hero-h" aria-label={HEAD[mode].join(" ")} initial="from" animate="to" exit="out">
              {HEAD[mode].map((line, l) => (
                <span key={l} className={'hero-line' + (l ? ' dim' : '')}>
                  {line.split(' ').map((w, k) => (
                    <span key={k} className="word-mask">
                      <motion.span className="word" transition={{ ...soft, delay: l * 0.12 + k * 0.05 }}
                        variants={{ from: { y: '105%' }, to: { y: '0%' }, out: { y: '-105%', transition: { duration: 0.18 } } }}>
                        {w}
                      </motion.span>
                    </span>
                  ))}
                </span>
              ))}
            </motion.h2>
          </AnimatePresence>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={mode} className="hero-visual" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={soft}>
              {mode === 'login' ? <MiniBoard /> : <Steps progress={progress} />}
            </motion.div>
          </AnimatePresence>
        </div>
        <span className="mono muted sm aside-foot">Bases de datos NoSQL · TecNM Campus Tepic · 2026</span>
      </section>

      <section className="auth-main">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div key={mode} className="auth-slot" custom={dir}
            variants={{ from: (d) => ({ opacity: 0, x: 40 * d }), to: { opacity: 1, x: 0 }, out: (d) => ({ opacity: 0, x: -40 * d }) }}
            initial="from" animate="to" exit="out" transition={{ ...soft, opacity: { duration: 0.2 } }}>
            {mode === 'login' ? <LoginForm /> : <RegisterForm onProgress={setProgress} />}
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  );
}
