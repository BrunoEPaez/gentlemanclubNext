"use client";

import { useState } from 'react';
import { useGlobal } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import './auth.css';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useGlobal();
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && password) {
      login(email);
      router.push('/');
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>BIENVENIDO</h1>
          <p>INGRESE A SU CUENTA EXCLUSIVA</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label>CORREO ELECTRÓNICO</label>
            <input 
              type="email" 
              placeholder="ejemplo@gentleman.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>

          <div className="input-group">
            <label>CONTRASEÑA</label>
            <input 
              type="password" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            INICIAR SESIÓN
          </button>
        </form>

        <div className="auth-footer">
          <p>¿AÚN NO ES MIEMBRO? <Link href="/register">SOLICITAR ACCESO</Link></p>
        </div>
      </div>
    </div>
  );
}