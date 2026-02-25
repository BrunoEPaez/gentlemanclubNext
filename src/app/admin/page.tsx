"use client";
import { useState, useEffect } from 'react';
import { useGlobal } from '@/context/CartContext';
import { saveProduct, fetchVentas, deleteProduct } from '@/app/actions'; 
import { createClient } from '@supabase/supabase-js';
import './admin.css';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

export default function AdminPage() {
  const { productos, refreshProducts, isMaintenance, setIsMaintenance } = useGlobal();
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [ventas, setVentas] = useState<any[]>([]);
  const [stockPage, setStockPage] = useState(1);
  const itemsPerStockPage = 10;

  const [productData, setProductData] = useState({
    name: '', price: '', stock: '', description: '',
    category: 'SASTRERIA', sub_cat: '', on_sale: false, 
    discount_percentage: 0, image_url: '', images_extras: '' 
  });

  useEffect(() => {
    const loadVentas = async () => {
      const data = await fetchVentas();
      if (data) {
        const ventasConfirmadas = data.filter((v: any) => v.metodo_pago !== 'WhatsApp');
        setVentas(ventasConfirmadas);
      }
    };
    loadVentas();
  }, []);

  const totalVendido = ventas.reduce((acc, v) => acc + Number(v.total || 0), 0);

  const formatCurrency = (amount: number | string) => {
    return Number(amount).toLocaleString('es-AR', {
      style: 'currency', currency: 'ARS',
      minimumFractionDigits: 2
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isMain: boolean) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    try {
      setIsUploading(true);
      const uploadedUrls: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from('productos').upload(fileName, file);
        if (uploadError) throw uploadError;
        const { data } = supabase.storage.from('productos').getPublicUrl(fileName);
        uploadedUrls.push(data.publicUrl);
      }
      if (isMain) {
        setProductData(prev => ({ ...prev, image_url: uploadedUrls[0] }));
      } else {
        const currentExtras = productData.images_extras ? productData.images_extras.split(',').map(s => s.trim()) : [];
        const newExtras = [...currentExtras, ...uploadedUrls].filter(url => url !== "");
        setProductData(prev => ({ ...prev, images_extras: newExtras.join(', ') }));
      }
      alert(`✅ ARCHIVOS CARGADOS`);
    } catch (error) {
      alert("❌ ERROR EN LA SUBIDA");
    } finally {
      setIsUploading(false);
    }
  };

  const handleEdit = (p: any) => {
    setIsEditing(true);
    setEditingId(p.id);
    setProductData({
      name: p.name || '',
      price: (p.price || 0).toString(),
      stock: (p.stock || 0).toString(),
      description: p.description || '',
      category: p.category || 'SASTRERIA',
      sub_cat: p.sub_cat || '',
      on_sale: p.on_sale || false,
      discount_percentage: p.discount_percentage || 0,
      image_url: p.image_url || '',
      images_extras: Array.isArray(p.images_extras) ? p.images_extras.join(', ') : (p.images_extras || '')
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id: number, name: string) => {
    if (confirm(`¿ELIMINAR PRODUCTO: ${name.toUpperCase()}?`)) {
      const res = await deleteProduct(id);
      if (res.success) {
        alert("🗑️ REGISTRO ELIMINADO");
        refreshProducts();
      }
    }
  };

  const handleSave = async () => {
    if (!productData.name || !productData.price) {
      alert("⚠️ INFORMACIÓN INCOMPLETA");
      return;
    }
    const extrasArray = productData.images_extras 
      ? productData.images_extras.split(',').map(img => img.trim()).filter(img => img !== "") 
      : [];

    const res = await saveProduct({ ...productData, id: editingId, images_extras: extrasArray });
    if (res.success) {
      alert("🚀 GALERÍA ACTUALIZADA");
      setIsEditing(false);
      setEditingId(null);
      setProductData({
        name: '', price: '', stock: '', description: '',
        category: 'SASTRERIA', sub_cat: '', on_sale: false, 
        discount_percentage: 0, image_url: '', images_extras: ''
      });
      refreshProducts();
    }
  };

  const cleanDuplicateSales = async () => {
    if (!confirm("¿Deseas depurar registros de ventas duplicados?")) return;
    try {
      const seen = new Set();
      const duplicates: number[] = [];
      ventas.forEach((v: any) => {
        const identifier = `${v.cliente_email}-${v.total}-${new Date(v.fecha).getTime()}`;
        if (seen.has(identifier)) {
          duplicates.push(v.id);
        } else {
          seen.add(identifier);
        }
      });
      if (duplicates.length === 0) {
        alert("No hay registros duplicados.");
        return;
      }
      for (const idToDel of duplicates) {
        await supabase.from('ventas').delete().eq('id', idToDel);
      }
      alert(`Se depuraron ${duplicates.length} registros.`);
      window.location.reload();
    } catch (error) {
      alert("Error al procesar la depuración.");
    }
  };

  return (
    <div className="admin-container" style={{ padding: '140px 20px 60px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        
        {/* KPI DASHBOARD */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px', marginBottom: '40px' }}>
          <div className="glass" style={{ padding: '30px' }}>
            <p style={{ fontSize: '10px', color: 'var(--color-gold)', letterSpacing: '2px', marginBottom: '10px' }}>VOLUMEN DE VENTAS</p>
            <h2 style={{ color: 'var(--text-dark)', margin: '0' }}>{formatCurrency(totalVendido)}</h2>
            <button onClick={cleanDuplicateSales} style={{ background: 'none', border: 'none', color: '#999', cursor: 'pointer', fontSize: '9px', padding: '10px 0 0', textDecoration: 'underline' }}>PURGAR DUPLICADOS</button>
          </div>

          <div className="glass" style={{ padding: '30px', borderLeft: isMaintenance ? '4px solid var(--alert-red)' : '4px solid var(--success-green)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '10px', color: isMaintenance ? 'var(--alert-red)' : 'var(--color-gold)', letterSpacing: '2px', margin: 0 }}>ESTADO DEL SISTEMA</p>
                <h4 style={{ margin: '5px 0', color: 'var(--text-dark)' }}>{isMaintenance ? 'MODO VACACIONES' : 'OPERATIVO'}</h4>
              </div>
              <label className="gamer-switch">
                <input type="checkbox" checked={isMaintenance} onChange={(e) => setIsMaintenance(e.target.checked)} />
                <span className="gamer-slider"></span>
              </label>
            </div>
          </div>
        </div>

        {/* FORMULARIO DE GESTIÓN */}
        <div className="glass" style={{ padding: '40px', marginBottom: '50px' }}>
          <h3 style={{ fontSize: '12px', letterSpacing: '3px', marginBottom: '30px', borderBottom: '1px solid var(--border-color)', paddingBottom: '15px' }}>
            {isEditing ? `EDITANDO ITEM #${editingId}` : 'AÑADIR NUEVA PIEZA'}
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <input type="text" placeholder="NOMBRE DEL PRODUCTO" value={productData.name} onChange={e => setProductData({...productData, name: e.target.value})} className="admin-input" />
            <div style={{ display: 'flex', gap: '15px' }}>
              <select className="admin-input" value={productData.category} onChange={e => setProductData({...productData, category: e.target.value})} style={{flex: 1}}>
                <option value="SASTRERIA">SASTRERÍA</option>
                <option value="CALZADO">CALZADO</option>
                <option value="ACCESORIOS">ACCESORIOS</option>
                <option value="FRAGANCIAS">FRAGANCIAS</option>
              </select>
              <input type="text" placeholder="SUB-CATEGORÍA" value={productData.sub_cat} onChange={e => setProductData({...productData, sub_cat: e.target.value.toUpperCase()})} className="admin-input" style={{flex: 1}} />
            </div>
            <input type="number" placeholder="PRECIO DE LISTA" value={productData.price} onChange={e => setProductData({...productData, price: e.target.value})} className="admin-input" />
            <input type="number" placeholder="UNIDADES EN STOCK" value={productData.stock} onChange={e => setProductData({...productData, stock: e.target.value})} className="admin-input" />
            
            <div style={{ gridColumn: 'span 2', background: '#fcfcfc', border: '1px solid var(--border-color)', padding: '15px', display: 'flex', alignItems: 'center', gap: '30px' }}>
              <label style={{ fontSize: '11px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input type="checkbox" checked={productData.on_sale} onChange={e => setProductData({...productData, on_sale: e.target.checked})} /> APLICAR PROMOCIÓN
              </label>
              {productData.on_sale && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <input 
                    type="number" 
                    placeholder="%" 
                    value={productData.discount_percentage} 
                    onChange={e => setProductData({...productData, discount_percentage: parseInt(e.target.value) || 0})} 
                    className="admin-input" 
                    style={{ width: '70px', padding: '8px' }} 
                  />
                  <span style={{ color: 'var(--success-green)', fontSize: '11px', fontWeight: 'bold' }}>
                    PRECIO FINAL: {formatCurrency(Number(productData.price) * (1 - (productData.discount_percentage / 100)))}
                  </span>
                </div>
              )}
            </div>

            <div style={{ gridColumn: 'span 2', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', padding: '10px 0' }}>
              <div>
                <label style={{ fontSize: '9px', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>IMAGEN PRINCIPAL</label>
                <input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, true)} className="admin-input" style={{ fontSize: '11px', width: '100%' }} />
              </div>
              <div>
                <label style={{ fontSize: '9px', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>GALERÍA ADICIONAL</label>
                <input type="file" accept="image/*" multiple onChange={(e) => handleFileUpload(e, false)} className="admin-input" style={{ fontSize: '11px', width: '100%' }} />
              </div>
            </div>

            <textarea placeholder="DESCRIPCIÓN DE LA PIEZA" value={productData.description} onChange={e => setProductData({...productData, description: e.target.value})} className="admin-input" style={{ gridColumn: 'span 2', minHeight: '100px' }} />
            <button className="nav-btn" style={{ gridColumn: 'span 2', height: '60px' }} onClick={handleSave} disabled={isUploading}>
              {isEditing ? 'GUARDAR CAMBIOS' : 'PUBLICAR EN CATÁLOGO'}
            </button>
          </div>
        </div>

        {/* LOG DE VENTAS */}
        <div style={{ marginBottom: '60px' }}>
          <h2 style={{ fontSize: '11px', letterSpacing: '3px', marginBottom: '20px' }}>REGISTRO DE OPERACIONES</h2>
          <div className="glass" style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>FECHA</th>
                  <th>CLIENTE</th>
                  <th>ARTÍCULOS</th>
                  <th>TOTAL</th>
                  <th>MÉTODO</th>
                </tr>
              </thead>
              <tbody>
                {ventas.length > 0 ? ventas.map((v, i) => (
                  <tr key={i}>
                    <td>{new Date(v.fecha).toLocaleDateString()}</td>
                    <td style={{ color: '#666' }}>{v.cliente_email}</td>
                    <td style={{ maxWidth: '300px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px' }}>
                        {v.productos && Array.isArray(v.productos) ? v.productos.map((p: any, idx: number) => (
                          <span key={idx}>• {p.name} <small>(x{p.quantity || 1})</small></span>
                        )) : <span style={{ opacity: 0.5 }}>-</span>}
                      </div>
                    </td>
                    <td style={{ fontWeight: 'bold' }}>{formatCurrency(v.total)}</td>
                    <td><span style={{ fontSize: '10px', border: '1px solid #ccc', padding: '4px 8px' }}>{v.metodo_pago}</span></td>
                  </tr>
                )) : (
                  <tr><td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#999' }}>SIN OPERACIONES REGISTRADAS</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* INVENTARIO */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '25px' }}>
            <h2 style={{ fontSize: '11px', letterSpacing: '3px', margin: 0 }}>GESTIÓN DE INVENTARIO</h2>
            <input 
              type="text" 
              placeholder="BUSCAR PIEZA..." 
              className="admin-input" 
              style={{ width: '300px', padding: '10px' }} 
              onChange={(e) => { setSearchTerm(e.target.value); setStockPage(1); }} 
            />
          </div>
          
          <div className="glass" style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>PIEZA</th>
                  <th>STOCK</th>
                  <th>VALOR</th>
                  <th>ACCIONES</th>
                </tr>
              </thead>
              <tbody>
                {(() => {
                  const filteredItems = productos
                    .filter((p: any) => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
                    .slice().reverse();
                  
                  const totalStockPages = Math.ceil(filteredItems.length / itemsPerStockPage);
                  const paginatedItems = filteredItems.slice((stockPage - 1) * itemsPerStockPage, stockPage * itemsPerStockPage);

                  return (
                    <>
                      {paginatedItems.map((p: any) => (
                        <tr key={p.id}>
                          <td style={{ color: '#aaa' }}>#{p.id}</td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                              <img src={p.image_url} alt="p" style={{ width: '45px', height: '45px', objectFit: 'cover', background: '#f5f5f5' }} />
                              <span style={{ fontWeight: '600' }}>{p.name}</span>
                            </div>
                          </td>
                          <td style={{ color: p.stock <= 3 ? 'var(--alert-red)' : 'inherit', fontWeight: p.stock <= 3 ? 'bold' : 'normal' }}>{p.stock} units</td>
                          <td>{formatCurrency(p.price)}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '10px' }}>
                              <button onClick={() => handleEdit(p)} className="nav-btn" style={{ padding: '6px 12px', fontSize: '9px', background: '#eee', color: '#333' }}>EDITAR</button>
                              <button onClick={() => handleDelete(p.id, p.name)} className="nav-btn" style={{ padding: '6px 12px', fontSize: '9px', background: '#fdeaea', color: 'var(--alert-red)' }}>ELIMINAR</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {totalStockPages > 1 && (
                        <tr>
                          <td colSpan={5}>
                            <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', padding: '25px', alignItems: 'center' }}>
                              <button className="nav-btn" disabled={stockPage === 1} onClick={() => setStockPage(stockPage - 1)} style={{ background: 'none', color: '#333', border: '1px solid #ccc' }}>ANTERIOR</button>
                              <span style={{ fontSize: '12px', letterSpacing: '2px' }}>{stockPage} / {totalStockPages}</span>
                              <button className="nav-btn" disabled={stockPage >= totalStockPages} onClick={() => setStockPage(stockPage + 1)} style={{ background: 'none', color: '#333', border: '1px solid #ccc' }}>SIGUIENTE</button>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })()}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}