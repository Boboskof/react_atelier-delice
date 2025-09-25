import '../css/login.css'
import { useState } from "react";
import httpClient from "../_services/clientService.js";
import { useNavigate } from "react-router-dom";

export default function Login({ triggerClassName = "btn-login-open", triggerContent = "Se connecter", onOpen, controlledOpen, setControlledOpen, showTrigger = true }) {
    const [form, setForm] = useState({ email: "", password: "" });
    const [error, setError] = useState("")
    const [status, setStatus] = useState("");
    const [open, setOpen] = useState(false)
    const navigate = useNavigate()

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setStatus("Envoi en cours...");
        httpClient.post("/user/login", form)
        .then(res => {
            setStatus("Connexion réussie ✅");
            setForm({ email: "", password: "" })
            localStorage.setItem('token', res.data.token)
            localStorage.setItem('user', JSON.stringify(res.data.user))
            if (res?.data?.user?.role) {
                localStorage.setItem('role', res.data.user.role)
            }
            try {
                // Notifier l'app qu'on vient de se connecter (même onglet)
                window.dispatchEvent(new Event('auth-changed'))
            } catch {}
            // Laisser le message visible un court instant, puis fermer et rafraîchir l'accueil
            setTimeout(() => {
                if (setControlledOpen) setControlledOpen(false); else setOpen(false);
                // Force reload sur l'accueil pour recharger l'état de la page
                if (window.location.pathname === '/') {
                  window.location.reload();
                } else {
                  navigate('/');
                  // Assure un rechargement complet après navigation
                  setTimeout(() => { try { window.location.reload(); } catch {} }, 50);
                }
            }, 700);
        })
        .catch(err => {
            setStatus("Erreur lors de l’envoi ❌")
            setError(err?.response?.data?.message || 'Identifiants invalides')
        })
    }

    return (
        <>
            {/* Bouton d'ouverture (customisable via props) */}
            {showTrigger && (
                <button
                    type="button"
                    className={triggerClassName}
                    onClick={() => {
                        if (setControlledOpen) setControlledOpen(true); else setOpen(true);
                        if (onOpen) onOpen();
                    }}
                >
                    {triggerContent}
                </button>
            )}

            {/* Modal Flowbite-like */}
            {(controlledOpen ?? open) && (
                <div className="fb-modal-overlay" aria-hidden={!open}>
                    <div className="fb-modal" role="dialog" aria-modal="true" aria-labelledby="login-modal-title">
                        <div className="fb-modal-header">
                            <h3 id="login-modal-title" className="fb-modal-title">Connexion</h3>
                            <button
                                type="button"
                                className="fb-modal-close"
                                onClick={() => { if (setControlledOpen) setControlledOpen(false); else setOpen(false); }}
                                aria-label="Fermer"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="fb-modal-body">
                            <form onSubmit={handleSubmit} className="fb-form">
                                <div className="fb-field">
                                    <label htmlFor="email" className="fb-label">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        placeholder="Votre email"
                                        value={form.email}
                                        onChange={handleChange}
                                        className="fb-input"
                                        required
                                        id='email'
                                    />
                                </div>
                                <div className="fb-field">
                                    <label htmlFor="password" className="fb-label">Mot de passe</label>
                                    <input
                                        type="password"
                                        name="password"
                                        placeholder="Votre mot de passe"
                                        value={form.password}
                                        onChange={handleChange}
                                        className="fb-input"
                                        required
                                        id='password'
                                    />
                                </div>
                                {error && <p className="fb-error">{error}</p>}
                                {status && <p className="fb-status">{status}</p>}
                                <div className="fb-actions">
                                    <button type="submit" className="fb-submit">Se connecter</button>
                                    <button type="button" className="fb-cancel" onClick={() => { if (setControlledOpen) setControlledOpen(false); else setOpen(false); }}>Annuler</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}