"use client";

import { useState } from 'react';
import { useGlobal } from '@/context/CartContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import '../login/auth.css'; // Reutilizamos el CSS

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const { login } = useGlobal();
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password === formData.confirmPassword) {
      login(formData.email);
      router.push('/');
    } else {
      alert("Las contraseñas no coinciden, caballero.");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>MEMBRESÍA</h1>
          <p>ÚNASE A LA SELECCIÓN GENTLEMAN</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label>NOMBRE COMPLETO</label>
            <input 
              type="text" 
              placeholder="John Doe"
              onChange={(e) => setFormData({...formData, username: e.target.value})}
              required 
            />
          </div>

          <div className="input-group">
            <label>CORREO ELECTRÓNICO</label>
            <input 
              type="email" 
              placeholder="correo@ejemplo.com"
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required 
            />
          </div>

          <div className="input-group">
            <label>CONTRASEÑA</label>
            <input 
              type="password" 
              placeholder="••••••••"
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required 
            />
          </div>

          <div className="input-group">
            <label>CONFIRMAR CONTRASEÑA</label>
            <input 
              type="password" 
              placeholder="••••••••"
              onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              required 
            />
          </div>

          <button type="submit" className="auth-submit-btn">
            CREAR CUENTA
          </button>
        </form>

        <div className="auth-footer">
          <p>¿YA ES MIEMBRO? <Link href="/login">LOGUEARSE</Link></p>
        </div>
      </div>
    </div>
  );
}