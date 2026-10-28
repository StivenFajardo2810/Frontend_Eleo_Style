import React, { useEffect, useState, useCallback } from 'react';
import { catalogoService } from '../../services/catalogo.service';
import {
  CategoriaDTO,
  CategoriaCreateDTO,
  TipoProductoDTO,
  TipoProductoCreateDTO
} from '../../models/catalogo.model';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ConfirmDialog } from '../../components/shared/ConfirmDialog';
import { Badge } from '../../components/ui/Badge';
import {
  Layers,
  Scissors,
  Plus,
  Edit2,
  Trash2,
  Tag,
  AlertTriangle,
  FolderOpen
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage, getFieldErrors } from '../../services/api.client';
import { useAuth } from '../../context/AuthContext';

export const CatalogosView: React.FC = () => {
  const toast = useToast();
  const { isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState<'categorias' | 'tipos'>('categorias');

  // Categorias Data
  const [categorias, setCategorias] = useState<CategoriaDTO[]>([]);
  const [isLoadingCategorias, setIsLoadingCategorias] = useState(true);

  // Tipos Data
  const [tipos, setTipos] = useState<TipoProductoDTO[]>([]);
  const [selectedFilterCategory, setSelectedFilterCategory] = useState<string>('');
  const [isLoadingTipos, setIsLoadingTipos] = useState(true);

  // Category Modal State
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoriaDTO | null>(null);
  const [catFormData, setCatFormData] = useState<CategoriaCreateDTO>({ nombre: '', descripcion: '' });
  const [catErrors, setCatErrors] = useState<Record<string, string>>({});
  const [isSavingCat, setIsSavingCat] = useState(false);

  // Tipo Modal State
  const [isTipoModalOpen, setIsTipoModalOpen] = useState(false);
  const [editingTipo, setEditingTipo] = useState<TipoProductoDTO | null>(null);
  const [tipoFormData, setTipoFormData] = useState<TipoProductoCreateDTO>({
    nombre: '',
    descripcion: '',
    categoriaId: 0,
  });
  const [tipoErrors, setTipoErrors] = useState<Record<string, string>>({});
  const [isSavingTipo, setIsSavingTipo] = useState(false);

  // Delete Modals
  const [deletingCatId, setDeletingCatId] = useState<number | null>(null);
  const [deletingTipoId, setDeletingTipoId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch Categorías
  const fetchCategorias = useCallback(async () => {
    try {
      setIsLoadingCategorias(true);
      const res = await catalogoService.getCategorias();
      setCategorias(res);
    } catch (err) {
      toast.error('Error al cargar categorías', getErrorMessage(err));
    } finally {
      setIsLoadingCategorias(false);
    }
  }, [toast]);

  // Fetch Tipos
  const fetchTipos = useCallback(async () => {
    try {
      setIsLoadingTipos(true);
      let res: TipoProductoDTO[];
      if (selectedFilterCategory) {
        res = await catalogoService.getTiposProductoByCategoria(Number(selectedFilterCategory));
      } else {
        res = await catalogoService.getTiposProducto();
      }
      setTipos(res);
    } catch (err) {
      toast.error('Error al cargar tipos de producto', getErrorMessage(err));
    } finally {
      setIsLoadingTipos(false);
    }
  }, [selectedFilterCategory, toast]);

  useEffect(() => {
    fetchCategorias();
  }, [fetchCategorias]);

  useEffect(() => {
    fetchTipos();
  }, [fetchTipos]);

  // Handle Category Modal
  const handleOpenCreateCat = () => {
    setEditingCat(null);
    setCatFormData({ nombre: '', descripcion: '' });
    setCatErrors({});
    setIsCatModalOpen(true);
  };

  const handleOpenEditCat = (cat: CategoriaDTO) => {
    setEditingCat(cat);
    setCatFormData({ nombre: cat.nombre, descripcion: cat.descripcion || '' });
    setCatErrors({});
    setIsCatModalOpen(true);
  };

  const handleSaveCat = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSavingCat(true);
      if (editingCat) {
        await catalogoService.updateCategoria(editingCat.id, catFormData);
        toast.success('Categoría actualizada con éxito');
      } else {
        await catalogoService.createCategoria(catFormData);
        toast.success('Categoría creada con éxito');
      }
      setIsCatModalOpen(false);
      fetchCategorias();
    } catch (err) {
      const errMap = getFieldErrors(err);
      setCatErrors(errMap);
      toast.error('Error al guardar categoría', getErrorMessage(err));
    } finally {
      setIsSavingCat(false);
    }
  };

  const handleDeleteCatConfirm = async () => {
    if (!deletingCatId) return;
    try {
      setIsDeleting(true);
      await catalogoService.deleteCategoria(deletingCatId);
      toast.success('Categoría desactivada con éxito (borrado lógico en cascada)');
      setDeletingCatId(null);
      fetchCategorias();
      fetchTipos();
    } catch (err) {
      toast.error('Error al desactivar categoría', getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  // Handle Tipo Modal
  const handleOpenCreateTipo = () => {
    setEditingTipo(null);
    setTipoFormData({
      nombre: '',
      descripcion: '',
      categoriaId: categorias.length > 0 ? categorias[0].id : 0,
    });
    setTipoErrors({});
    setIsTipoModalOpen(true);
  };

  const handleOpenEditTipo = (tipo: TipoProductoDTO) => {
    setEditingTipo(tipo);
    setTipoFormData({
      nombre: tipo.nombre,
      descripcion: tipo.descripcion || '',
      categoriaId: tipo.categoriaId,
    });
    setTipoErrors({});
    setIsTipoModalOpen(true);
  };

  const handleSaveTipo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSavingTipo(true);
      if (editingTipo) {
        await catalogoService.updateTipoProducto(editingTipo.id, tipoFormData);
        toast.success('Tipo de producto actualizado con éxito');
      } else {
        await catalogoService.createTipoProducto(tipoFormData);
        toast.success('Tipo de producto creado con éxito');
      }
      setIsTipoModalOpen(false);
      fetchTipos();
    } catch (err) {
      const errMap = getFieldErrors(err);
      setTipoErrors(errMap);
      toast.error('Error al guardar tipo de producto', getErrorMessage(err));
    } finally {
      setIsSavingTipo(false);
    }
  };

  const handleDeleteTipoConfirm = async () => {
    if (!deletingTipoId) return;
    try {
      setIsDeleting(true);
      await catalogoService.deleteTipoProducto(deletingTipoId);
      toast.success('Tipo de producto desactivado con éxito');
      setDeletingTipoId(null);
      fetchTipos();
    } catch (err) {
      toast.error('Error al desactivar tipo de producto', getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-slate-100 flex items-center gap-2.5">
            Catálogo & <span className="gold-gradient-text font-serif">Prendas</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Administración de líneas de confección, categorías y modelos específicos del taller.
          </p>
        </div>

        {isAdmin && (
          <Button
            variant="gold"
            onClick={activeTab === 'categorias' ? handleOpenCreateCat : handleOpenCreateTipo}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            {activeTab === 'categorias' ? 'Nueva Categoría' : 'Nuevo Tipo de Prenda'}
          </Button>
        )}
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900/80 border border-slate-800 max-w-md">
        <button
          onClick={() => setActiveTab('categorias')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'categorias'
              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FolderOpen className="w-4 h-4" />
          <span>Categorías ({categorias.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('tipos')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'tipos'
              ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Scissors className="w-4 h-4" />
          <span>Tipos de Prenda ({tipos.length})</span>
        </button>
      </div>

      {/* TAB 1: CATEGORÍAS */}
      {activeTab === 'categorias' && (
        <Card variant="glass" className="p-0 overflow-hidden">
          {isLoadingCategorias ? (
            <div className="py-16">
              <LoadingSpinner label="Consultando categorías de confección..." />
            </div>
          ) : categorias.length === 0 ? (
            <div className="p-8">
              <EmptyState
                title="No hay categorías registradas"
                description="Crea categorías para organizar las líneas de diseño del atelier (ej: Sastrería, Vestidos de Gala)."
                action={
                  isAdmin ? (
                    <Button variant="gold" onClick={handleOpenCreateCat} leftIcon={<Plus className="w-4 h-4" />}>
                      Crear Primera Categoría
                    </Button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    <th className="py-3.5 px-5">Nombre de Categoría</th>
                    <th className="py-3.5 px-5">Descripción</th>
                    <th className="py-3.5 px-5">Estado</th>
                    <th className="py-3.5 px-5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm">
                  {categorias.map((cat) => (
                    <tr key={cat.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                            <Layers className="w-4 h-4" />
                          </div>
                          <span className="font-bold text-slate-100">{cat.nombre}</span>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-slate-400 text-xs max-w-md">
                        {cat.descripcion || <span className="italic text-slate-600">Sin descripción</span>}
                      </td>
                      <td className="py-4 px-5">
                        <Badge variant={cat.activo ? 'emerald' : 'rose'} size="sm">
                          {cat.activo ? 'Activa' : 'Inactiva'}
                        </Badge>
                      </td>
                      <td className="py-4 px-5 text-right">
                        {isAdmin && (
                          <div className="flex items-center justify-end gap-1.5">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenEditCat(cat)}
                              title="Editar categoría"
                              className="p-2"
                            >
                              <Edit2 className="w-4 h-4 text-amber-400" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeletingCatId(cat.id)}
                              title="Desactivar categoría"
                              className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* TAB 2: TIPOS DE PRODUCTO */}
      {activeTab === 'tipos' && (
        <div className="space-y-4">
          {/* Category Filter for Product Types */}
          <Card variant="glass" className="p-4">
            <div className="max-w-xs">
              <Select
                value={selectedFilterCategory}
                onChange={(e) => setSelectedFilterCategory(e.target.value)}
                options={[
                  { value: '', label: 'Todas las categorías' },
                  ...categorias.map((c) => ({ value: c.id, label: c.nombre })),
                ]}
              />
            </div>
          </Card>

          <Card variant="glass" className="p-0 overflow-hidden">
            {isLoadingTipos ? (
              <div className="py-16">
                <LoadingSpinner label="Consultando tipos de prendas..." />
              </div>
            ) : tipos.length === 0 ? (
              <div className="p-8">
                <EmptyState
                  title="No hay tipos de prenda registrados"
                  description="Crea modelos de prendas específicos asociados a sus categorías correspondientes."
                  action={
                    isAdmin ? (
                      <Button variant="gold" onClick={handleOpenCreateTipo} leftIcon={<Plus className="w-4 h-4" />}>
                        Crear Primer Tipo de Prenda
                      </Button>
                    ) : undefined
                  }
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/60 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      <th className="py-3.5 px-5">Tipo / Modelo de Prenda</th>
                      <th className="py-3.5 px-5">Categoría Padre</th>
                      <th className="py-3.5 px-5">Descripción</th>
                      <th className="py-3.5 px-5">Estado</th>
                      <th className="py-3.5 px-5 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-sm">
                    {tipos.map((tipo) => (
                      <tr key={tipo.id} className="hover:bg-slate-800/40 transition-colors">
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                              <Scissors className="w-4 h-4" />
                            </div>
                            <span className="font-bold text-slate-100">{tipo.nombre}</span>
                          </div>
                        </td>
                        <td className="py-4 px-5">
                          <span className="text-xs font-semibold text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                            {tipo.categoriaNombre || 'Categoría'}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-slate-400 text-xs max-w-md">
                          {tipo.descripcion || <span className="italic text-slate-600">Sin descripción</span>}
                        </td>
                        <td className="py-4 px-5">
                          <Badge variant={tipo.activo ? 'emerald' : 'rose'} size="sm">
                            {tipo.activo ? 'Activo' : 'Inactivo'}
                          </Badge>
                        </td>
                        <td className="py-4 px-5 text-right">
                          {isAdmin && (
                            <div className="flex items-center justify-end gap-1.5">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleOpenEditTipo(tipo)}
                                title="Editar modelo"
                                className="p-2"
                              >
                                <Edit2 className="w-4 h-4 text-amber-400" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setDeletingTipoId(tipo.id)}
                                title="Desactivar modelo"
                                className="p-2 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* Category Create/Edit Modal */}
      <Modal
        isOpen={isCatModalOpen}
        onClose={() => setIsCatModalOpen(false)}
        title={editingCat ? 'Editar Categoría' : 'Nueva Categoría de Confección'}
        description="Línea de confección y diseño para el taller"
      >
        <form onSubmit={handleSaveCat} className="space-y-4">
          <Input
            label="Nombre de Categoría *"
            placeholder="Ej: Sastrería Masculina"
            value={catFormData.nombre}
            onChange={(e) => setCatFormData({ ...catFormData, nombre: e.target.value })}
            error={catErrors.nombre}
            required
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Descripción
            </label>
            <textarea
              rows={3}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="Detalles sobre el tipo de patronaje o estilo..."
              value={catFormData.descripcion || ''}
              onChange={(e) => setCatFormData({ ...catFormData, descripcion: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsCatModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="gold"
              isLoading={isSavingCat}
            >
              {editingCat ? 'Guardar Cambios' : 'Crear Categoría'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Tipo Producto Create/Edit Modal */}
      <Modal
        isOpen={isTipoModalOpen}
        onClose={() => setIsTipoModalOpen(false)}
        title={editingTipo ? 'Editar Tipo de Prenda' : 'Nuevo Tipo de Prenda'}
        description="Modelo específico de confección asociado a una categoría"
      >
        <form onSubmit={handleSaveTipo} className="space-y-4">
          <Select
            label="Categoría Padre *"
            value={tipoFormData.categoriaId}
            onChange={(e) => setTipoFormData({ ...tipoFormData, categoriaId: Number(e.target.value) })}
            options={categorias.map((c) => ({ value: c.id, label: c.nombre }))}
            error={tipoErrors.categoriaId}
            required
          />

          <Input
            label="Nombre del Tipo / Modelo *"
            placeholder="Ej: Vestido de Gala Corte Sirena"
            value={tipoFormData.nombre}
            onChange={(e) => setTipoFormData({ ...tipoFormData, nombre: e.target.value })}
            error={tipoErrors.nombre}
            required
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Descripción del Modelo
            </label>
            <textarea
              rows={3}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="Especificaciones técnicas o acabados recomendados..."
              value={tipoFormData.descripcion || ''}
              onChange={(e) => setTipoFormData({ ...tipoFormData, descripcion: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setIsTipoModalOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="gold"
              isLoading={isSavingTipo}
            >
              {editingTipo ? 'Guardar Cambios' : 'Crear Tipo de Prenda'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Category Modal (Cascade Notice) */}
      <ConfirmDialog
        isOpen={deletingCatId !== null}
        onClose={() => setDeletingCatId(null)}
        onConfirm={handleDeleteCatConfirm}
        title="¿Desactivar Categoría?"
        message="Atención: Al desactivar esta categoría, todos sus tipos de producto asociados también se desactivarán automáticamente para mantener la integridad histórica."
        confirmText="Sí, Desactivar Categoría"
        isLoading={isDeleting}
      />

      {/* Confirm Delete Tipo Modal */}
      <ConfirmDialog
        isOpen={deletingTipoId !== null}
        onClose={() => setDeletingTipoId(null)}
        onConfirm={handleDeleteTipoConfirm}
        title="¿Desactivar Tipo de Prenda?"
        message="Esta acción desactivará este tipo de prenda del catálogo de nuevos pedidos."
        confirmText="Sí, Desactivar Prenda"
        isLoading={isDeleting}
      />
    </div>
  );
};
